# Layered Cut Board

[English](README.md) · [简体中文](README.zh-CN.md)

An AI-assisted **rough-cut** video editor that runs in the browser. Load raw clips, let an AI propose a rough cut, then adjust the timeline by hand or by chatting with the AI. Export a JianYing (剪映) draft, or render an mp4 with FFmpeg.

The rough cut is the final product: it picks clips, orders them, trims, and adds text and sound. It does not generate video.

## Run it
```bash
node server/server.js
# open http://127.0.0.1:5173
```
Needs Node 18+. For the full pipeline also FFmpeg, Python, and the `jianying-cut` skill (Settings → Check setup). JianYing (剪映) is optional: “Render video” makes the mp4 without it; only “To JianYing draft” needs it.

## Choose the AI (Settings → AI model)
- **Codex**: uses the Codex CLI on this computer. Run `codex login` once.
- **Claude Code**: uses Claude Code on this computer (your own Claude subscription, no API key). It also finds the copy bundled with the Claude desktop app. Sign in once: `claude auth login`.
- **GPT**: uses the OpenAI API. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.

Under the provider, **Model** picks the model (empty = the tool's own default; for Claude Code: `opus`, `sonnet`, `haiku`). It is saved in `workspace/prefs.json` and shown next to the AI's name.

## Video metadata
There are two ways to bring clips in, and they behave differently:

- **Drag and drop:** the clips are **copied** into `workspace/media/`. This needs more disk space.
- **“Choose videos and photos…” (the big button, the default):** the clips are used **where they are**, nothing is copied. If you move or delete them, the board shows a notice and lets you reconnect them.

Photos (jpg, png, webp, gif; heic only if your browser can show it) work the same way: they become clips with `kind: "image"`, 4 s by default, and you change their time on the timeline. Either way the clip is added to `workspace/videos.json` (path, length, size, frame rate, audio). From the command line, `node server/make-metadata.js ~/path/to/clips [--copy]` does the same. After you export the final video the board offers to delete the copied clips and working files (the finished video and linked originals are kept).

Fill in each clip's one-line `about` in the **Clips** panel (top bar), or press **AI: fill empty abouts** / **AI writes** there: the AI looks at four frames and the first two minutes of speech and writes the about and a few tags. Untick **Use** for clips the AI should leave out. Re-running make-metadata keeps what you wrote. The AI reads `workspace/videos.json` instead of searching your computer for paths.

## Projects
Each rough cut from the wizard is its own project in `workspace/projects/<id>/` (timeline, settings and working files). The **Projects** menu lists them, switches between them and duplicates the open one, and deletes a project with its files (copied clips no other project uses go too, linked originals stay); the board reopens the last project you used. If a rough cut is cut off (page closed, computer asleep), **Continue** picks it up without redoing the transcript, footage analysis or AI plan. All projects share `workspace/videos.json`, and cleanup after the final video only deletes copied clips no other project uses.

## How it works
person → browser page (`src/`) → local server (`server/server.js`) → AI (Codex, Claude Code or GPT) / FFmpeg / Python → timeline JSON → JianYing draft or mp4.
See `docs/system.md` for the system map.

## Folders
| Folder | What it is |
|---|---|
| `src/` | the web page: HTML (structure), CSS (look), JS (behaviour) |
| `server/` | tiny local server; keeps API keys off the page; metadata script |
| `workspace/` | your own data: clip notes, projects, settings (created on first run, never in Git) |
| `examples/` | templates: example clip list and example timeline |
| `music/` | your music (stays on your computer, not in Git) |
| `docs/` | notes and the system map |
| `skills/`, `.claude-plugin/` | the `jianying-cut` Claude plugin (transcribe, analyse footage, write JianYing drafts) |
| `board/` | the first version of the board, as a Claude artifact (kept for history) |

## The jianying-cut plugin
`skills/jianying-cut` turns raw footage into a JianYing draft you can fine-tune: it transcribes speech (mlx-whisper), analyses frames, picks music and beats, and writes the draft. Three styles: talking head, first-person experience, vlog beat-sync. Install with `setup.sh`; details are in `skills/jianying-cut/SKILL.md` and in the Chinese README.

## AI Use

**Building the tool.** I built Layered Cut Board with Claude Code. 64 of the 73 commits are co-authored by Claude (Claude Opus 5.5 and Claude Sonnet 5.5), as their `Co-Authored-By` lines show. The first version of the board (`board/`) was made as a Claude artifact. I chose the direction, the scope and which changes to keep; the reasons are in the PR descriptions, `docs/storage-design.md` and `docs/dry-run.md`. Every AI coding tool reads the same short rule book first: `CLAUDE.md` (Claude Code) and `AGENTS.md` (Codex) say the same thing.

**Inside the tool, while someone uses it.** You pick one AI: Codex, Claude Code or GPT. It does four jobs, and nothing else:
- writes each clip's one-line `about` and tags, from four frames and the first two minutes of speech;
- writes the cut list for a rough cut: a small JSON with which transcript lines, moments and music to use, and one reason (`why`) for each;
- translates subtitles when you ask (cached, so a second run costs nothing);
- in the chat, edits the timeline with the board's own tools. It does not write code, change settings or files, or propose features.

Everything else runs without the AI you picked. Transcription uses Whisper, a speech model that runs on this Mac. The rest is ordinary code: cutting footage into moments and scoring them (motion, brightness, sharpness, loudness; no classifier), volume, fades, pause removal, subtitle style, frame size, building the timeline, rendering with FFmpeg and writing JianYing drafts.

**What leaves your computer.** Only the text and a few frames the AI needs, sent to the AI you picked. Codex runs with a read-only sandbox; Claude Code gets only the Read tool, or no tools; GPT gets the text and images through the API, with the key kept on the local server (`.env`), never in the page. `workspace/` (your clips, notes, projects) is never in Git.

**The final presentation video** (`workspace/presentation/`, not in Git): the script, the animation code (`anim.html`) and the render scripts were written with Claude Code; the narration is a synthetic voice, Kokoro (`kokoro-onnx`), not my voice; the sound effects in the opening are synthesized in code (`sfx.py`), no downloaded audio.

## Credits

- [pyJianYingDraft](https://github.com/GuanYixuan/pyJianYingDraft): writes JianYing drafts.
- [Whisper](https://github.com/openai/whisper) through [mlx-whisper](https://github.com/ml-explore/mlx-examples): speech to text, on this Mac.
- [librosa](https://librosa.org): music tempo and beats.
- [FFmpeg](https://ffmpeg.org): probing, previews and the final render.
- [JianYing (剪映)](https://www.capcut.cn): optional, to keep editing a draft.
- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx): the presentation narration.
- Codex CLI, Claude Code and the OpenAI API: the AI providers the board can call.

## Status
Week 12 final project: exported from a Claude artifact into a project folder, with a switchable AI provider (Codex / Claude Code / GPT) and clip metadata.
