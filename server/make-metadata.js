// Adds clips to workspace/videos.json: path, length, size, frame rate, audio.
//
//   node server/make-metadata.js                        scan workspace/media/
//   node server/make-metadata.js ~/Movies/clips         link the clips where they are (not copied)
//   node server/make-metadata.js ~/Movies/clips --copy  copy them into workspace/media/ first
//
// Re-running is safe: what you wrote by hand ("about", "keep", "tags") is kept, and clips
// already in the list stay. Needs ffprobe (comes with FFmpeg).

'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const clips = require('./clips');

(async () => {
  const args = process.argv.slice(2);
  const copy = args.includes('--copy');
  const given = args.find((a) => !a.startsWith('--'));
  const srcDir = given ? path.resolve(given.replace(/^~(?=\/|$)/, os.homedir())) : clips.MEDIA;

  if (!fs.existsSync(srcDir)) { console.error('Folder not found: ' + srcDir); process.exit(1); }
  fs.mkdirSync(clips.MEDIA, { recursive: true });
  const files = fs.readdirSync(srcDir).filter((n) => clips.VIDEO_RE.test(n) && !n.startsWith('.')).sort();
  if (!files.length) { console.error('No video files in ' + srcDir); process.exit(1); }

  for (const name of files) {
    let file = path.join(srcDir, name), mode = srcDir === clips.MEDIA ? 'copy' : 'link';
    if (copy && srcDir !== clips.MEDIA) { fs.copyFileSync(file, path.join(clips.MEDIA, name)); file = path.join(clips.MEDIA, name); mode = 'copy'; }
    const e = await clips.register(file, mode);
    if (e.probeError) console.error('ffprobe failed for ' + name + ': ' + e.probeError);
  }

  const all = await clips.list();
  const blank = all.filter((v) => !v.about).length;
  console.log('workspace/videos.json now lists ' + all.length + ' clips (' + Math.round(all.reduce((s, v) => s + (v.durationSec || 0), 0)) + ' s).');
  if (blank) console.log(blank + ' still need an "about" line.');
  const lost = all.filter((v) => v.missing).length;
  if (lost) console.log(lost + ' listed clips can no longer be found; check their paths.');
})();
