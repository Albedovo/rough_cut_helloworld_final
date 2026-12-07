// Local server for the Layered Cut Board. No npm packages needed (Node 18+).
//   node server/server.js      then open http://127.0.0.1:5173
//
// It does three jobs:
//   1. serves src/ and examples/ as a website
//   2. /api/complete  -> asks an AI model (Codex CLI or GPT API) and returns text
//   3. /api/fs, /api/exec, /api/spawn -> lets the page read files and run FFmpeg/Python on this Mac
//
// Safety: it only listens on 127.0.0.1, and every /api call needs a random token
// that is created at start-up and only handed to pages this server itself serves.

'use strict';
const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const clipList = require('./clips');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 5173);
const HOST = '127.0.0.1';
const TOKEN = crypto.randomBytes(24).toString('hex');

// ---- workspace: everything personal lives here and is never committed ----
const WORKSPACE = path.join(ROOT, 'workspace');
function ensureWorkspace() {
  for (const d of ['', 'projects/default', '.cache']) fs.mkdirSync(path.join(WORKSPACE, d), { recursive: true });
  if (!fs.existsSync(clipList.FILE)) fs.writeFileSync(clipList.FILE, JSON.stringify({ _note: 'Your clip list. See examples/videos.example.json for the fields.', schemaVersion: 1, videos: [] }, null, 2) + '\n');
}
// Only .json files inside workspace/ may be read or written through the page.
function wsPath(rel) {
  const file = path.resolve(WORKSPACE, String(rel || ''));
  if (!file.startsWith(WORKSPACE + path.sep) || path.extname(file) !== '.json') throw Object.assign(new Error('bad workspace path'), { code: 'bad_path' });
  return file;
}
// Write to a temp file, then rename: a crash never leaves half a file. Writes to the same file
// wait for each other, and every write has its own temp name, so two quick saves never mix.
const wsQueue = new Map();
function wsWrite(file, text) {
  const prev = wsQueue.get(file) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    await fsp.mkdir(path.dirname(file), { recursive: true });
    const tmp = file + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
    try { await fsp.writeFile(tmp, text); await fsp.rename(tmp, file); }
    catch (e) { await fsp.rm(tmp, { force: true }); throw e; }
  });
  wsQueue.set(file, next);
  next.finally(() => { if (wsQueue.get(file) === next) wsQueue.delete(file); }).catch(() => {});
  return next;
}

// ---- tiny .env reader (OPENAI_API_KEY, OPENAI_MODEL, CODEX_MODEL) ----
try {
  for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) { /* no .env is fine */ }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

const send = (res, code, body, type) => { res.writeHead(code, { 'content-type': type || 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); };
const sendJson = (res, code, obj) => send(res, code, JSON.stringify(obj));
const readBody = (req) => new Promise((resolve, reject) => { const b = []; req.on('data', (c) => b.push(c)); req.on('end', () => resolve(Buffer.concat(b))); req.on('error', reject); });

// ---- keep the Mac awake while a job step runs ----
// A long step (FFmpeg, Python, an AI call) is one open request. If the Mac goes to idle
// sleep, the request breaks ("Failed to fetch") and the step is lost, so while any such
// request is open we hold `caffeinate -i`: the screen may still turn off and lock, but the
// system does not sleep. -w ends caffeinate if this server dies. Closing the lid still sleeps.
const AWAKE_ROUTES = new Set(['complete', 'exec', 'spawn']);
const awake = { busy: 0, proc: null, timer: null };
function holdAwake(res) {
  if (process.platform !== 'darwin') return;
  awake.busy++;
  clearTimeout(awake.timer);
  if (!awake.proc) {
    try {
      awake.proc = spawn('caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' });
      awake.proc.on('error', () => { awake.proc = null; });
      awake.proc.on('exit', () => { awake.proc = null; });
    } catch (e) { awake.proc = null; }
  }
  let done = false;
  res.on('close', () => {
    if (done) return; done = true;
    if (--awake.busy > 0) return;
    // steps follow each other with short gaps: wait a little before letting the Mac sleep
    awake.timer = setTimeout(() => { if (!awake.busy && awake.proc) { awake.proc.kill(); awake.proc = null; } }, 60000);
  });
}

