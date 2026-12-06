// Adapter: gives app.js the same `window.claude.use(...)` interface it was written for,
// but backed by server/server.js on this computer instead of the Claude desktop app.
//
//   use('sample')    -> AI text/JSON. Provider is "codex", "claude" or "gpt" (Settings -> AI model)
//   use('desktop')   -> read/write files and run FFmpeg/Python through the local server
//   use('downloads') -> save a file through the browser
//   use('db'/'user'/'assets') -> not available here; window.lcb.ws saves to workspace/ instead
//                                (browser localStorage only if the page is opened without the server)
//
// If the page is opened without the server (double-clicking index.html) the token is
// missing, so no AI and no local tools; the timeline editor still works.
(() => {
  'use strict';
  const tokenMeta = document.querySelector('meta[name="lcb-token"]');
  if (!tokenMeta) return; // no server: leave window.claude undefined
  const TOKEN = tokenMeta.content;

  const err = (e) => Object.assign(new Error(e.error || 'request failed'), { code: e.code || 'error' });
  async function post(route, body, signal) {
    const r = await fetch('/api/' + route, { method: 'POST', headers: { 'content-type': 'application/json', 'x-lcb-token': TOKEN }, body: JSON.stringify(body || {}), signal });
    if (!r.ok) throw err(await r.json().catch(() => ({})));
    return r;
  }
  const json = async (route, body, signal) => (await post(route, body, signal)).json();

  // ---------- AI provider ----------
  // Preferences live in workspace/prefs.json; `ready` resolves once they are loaded.
  const prefs = {};
  function provider() { return prefs.ai === 'gpt' || prefs.ai === 'claude' ? prefs.ai : 'codex'; }
  const model = () => ((prefs.models || {})[provider()] || ''); // '' = the provider's default
  const ws = {
    async read(file) { const r = await json('ws/read', { file }); return r.exists ? r.data : null; },
    async write(file, data) { await json('ws/write', { file, data }); },
  };
  const ready = ws.read('prefs.json').then((p) => { Object.assign(prefs, p || {}); }).catch(() => {});
  const savePrefs = (p) => { Object.assign(prefs, p); return ws.write('prefs.json', prefs); };
  const toB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(blob); });

  async function complete(prompt, images, signal) {
    const imgs = [];
    for (const b of images || []) imgs.push({ mime: b.type || 'image/jpeg', b64: await toB64(b) });
    return (await json('complete', { provider: provider(), model: model(), prompt, images: imgs }, signal)).text;
  }
  function extractJson(text) {
    const t = String(text).trim();
    try { return JSON.parse(t); } catch (e) { /* fall through */ }
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) { try { return JSON.parse(fence[1]); } catch (e) { /* fall through */ } }
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* fall through */ } }
    throw Object.assign(new Error('model did not return JSON'), { code: 'bad_json' });
  }
  const transcript = (turns) => turns.map((t) => (t.role === 'user' ? 'User' : 'Assistant') + ': ' + t.content).join('\n\n');

  // Neither Codex nor the Responses call is wired to the page's functions, so tool use
  // is done with a small JSON protocol that works the same for both providers.
  async function toolLoop(turns, tools, opts) {
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
    const catalog = tools.map((t) => '- ' + t.name + ': ' + t.description + (t.inputSchema ? ' input=' + JSON.stringify(t.inputSchema.properties || {}) : '')).join('\n');
    const protocol = 'You can use these tools:\n' + catalog +
      '\n\nAnswer with exactly ONE JSON object and nothing else.\nTo use a tool: {"tool":"<name>","input":{...}}\nWhen finished: {"reply":"<short message to the user>"}';
    let log = '';
    for (let i = 0; i < 10; i++) {
      if (opts.signal && opts.signal.aborted) throw Object.assign(new Error('cancelled'), { code: 'cancelled' });
      const text = await complete(protocol + '\n\n' + transcript(turns) + log, [], opts.signal);
      let msg;
      try { msg = extractJson(text); } catch (e) { return { text }; } // plain text = final answer
      if (msg && typeof msg.reply === 'string') return { text: msg.reply };
      if (msg && byName[msg.tool]) {
        let result;
        try { result = await byName[msg.tool].execute(msg.input || {}); } catch (e) { result = 'error: ' + (e && e.message); }
        log += '\n\nAssistant: ' + JSON.stringify(msg) + '\nTool result: ' + (typeof result === 'string' ? result : JSON.stringify(result)).slice(0, 12000);
        continue;
      }
      return { text: typeof text === 'string' ? text : '' };
    }
    return { text: '' };
  }

  async function sample(turns, opts) {
    opts = opts || {};
    if (opts.tools && opts.tools.length) return toolLoop(turns, opts.tools, opts);
    const text = await complete(transcript(turns), opts.images, opts.signal);
    if (opts.onText) opts.onText({ text });
    return { text };
  }
  sample.json = async (prompt, opts) => extractJson(await complete(prompt + '\n\nReply with the JSON object only.', (opts || {}).images));
  sample.limits = async () => ({ images: { maxCount: 6 }, tools: true });

  // ---------- local files and commands ----------
  const dec = new TextDecoder();
  const toBytes = async (data) => {
    if (typeof data === 'string') return new TextEncoder().encode(data);
    if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
    return data;
  };
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };

  const fsApi = {
    async readFile(p, enc) { const u8 = new Uint8Array(await (await post('fs/read', { path: p })).arrayBuffer()); return enc ? dec.decode(u8) : u8; },
    async readdir(p) { return json('fs/readdir', { path: p }); },
    async exists(p) { return (await json('fs/exists', { path: p })).exists; },
    async mkdir(p, o) { await json('fs/mkdir', { path: p, recursive: !!(o && o.recursive) }); },
    async writeFile(p, data) { await json('fs/write', { path: p, b64: b64(await toBytes(data)) }); },
  };

  function spawnProc(cmd, args, opts) {
    const handlers = { out: [], err: [], close: [], error: [] };
    const p = {
      stdout: { on: (ev, f) => ev === 'data' && handlers.out.push(f) },
      stderr: { on: (ev, f) => ev === 'data' && handlers.err.push(f) },
      on: (ev, f) => { (handlers[ev === 'close' ? 'close' : 'error']).push(f); },
    };
    (async () => {
      try {
        const r = await post('spawn', { cmd, args, cwd: opts && opts.cwd });
        const reader = r.body.getReader(); let buf = '';
        for (;;) {
          const { value, done } = await reader.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line) continue;
            const m = JSON.parse(line);
            if (m.t === 'o') handlers.out.forEach((f) => f(m.d));
            else if (m.t === 'e') handlers.err.forEach((f) => f(m.d));
            else if (m.t === 'x') handlers.close.forEach((f) => f(m.code));
          }
        }
      } catch (e) { handlers.error.forEach((f) => f(e)); }
    })();
    return p;
  }

  const desktop = {
    fs: fsApi,
    childProcess: {
      spawn: spawnProc,
      exec: async (cmd, o) => json('exec', { cmd, cwd: o && o.cwd }),
    },
    os: { homedir: async () => (await json('status')).home },
    shell: { showItemInFolder: async (p) => { await json('reveal', { path: p }); } },
    permissions: { state: async () => 'granted' },
    app: { dock: { setIcon: async () => {} } },
  };

  const downloads = {
    async save({ filename, data }) {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
  };

  // ---------- dropped videos + playback ----------
  // upload(file, onProgress) copies a dropped file into workspace/media/, adds it to videos.json,
  // and resolves {path, name, clip}.
  function upload(file, onProgress, kind) { // kind 'template' = reference video, not footage
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/upload?name=' + encodeURIComponent(file.name) + (kind ? '&kind=' + encodeURIComponent(kind) : ''));
      x.setRequestHeader('x-lcb-token', TOKEN);
      x.setRequestHeader('content-type', 'application/octet-stream');
      x.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      x.onload = () => { try { const j = JSON.parse(x.responseText); if (x.status === 200 && j.path) resolve(j); else reject(new Error(j.error || 'upload failed')); } catch (e) { reject(e); } };
      x.onerror = () => reject(new Error('upload failed'));
      x.send(file);
    });
  }
  window.lcb = {
    upload,
    mediaUrl: (p) => '/media?t=' + encodeURIComponent(TOKEN) + '&p=' + encodeURIComponent(p),
    status: () => json('status'),
    provider,
    ws, prefs, ready, savePrefs,
    workspaceDir: async () => (await json('status')).workspace,
    cleanup: async (confirm, project) => json('workspace/cleanup', { confirm: !!confirm, project }), // preview what would go, or delete it
    projects: {
      list: async () => (await json('projects/list')).projects,
      create: async (title) => json('projects/create', { title }),          // -> { id, title }
      duplicate: async (from, title) => json('projects/create', { from, title }),
      remove: async (id, confirm) => json('projects/delete', { id, confirm: !!confirm }), // without confirm: what would be deleted
    },
    clips: {
      list: async () => (await json('clips/list')).clips,
      link: async () => (await json('clips/link')).clips,       // opens the file dialog; clips = what was chosen ([] if cancelled)
      update: async (id, patch) => (await json('clips/update', { id, ...patch })).clip, // patch: { about, keep, tags }
      relink: async (id) => (await json('clips/relink', { id })).clip, // dialog for a replacement file; null if cancelled
    },
  };

  const parts = { sample, desktop, downloads };
  window.claude = { use: async (name) => parts[name] || null };
})();
