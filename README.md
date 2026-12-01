# Layered Cut Board

An AI-assisted **rough-cut** video editor that runs in the browser. Load raw clips, let an AI propose a rough cut, then adjust the timeline by hand or by chatting with the AI. Export a JianYing (剪映) draft or render an mp4 with FFmpeg.

## Run it
```bash
node server/server.js
# open http://127.0.0.1:5173
```
Needs Node 18+. For the full pipeline also FFmpeg, Python, and the `jianying-cut` skill (Settings → Check setup).

## Choose the AI (Settings → AI model)
- **Codex**: uses the Codex CLI on this computer. Run `codex login` once.
- **GPT**: uses the OpenAI API. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.

## Video metadata
Put clips in `videos/` (or run `node server/make-metadata.js ~/path/to/clips --copy` to copy them in), then:
```bash
node server/make-metadata.js
```
This writes `data/videos.json` (path, length, size, frame rate, audio). Fill in each clip's one-line `about`; re-running keeps what you wrote. The AI reads this file instead of searching your computer for paths.

## How it works
person → browser page (`src/`) → local server (`server/server.js`) → AI (Codex or GPT) / FFmpeg / Python → timeline JSON → JianYing draft or mp4.
See `docs/system.md` for the diagram.

## Folders
| Folder | What it is |
|---|---|
| `src/` | the web page: HTML (structure), CSS (look), JS (behaviour) |
| `server/` | tiny local server; keeps keys off the page |
| `data/` | clip metadata and the example timeline |
| `videos/`, `music/` | your media (stays on your computer) |
| `docs/` | notes and the system diagram |

## Status
Week 12 final project: exported from a Claude artifact into a folder; AI provider made switchable (Codex / GPT).
