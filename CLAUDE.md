# Layered Cut Board: notes for AI coding tools

(Codex reads AGENTS.md; Claude Code reads CLAUDE.md. They say the same thing.)

An AI-assisted rough-cut video editor. The rough cut IS the final product: pick clips, order them, trim, add text and sound. It does not generate video.

## Layout
- `src/index.html`  the page (structure)
- `src/style.css`   look and feel
- `src/app.js`      the board: timeline, inspector, wizard, jobs, AI chat tools
- `src/runtime.js`  adapter: AI provider switch (Codex / Claude Code / GPT) and local file/command access
- `server/server.js` local server (Node, no packages): serves the page, calls the AI, runs FFmpeg/Python
- `data/`           `videos.json` (clip metadata: path, length, size, `about`), `sample-timeline.json`
- `server/make-metadata.js` rebuilds `data/videos.json` from `videos/` (keeps hand-written `about`)
- `videos/`, `music/` raw media (not in Git)
- `docs/`           system diagram, notes

## Run
`node server/server.js` then open http://127.0.0.1:5173

## Rules
- Read `data/videos.json` first to learn what each clip is and how long it is; do not probe files or ask for paths.
- After adding videos run `node server/make-metadata.js`, then fill in each `about`.
- Work in small steps: one change, then commit.
- Never commit `.env` or media files.
- All AI calls go through `src/runtime.js` (`sample`). To add a provider, add it to `server/server.js` (`askX`) and `provider()` in runtime.js.
- Timeline times are in seconds. Timeline JSON: `video[]`, `text[]`, `audio[]`.

## Git workflow
Solo project, but the history should read clearly: one change = one branch = one PR = one commit on `main`.

- **Branch per change.** Do not work on `main`. Branch from an up-to-date `main`, named `<type>/<short-kebab-name>`, e.g. `feat/export-progress`, `fix/trim-overflow`.
- **Open a PR when done** (`gh pr create`) and merge with **squash**, so `main` gets exactly one commit per change. Delete the branch after merging.
- **Direct commit to `main` is allowed only for tiny changes**: docs/comments/README edits, typo fixes, or an obvious one- or two-line fix. When unsure, use a branch.
- **Commit message format:** `type: short summary`, imperative, no trailing period. Types: `feat`, `fix`, `refactor`, `docs`, `style` (look only), `chore` (config, tooling, metadata). Write in English.
- **PR title = the squash commit message** (same format).
- Never merge a PR or push to `main` unless the user asked for it.