// ---- AI providers -------------------------------------------------------
function which(cmd) {
  return new Promise((resolve) => { const p = spawn('/bin/zsh', ['-lc', 'command -v ' + cmd]); let o = ''; p.stdout.on('data', (c) => (o += c)); p.on('close', (code) => resolve(code === 0 ? o.trim() : '')); });
}

// A model name chosen in Settings (empty = the tool's own default). Only plain names pass.
const modelName = (m) => { const s = String(m || '').trim(); return /^[A-Za-z0-9._:\[\]-]{1,80}$/.test(s) ? s : ''; };

async function askGPT(prompt, images, model) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw Object.assign(new Error('OPENAI_API_KEY is not set. Put it in rough-cut/.env'), { code: 'no_key' });
  model = model || process.env.OPENAI_MODEL || 'gpt-5';
  const content = [{ type: 'input_text', text: prompt }];
  for (const im of images) content.push({ type: 'input_image', image_url: 'data:' + im.mime + ';base64,' + im.b64 });
  const r = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ model, input: [{ role: 'user', content }] }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || 'OpenAI error ' + r.status), { code: 'openai_' + r.status });
  if (typeof j.output_text === 'string') return j.output_text;
  return (j.output || []).flatMap((o) => o.content || []).map((c) => c.text || '').join('');
}

async function askCodex(prompt, images, model) {
  const bin = await which('codex');
  if (!bin) throw Object.assign(new Error('Codex CLI not found. Install it and run `codex login`.'), { code: 'no_codex' });
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'lcb-codex-'));
  try {
    const out = path.join(dir, 'answer.txt');
    const args = ['exec', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only', '-C', dir, '--output-last-message', out];
    if (model || process.env.CODEX_MODEL) args.push('-m', model || process.env.CODEX_MODEL);
    let n = 0;
    for (const im of images) { const f = path.join(dir, 'img' + n++ + '.jpg'); await fsp.writeFile(f, Buffer.from(im.b64, 'base64')); args.push('-i', f); }
    args.push('-'); // prompt comes from stdin
    await new Promise((resolve, reject) => {
      const p = spawn(bin, args, { cwd: dir });
      let err = '';
      p.stderr.on('data', (c) => (err += c));
      p.on('error', reject);
      p.on('close', (code) => (code === 0 ? resolve() : reject(Object.assign(new Error(err.trim().split('\n').slice(-3).join(' ') || 'codex exited ' + code), { code: 'codex_' + code }))));
      p.stdin.end(prompt);
    });
    return (await fsp.readFile(out, 'utf8')).trim();
  } finally { fsp.rm(dir, { recursive: true, force: true }).catch(() => {}); }
}

// Claude Code CLI: uses the Claude subscription of whoever is logged in on this Mac.
// Finds `claude` on PATH, or the copy bundled with the Claude desktop app.
async function claudeBin() {
  const onPath = await which('claude');
  if (onPath) return onPath;
  const base = path.join(os.homedir(), 'Library/Application Support/Claude/claude-code');
  try {
    const found = [];
    for (const v of await fsp.readdir(base)) for (const h of await fsp.readdir(path.join(base, v)).catch(() => [])) {
      const b = path.join(base, v, h, 'claude.app/Contents/MacOS/claude');
      if (fs.existsSync(b)) found.push(b);
    }
    return found.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).pop() || '';
  } catch (e) { return ''; }
}

