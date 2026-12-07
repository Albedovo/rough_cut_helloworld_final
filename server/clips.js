// The clip list: workspace/videos.json. One place that reads, probes and writes it.
// Used by server.js (uploads, link, relink, cleanup) and make-metadata.js (command line).
//
// Paths in videos.json: inside workspace/ -> relative to workspace/ (e.g. "media/a.mp4");
// anywhere else (linked files) -> absolute.

'use strict';
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { execFile } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const WORKSPACE = path.join(ROOT, 'workspace');
const MEDIA = path.join(WORKSPACE, 'media');
const FILE = path.join(WORKSPACE, 'videos.json');
const VIDEO_RE = /\.(mp4|mov|m4v|mkv|avi|mts|webm|insv)$/i;
const IMAGE_RE = /\.(jpe?g|png|webp|gif|bmp|tiff?|heic|heif)$/i;
const IMAGE_SEC = 4; // default length of a photo on the timeline
const NOTE = 'Your clip list. Fill in "about" by hand or let the AI do it; re-running make-metadata keeps it. ' +
  'Paths inside workspace/ are relative to workspace/; linked files use their absolute path. mode: "copy" = copied into workspace/media, "link" = used where it is.';

const toStored = (abs) => (abs.startsWith(WORKSPACE + path.sep) ? path.relative(WORKSPACE, abs) : abs);
const toAbs = (p) => (path.isAbsolute(p) ? p : path.join(WORKSPACE, p));

async function load() {
  try { const j = JSON.parse(await fsp.readFile(FILE, 'utf8')); if (j && Array.isArray(j.videos)) return j; } catch (e) { /* none yet */ }
  return { videos: [] };
}
async function save(list) {
  list._note = NOTE; list.schemaVersion = 1; list.generatedAt = new Date().toISOString();
  list.totalDurationSec = Math.round(list.videos.reduce((s, v) => s + (v.durationSec || 0), 0) * 100) / 100;
  await fsp.mkdir(WORKSPACE, { recursive: true });
  const tmp = FILE + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(list, null, 2) + '\n');
  await fsp.rename(tmp, FILE);
}

// Changes to the list run one at a time, so two uploads finishing together cannot lose each other's entry.
let queue = Promise.resolve();
const locked = (fn) => { const run = queue.then(fn); queue = run.catch(() => {}); return run; };

function probe(file) { // length, size, frame rate, audio; {} if ffprobe is missing or fails
  return new Promise((resolve) => {
    execFile('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], { maxBuffer: 1 << 24 }, (err, out) => {
      if (err) return resolve({ error: String(err.message).split('\n')[0] });
      try {
        const j = JSON.parse(out);
        const v = (j.streams || []).find((s) => s.codec_type === 'video') || {};
        const a = (j.streams || []).find((s) => s.codec_type === 'audio');
        const [n, d] = String(v.avg_frame_rate || '0/1').split('/').map(Number);
        resolve({
          durationSec: Math.round(Number(j.format.duration || 0) * 100) / 100,
          width: v.width || 0, height: v.height || 0,
          fps: d ? Math.round((n / d) * 100) / 100 : 0,
          hasAudio: !!a,
          sizeMB: Math.round(Number(j.format.size || 0) / 1e4) / 100,
        });
      } catch (e) { resolve({ error: 'ffprobe output not understood' }); }
    });
  });
}

// Photos have no length: ffprobe only gives size; the clip gets a default time to sit on the timeline.
async function probeAny(file) {
  if (!IMAGE_RE.test(file)) return { ...(await probe(file)), kind: 'video' };
  const info = await probe(file), { error, ...rest } = info;
  const size = Math.round((await fsp.stat(file)).size / 1e4) / 100;
  return { kind: 'image', durationSec: IMAGE_SEC, width: rest.width || 0, height: rest.height || 0, fps: 0, hasAudio: false, sizeMB: size };
}
const slugOf = (name) => name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'clip';

// Adds or refreshes the entry for one file. Keeps what the user wrote (about, tags, keep).
function register(absFile, mode) {
  return locked(async () => {
    const list = await load();
    const stored = toStored(absFile);
    const info = await probeAny(absFile);
    const stat = await fsp.stat(absFile);
    let entry = list.videos.find((v) => v.path === stored);
    if (!entry) {
      let id = slugOf(path.basename(absFile)), n = 2;
      while (list.videos.some((v) => v.id === id)) id = slugOf(path.basename(absFile)) + '-' + n++;
      entry = { id, path: stored };
      list.videos.push(entry);
    }
    const { error, ...fields } = info;
    Object.assign(entry, { mode }, fields, { mtime: stat.mtime.toISOString() });
    entry.about = entry.about || ''; entry.tags = entry.tags || []; entry.keep = entry.keep !== false;
    delete entry.cleaned;
    await save(list);
    return { ...entry, abs: absFile, probeError: error || null };
  });
}

// The list as the page shows it: absolute path, and whether the file is still there.
async function list() {
  const j = await load();
  return j.videos.map((v) => ({ ...v, abs: toAbs(v.path), missing: !v.cleaned && !fs.existsSync(toAbs(v.path)) }));
}

// Point an entry at a different file (after the original was moved).
function relink(id, absFile) {
  return locked(async () => {
    const j = await load();
    const entry = j.videos.find((v) => v.id === id);
    if (!entry) throw Object.assign(new Error('no such clip'), { code: 'no_clip' });
    const info = await probeAny(absFile), stat = await fsp.stat(absFile);
    const { error, ...fields } = info;
    Object.assign(entry, { path: toStored(absFile), mode: absFile.startsWith(WORKSPACE + path.sep) ? 'copy' : 'link' }, fields, { mtime: stat.mtime.toISOString() });
    delete entry.cleaned;
    await save(j);
    return { ...entry, abs: absFile, probeError: error || null };
  });
}

// Mark copied clips whose files were deleted by "clean up", so they are not reported as lost.
function markCleaned(ids) {
  return locked(async () => {
    const j = await load();
    for (const v of j.videos) if (ids.includes(v.id)) v.cleaned = true;
    await save(j);
  });
}

// What the person (or the AI on their behalf) writes about a clip: about, keep, tags. Nothing else can change here.
function update(id, patch) {
  return locked(async () => {
    const j = await load();
    const entry = j.videos.find((v) => v.id === id);
    if (!entry) throw Object.assign(new Error('no such clip'), { code: 'no_clip' });
    if (typeof patch.about === 'string') entry.about = patch.about.trim().slice(0, 500);
    if (typeof patch.keep === 'boolean') entry.keep = patch.keep;
    if (Array.isArray(patch.tags)) entry.tags = [...new Set(patch.tags.map((t) => String(t).trim().slice(0, 40)).filter(Boolean))].slice(0, 20);
    await save(j);
    return { ...entry, abs: toAbs(entry.path), missing: !entry.cleaned && !fs.existsSync(toAbs(entry.path)) };
  });
}

// Take entries off the list (copied clips whose files were deleted with their project).
function remove(ids) {
  return locked(async () => {
    const j = await load();
    j.videos = j.videos.filter((v) => !ids.includes(v.id));
    await save(j);
  });
}

module.exports = { ROOT, WORKSPACE, MEDIA, FILE, VIDEO_RE, IMAGE_RE, IMAGE_SEC, load, save, locked, probe, register, list, relink, markCleaned, update, remove, toAbs, toStored };
