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

## Video metadata
Put clips in `videos/` (or run `node server/make-metadata.js ~/path/to/clips --copy` to copy them in), then:
```bash
node server/make-metadata.js
```
This writes `workspace/videos.json` (path, length, size, frame rate, audio). Fill in each clip's one-line `about`; re-running keeps what you wrote. The AI reads this file instead of searching your computer for paths.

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
| `videos/`, `music/` | your media (stays on your computer, not in Git) |
| `docs/` | notes and the system map |
| `skills/`, `.claude-plugin/` | the `jianying-cut` Claude plugin (transcribe, analyse footage, write JianYing drafts) |
| `board/` | the first version of the board, as a Claude artifact (kept for history) |

## The jianying-cut plugin
`skills/jianying-cut` turns raw footage into a JianYing draft you can fine-tune: it transcribes speech (mlx-whisper), analyses frames, picks music and beats, and writes the draft. Three styles: talking head, first-person experience, vlog beat-sync. Install with `setup.sh`; details are in `skills/jianying-cut/SKILL.md` and in the Chinese README.

## Status
Week 12 final project: exported from a Claude artifact into a project folder, with a switchable AI provider (Codex / Claude Code / GPT) and clip metadata.