async function askClaude(prompt, images, model) {
  const bin = await claudeBin();
  if (!bin) throw Object.assign(new Error('Claude Code not found. Install the Claude desktop app or Claude Code.'), { code: 'no_claude' });
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'lcb-claude-'));
  try {
    const args = ['-p', '--output-format', 'json', '--no-session-persistence',
      '--system-prompt', 'You are called from a local video-editing web page, not a chat. Answer exactly what the prompt asks, in the format it asks for. Do not ask questions back.'];
    if (model) args.push('--model', model);
    const files = [];
    let n = 0;
    for (const im of images) { const f = path.join(dir, 'img' + n++ + '.jpg'); await fsp.writeFile(f, Buffer.from(im.b64, 'base64')); files.push(f); }
    if (files.length) {
      prompt += '\n\nLook at these images with the Read tool before answering (they are part of the input):\n' + files.join('\n');
      args.push('--tools', 'Read', '--allowedTools', 'Read', '--max-turns', String(files.length + 4));
    } else args.push('--tools', '', '--max-turns', '1');
    const out = await new Promise((resolve, reject) => {
      const p = spawn(bin, args, { cwd: dir });
      let o = '', err = '';
      p.stdout.on('data', (c) => (o += c));
      p.stderr.on('data', (c) => (err += c));
      p.on('error', reject);
      p.on('close', () => resolve(o || err));
      p.stdin.end(prompt);
    });
    let j;
    try { j = JSON.parse(out.trim().split('\n').pop()); } catch (e) { throw Object.assign(new Error(out.trim().slice(-300) || 'Claude Code returned nothing'), { code: 'claude_output' }); }
    if (j.is_error) {
      const msg = String(j.result || 'Claude Code error');
      const login = /auth|log ?in|sign in/i.test(msg);
      throw Object.assign(new Error(login ? 'Claude Code is not signed in. In Terminal run: "' + bin + '" auth login' : msg), { code: login ? 'claude_login' : 'claude_error' });
    }
    return String(j.result || '').trim();
  } finally { fsp.rm(dir, { recursive: true, force: true }).catch(() => {}); }
}

// ---- choosing existing files (macOS file dialog) ----
// A web page cannot see where a dragged file lives, so "use the file where it is" asks the OS for the path.
function pickFiles(multiple) {
  return new Promise((resolve, reject) => {
    if (process.platform !== 'darwin') return reject(Object.assign(new Error('Choosing files this way needs macOS.'), { code: 'pick_unsupported' }));
    const script = [
      'set picked to choose file of type {"public.movie", "public.image"} with prompt "Choose videos or photos"' + (multiple ? ' with multiple selections allowed' : ''),
      'if class of picked is not list then set picked to {picked}',
      'set out to ""',
      'repeat with f in picked',
      'set out to out & POSIX path of f & linefeed',
      'end repeat',
      'return out',
    ];
    const p = spawn('osascript', script.flatMap((l) => ['-e', l]));
    let o = '', e = '';
    p.stdout.on('data', (c) => (o += c)); p.stderr.on('data', (c) => (e += c));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code === 0) return resolve(o.split('\n').filter(Boolean));
      if (/-128/.test(e)) return resolve([]); // the person pressed Cancel
      reject(Object.assign(new Error(e.trim() || 'file dialog failed'), { code: 'pick_failed' }));
    });
  });
}
async function registerLinked(paths) {
  const out = [];
  for (const p of paths) {
    if (!path.isAbsolute(p) || !(clipList.VIDEO_RE.test(p) || clipList.IMAGE_RE.test(p)) || !(await fsp.stat(p).then((s) => s.isFile(), () => false))) continue;
    out.push(await clipList.register(p, p.startsWith(clipList.WORKSPACE + path.sep) ? 'copy' : 'link'));
  }
  return out;
}

