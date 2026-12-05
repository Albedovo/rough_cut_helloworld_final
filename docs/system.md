# System map (draft: replace with your hand drawing, photo in this folder)

| Step | What |
|---|---|
| Comes in | raw videos (copied to `workspace/media/` or used where they are), your request (kind of video, length, aspect) |
| Handles it | `src/app.js` builds a prompt → `server/server.js` → Codex CLI, Claude Code CLI **or** GPT API → returns a cutlist (JSON) |
| Changes | the timeline (`video[]`, `text[]`, `audio[]`); you drag/trim, or the AI chat edits it with tools |
| Goes out | `out/final.mp4` (FFmpeg), or a JianYing draft (optional, only if JianYing is installed) |

Where each part runs: page = your browser; server, FFmpeg, Python, Codex / Claude Code CLI = your computer; GPT = OpenAI's servers (needs `OPENAI_API_KEY`, kept in `.env` on the server, never in the page).
A model runs while someone uses it: yes (rough cut and chat).

## One piece of code to explain
`provider()` in `src/runtime.js`: reads the saved setting and returns "codex" or "gpt". Everything else sends to that one choice.