// ---- clean up drafts after the final video is made ----
// Removes the copies in workspace/media and the intermediate files in the project's work/ folder.
// Never touches work/out/ (the finished video) or files that are only linked.
async function sizeOf(p) {
  let st;
  try { st = await fsp.lstat(p); } catch (e) { return 0; }
  if (!st.isDirectory()) return st.size;
  let n = 0;
  for (const name of await fsp.readdir(p)) n += await sizeOf(path.join(p, name));
  return n;
}
// Files a project uses: timeline clips and sounds, the wizard's clips and reference video.
function projectFiles(p) {
  const t = (p && p.timeline) || {}, su = (p && p.setup) || {}, out = new Set();
  const add = (f) => { if (typeof f === 'string' && path.isAbsolute(f)) out.add(path.resolve(f)); };
  for (const it of [...(t.video || []), ...(t.audio || [])]) add(it && it.file);
  for (const m of su.media || []) add(m && m.path);
  if (su.template) add(su.template.path);
  return out;
}
// Only what this project alone uses is offered: a copied clip or reference video that another
// project still needs is kept.
async function cleanup(project, confirm) {
  const proj = /^[A-Za-z0-9_-]{1,64}$/.test(String(project || '')) ? String(project) : 'default';
  const work = path.join(PROJECTS, proj, 'work');
  const mine = projectFiles(await readProject(proj)), others = new Set();
  for (const p of await listProjects()) if (p.id !== proj) for (const f of projectFiles(await readProject(p.id))) others.add(f);
  const onlyMine = (f) => mine.has(path.resolve(f)) && !others.has(path.resolve(f));
  const copies = [];
  for (const c of await clipList.list()) {
    if (c.mode !== 'copy' || c.missing || !c.abs.startsWith(clipList.MEDIA + path.sep) || !onlyMine(c.abs)) continue;
    copies.push({ id: c.id, name: path.basename(c.abs), file: c.abs, bytes: await sizeOf(c.abs) });
  }
  const tplDir = path.join(clipList.MEDIA, '_templates') + path.sep;
  const tpls = [...mine].filter((f) => f.startsWith(tplDir) && onlyMine(f) && fs.existsSync(f));
  let tplBytes = 0;
  for (const f of tpls) tplBytes += await sizeOf(f);
  const items = [];
  try { for (const n of await fsp.readdir(work)) if (n !== 'out') items.push(path.join(work, n)); } catch (e) { /* no work folder yet */ }
  let workBytes = 0;
  for (const it of items) workBytes += await sizeOf(it);
  const out = { clips: copies.map(({ id, name, bytes }) => ({ id, name, bytes })), referenceBytes: tplBytes, workBytes, totalBytes: copies.reduce((s, c) => s + c.bytes, 0) + tplBytes + workBytes, keep: path.join(work, 'out') };
  if (!confirm) return out;
  for (const c of copies) await fsp.rm(c.file, { force: true });
  for (const f of tpls) await fsp.rm(f, { force: true });
  for (const it of items) await fsp.rm(it, { recursive: true, force: true });
  await clipList.markCleaned(copies.map((c) => c.id));
  return { ...out, deleted: true };
}

// ---- projects: one folder per project under workspace/projects/<id>/ ----
// The id is the folder name (letters, digits, - and _ only); the title lives in project.json.
const PROJECTS = path.join(WORKSPACE, 'projects');
const projId = (id) => { const s = String(id || ''); if (!/^[A-Za-z0-9_-]{1,64}$/.test(s)) throw Object.assign(new Error('bad project id'), { code: 'bad_project' }); return s; };
async function readProject(id) { try { return JSON.parse(await fsp.readFile(path.join(PROJECTS, id, 'project.json'), 'utf8')); } catch (e) { return null; } }
async function listProjects() {
  const out = [];
  let names = [];
  try { names = await fsp.readdir(PROJECTS); } catch (e) { /* no projects yet */ }
  for (const id of names) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) continue;
    const file = path.join(PROJECTS, id, 'project.json');
    let st; try { st = await fsp.stat(file); } catch (e) { continue; }
    const p = await readProject(id) || {};
    const t = p.timeline || {};
    out.push({ id, title: p.title || t.title || id, updatedAt: st.mtimeMs, createdAt: p.createdAt || null, clips: Array.isArray(t.video) ? t.video.length : 0, job: p.job ? { action: p.job.action, status: p.job.status } : null });
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}
// A new id from the date, e.g. 2026-12-05_1830, with -2, -3 ... if that folder exists.
async function newProjectId() {
  const d = new Date(), z = (n) => String(n).padStart(2, '0');
  const stem = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes());
  for (let n = 1; ; n++) { const id = n === 1 ? stem : stem + '-' + n; if (!fs.existsSync(path.join(PROJECTS, id))) return id; }
}
async function createProject(title, from) {
  const id = await newProjectId();
  const now = Date.now();
  let data = { schemaVersion: 1, title: String(title || '').slice(0, 200) || id, createdAt: now, timeline: null, setup: null, job: null };
  if (from) { // duplicate: same timeline and settings, its own empty work folder; jobs are not copied
    const src = await readProject(projId(from));
    if (!src) throw Object.assign(new Error('project not found'), { code: 'no_project' });
    data = { ...src, title: data.title, createdAt: now, job: null, setup: src.setup ? { ...src.setup, work: null } : null };
    if (data.timeline) data.timeline = { ...data.timeline, title: data.title };
  }
  await wsWrite(path.join(PROJECTS, id, 'project.json'), JSON.stringify(data, null, 2) + '\n');
  return { id, title: data.title };
}

// Delete a project for good: its folder (timeline, work files, finished video in work/out),
// the copied clips and reference video no other project uses, and their cached AI frames.
// Linked originals are never touched. Without confirm it only says what would go.
async function deleteProject(id, confirm) {
  const proj = projId(id), dir = path.join(PROJECTS, proj);
  if (!fs.existsSync(dir)) throw Object.assign(new Error('project not found'), { code: 'no_project' });
  const mine = projectFiles(await readProject(proj)), others = new Set();
  for (const p of await listProjects()) if (p.id !== proj) for (const f of projectFiles(await readProject(p.id))) others.add(f);
  const onlyMine = (f) => mine.has(path.resolve(f)) && !others.has(path.resolve(f));
  const copies = [];
  for (const c of await clipList.list()) {
    if (c.mode !== 'copy' || !c.abs.startsWith(clipList.MEDIA + path.sep) || !onlyMine(c.abs)) continue;
    copies.push({ id: c.id, name: path.basename(c.abs), file: c.abs, bytes: await sizeOf(c.abs) });
  }
  const tplDir = path.join(clipList.MEDIA, '_templates') + path.sep;
  const tpls = [...mine].filter((f) => f.startsWith(tplDir) && onlyMine(f) && fs.existsSync(f));
  let tplBytes = 0;
  for (const f of tpls) tplBytes += await sizeOf(f);
  const folderBytes = await sizeOf(dir);
  const out = { id: proj, folderBytes, hasVideo: fs.existsSync(path.join(dir, 'work', 'out')), clips: copies.map(({ id: cid, name, bytes }) => ({ id: cid, name, bytes })), referenceBytes: tplBytes, totalBytes: folderBytes + copies.reduce((n, c) => n + c.bytes, 0) + tplBytes };
  if (!confirm) return out;
  await fsp.rm(dir, { recursive: true, force: true });
  for (const c of copies) await fsp.rm(c.file, { force: true });
  for (const f of tpls) await fsp.rm(f, { force: true });
  const cache = path.join(WORKSPACE, '.cache', 'clips');
  const ids = copies.map((c) => c.id);
  for (const n of await fsp.readdir(cache).catch(() => [])) if (ids.some((cid) => n.length === cid.length + 9 && n.startsWith(cid + '-'))) await fsp.rm(path.join(cache, n), { recursive: true, force: true });
  await clipList.remove(ids);
  return { ...out, deleted: true };
}

// ---- request handlers ---------------------------------------------------
async function api(req, res, route) {
  const raw = await readBody(req);
  const body = raw.length && req.headers['content-type'] !== 'application/octet-stream' ? JSON.parse(raw.toString('utf8')) : {};

  if (route === 'status') {
    return sendJson(res, 200, { codex: !!(await which('codex')), claude: !!(await claudeBin()), gpt: !!process.env.OPENAI_API_KEY, gptModel: process.env.OPENAI_MODEL || 'gpt-5', home: os.homedir(), root: ROOT, workspace: WORKSPACE });
  }
  if (route === 'complete') {
    const images = Array.isArray(body.images) ? body.images : [];
    const ask = body.provider === 'gpt' ? askGPT : body.provider === 'claude' ? askClaude : askCodex;
    const text = await ask(String(body.prompt || ''), images, modelName(body.model));
    return sendJson(res, 200, { text });
  }
  if (route === 'ws/read') {
    try { return sendJson(res, 200, { exists: true, data: JSON.parse(await fsp.readFile(wsPath(body.file), 'utf8')) }); }
    catch (e) { if (e.code === 'ENOENT') return sendJson(res, 200, { exists: false }); throw e; }
  }
  if (route === 'ws/write') { await wsWrite(wsPath(body.file), JSON.stringify(body.data, null, 2) + '\n'); return sendJson(res, 200, {}); }
  if (route === 'workspace/cleanup') return sendJson(res, 200, await cleanup(body.project, body.confirm === true));
  if (route === 'projects/list') return sendJson(res, 200, { projects: await listProjects() });
  if (route === 'projects/create') return sendJson(res, 200, await createProject(body.title, body.from ? projId(body.from) : null));
  if (route === 'projects/delete') return sendJson(res, 200, await deleteProject(body.id, body.confirm === true));
  if (route === 'clips/list') return sendJson(res, 200, { clips: await clipList.list() });
  if (route === 'clips/register') return sendJson(res, 200, { clips: await registerLinked(Array.isArray(body.paths) ? body.paths : []) });
  if (route === 'clips/link') return sendJson(res, 200, { clips: await registerLinked(await pickFiles(true)) });
  if (route === 'clips/update') return sendJson(res, 200, { clip: await clipList.update(String(body.id || ''), body) });
  if (route === 'clips/relink') {
    const [file] = await pickFiles(false);
    if (!file) return sendJson(res, 200, { clip: null });
    return sendJson(res, 200, { clip: await clipList.relink(String(body.id), file) });
  }
  if (route === 'fs/read') { const b = await fsp.readFile(body.path); return send(res, 200, b, 'application/octet-stream'); }
  if (route === 'fs/readdir') {
    const ents = await fsp.readdir(body.path, { withFileTypes: true });
    return sendJson(res, 200, ents.map((e) => ({ name: e.name, isFile: e.isFile(), isDirectory: e.isDirectory() })));
  }
  if (route === 'fs/exists') return sendJson(res, 200, { exists: fs.existsSync(body.path) });
  if (route === 'fs/mkdir') { await fsp.mkdir(body.path, { recursive: !!body.recursive }); return sendJson(res, 200, {}); }
  if (route === 'fs/write') { await fsp.mkdir(path.dirname(body.path), { recursive: true }); await fsp.writeFile(body.path, Buffer.from(body.b64, 'base64')); return sendJson(res, 200, {}); }
  if (route === 'reveal') { spawn('open', ['-R', body.path]); return sendJson(res, 200, {}); }
  if (route === 'exec') {
    const p = spawn('/bin/zsh', ['-lc', body.cmd], { cwd: body.cwd || undefined });
    let o = '', e = '';
    p.stdout.on('data', (c) => (o += c)); p.stderr.on('data', (c) => (e += c));
    p.on('error', (er) => sendJson(res, 200, { code: -1, stdout: o, stderr: e + er.message }));
    return p.on('close', (code) => sendJson(res, 200, { code, stdout: o, stderr: e }));
  }
  if (route === 'spawn') {
    // streams newline-delimited JSON: {t:'o'|'e', d:text} ... {t:'x', code}
    res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
    const p = spawn(body.cmd, body.args || [], { cwd: body.cwd || undefined });
    const w = (o) => res.write(JSON.stringify(o) + '\n');
    p.stdout.on('data', (c) => w({ t: 'o', d: c.toString() }));
    p.stderr.on('data', (c) => w({ t: 'e', d: c.toString() }));
    p.on('error', (er) => { w({ t: 'e', d: er.message }); w({ t: 'x', code: -1 }); res.end(); });
    p.on('close', (code) => { w({ t: 'x', code }); res.end(); });
    res.on('close', () => { try { p.kill(); } catch (e) { /* already done */ } });
    return;
  }
  sendJson(res, 404, { error: 'unknown route', code: 'unknown_route' }); // usually: the page is newer than this running server
}

// ---- dropped videos: copied into workspace/media/ on this Mac, registered in videos.json, played back from there ----
const MEDIA = clipList.MEDIA;
const safeName = (n) => path.basename(String(n || 'video')).replace(/[\/\\:*?"<>|\x00-\x1f]/g, '_').slice(0, 180) || 'video';

// A different file with the same name gets "name (2).mp4", so nothing is overwritten.
async function freeName(dir, name, size) {
  const ext = path.extname(name), stem = name.slice(0, name.length - ext.length);
  for (let n = 1; ; n++) {
    const cand = n === 1 ? name : stem + ' (' + n + ')' + ext;
    try { const st = await fsp.stat(path.join(dir, cand)); if (size && st.size === size) return { name: cand, same: true }; }
    catch (e) { return { name: cand, same: false }; }
  }
}
async function upload(req, res, u) {
  const template = u.searchParams.get('kind') === 'template'; // a reference video is stored but is not footage
  const dir = template ? path.join(MEDIA, '_templates') : MEDIA;
  await fsp.mkdir(dir, { recursive: true });
  const size = Number(req.headers['content-length'] || 0);
  const { name, same } = await freeName(dir, safeName(u.searchParams.get('name')), size);
  const dest = path.join(dir, name);
  const done = async (extra) => {
    const clip = template ? null : await clipList.register(dest, 'copy');
    sendJson(res, 200, { path: dest, name, clip, ...extra });
  };
  if (same) { req.resume(); req.on('end', () => done({ reused: true }).catch((e) => sendJson(res, 500, { error: String(e.message) }))); return; } // already copied: skip
  const tmp = dest + '.part';
  const out = fs.createWriteStream(tmp);
  req.pipe(out);
  out.on('finish', async () => { try { await fsp.rename(tmp, dest); await done(); } catch (e) { sendJson(res, 500, { error: String(e.message) }); } });
  out.on('error', (e) => sendJson(res, 500, { error: String(e.message) }));
  req.on('aborted', () => { out.destroy(); fsp.rm(tmp, { force: true }).catch(() => {}); });
}

async function media(req, res, u) {
  const file = String(u.searchParams.get('p') || '');
  let stat;
  try { stat = await fsp.stat(file); } catch (e) { return send(res, 404, 'not found', 'text/plain'); }
  const ext = path.extname(file).toLowerCase();
  const type = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.aac': 'audio/aac', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp', '.heic': 'image/heic', '.heif': 'image/heif' }[ext] || 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (range) {
    const start = range[1] ? Number(range[1]) : 0, last = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    res.writeHead(206, { 'content-type': type, 'content-length': last - start + 1, 'content-range': 'bytes ' + start + '-' + last + '/' + stat.size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' });
    return fs.createReadStream(file, { start, end: last }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'content-length': stat.size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}

async function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel === '/') rel = '/index.html';
  let file = path.join(ROOT, 'src', rel);
  if (rel.startsWith('/examples/')) file = path.join(ROOT, rel);
  if (!file.startsWith(path.join(ROOT, 'src')) && !file.startsWith(path.join(ROOT, 'examples'))) return send(res, 403, 'forbidden', 'text/plain');
  try {
    let buf = await fsp.readFile(file);
    const ext = path.extname(file);
    if (rel === '/index.html') buf = Buffer.from(buf.toString('utf8').replace('</head>', '<meta name="lcb-token" content="' + TOKEN + '">\n</head>'));
    send(res, 200, buf, MIME[ext] || 'application/octet-stream');
  } catch (e) { send(res, 404, 'not found', 'text/plain'); }
}

http.createServer(async (req, res) => {
  try {
    const host = String(req.headers.host || '');
    if (host !== HOST + ':' + PORT && host !== 'localhost:' + PORT) return send(res, 403, 'bad host', 'text/plain');
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/media') { // <video> cannot send headers, so the token rides in the query string
      if (u.searchParams.get('t') !== TOKEN) return send(res, 403, 'bad token', 'text/plain');
      return await media(req, res, u);
    }
    if (u.pathname.startsWith('/api/')) {
      if (req.method !== 'POST' || req.headers['x-lcb-token'] !== TOKEN) return sendJson(res, 403, { error: 'bad token' });
      if (u.pathname === '/api/upload') return await upload(req, res, u);
      const route = u.pathname.slice(5);
      if (AWAKE_ROUTES.has(route)) holdAwake(res);
      return await api(req, res, route);
    }
    await serveStatic(req, res, u.pathname);
  } catch (e) {
    if (!res.headersSent) sendJson(res, 500, { error: String(e && e.message), code: e && e.code });
    else res.end();
  }
}).listen(PORT, HOST, () => { ensureWorkspace(); console.log('Layered Cut Board: http://' + HOST + ':' + PORT); });
