# Layered Cut Board: notes for AI coding tools

(Codex reads AGENTS.md; Claude Code reads CLAUDE.md. They say the same thing.)

An AI-assisted rough-cut video editor. The rough cut IS the final product: pick clips, order them, trim, add text and sound. It does not generate video.

## Layout
- `src/index.html`  the page (structure)
- `src/style.css`   look and feel
- `src/app.js`      the board: timeline, inspector, wizard, jobs, AI chat tools
- `src/plan.js`     the wizard's option table: how each choice is shown, what the AI reads, which cutlist fields code sets
- `src/runtime.js`  adapter: AI provider switch (Codex / Claude Code / GPT) and local file/command access
- `server/server.js` local server (Node, no packages): serves the page, calls the AI, runs FFmpeg/Python
- `workspace/`      the user's own data, never in Git: `videos.json` (clip metadata: path, length, size, `about`, `tags`, `keep`), `prefs.json`, `projects/<name>/project.json`, `.cache/clips/` (frames and speech the AI used to write an about; safe to delete)
- `examples/`       templates that ship with the code: `videos.example.json`, `sample-timeline.json`
- `server/clips.js` reads, probes (ffprobe) and writes `workspace/videos.json`; `server/make-metadata.js` is its command line (keeps hand-written `about`)
- `workspace/media/` clips copied in by drag and drop; the main "Choose videos and photos…" button links files where they are (`mode: "link"`, absolute path, nothing copied); photos are clips with `kind: "image"` and a default `durationSec` of 4 (shown as a still, no sound)
- `music/` raw music (not in Git)
- `docs/`           system diagram, notes

## Run
`node server/server.js` then open http://127.0.0.1:5173

## Rules
- Read `workspace/videos.json` first to learn what each clip is and how long it is; do not probe files or ask for paths.
- `workspace/` is private to each user. Never commit it, and never put personal data in `examples/`.
- Videos added in the board are registered in `workspace/videos.json` automatically. For files added by hand run `node server/make-metadata.js [folder] [--copy]`. Then fill in each `about` (by hand, or in the board: Clips → AI writes).
- Work in small steps: one change, then commit.
- Never commit `.env` or media files.
- All AI calls go through `src/runtime.js` (`sample`). To add a provider, add it to `server/server.js` (`askX`) and `provider()` in runtime.js.
- Timeline times are in seconds. Timeline JSON: `video[]`, `text[]`, `audio[]`.

## Git workflow
Solo project, but the history should read clearly: one direction (a feature or fix) = one branch = one PR, made of several small commits.

- **Branch per direction.** Do not work on `main`. Branch from an up-to-date `main`, named `<type>/<short-kebab-name>`, e.g. `feat/workspace-storage`, `fix/trim-overflow`. One branch covers one feature that can be run and checked on its own.
- **Commit in small steps inside the branch.** One step = one commit, each with its own message. Do not squash them away.
- **Open one PR per branch into `main`** (`gh pr create --base main`) and merge it keeping the commits (merge commit or rebase, not squash). Delete the branch after merging.
- **Direct commit to `main` is allowed only for tiny changes**: docs/comments/README edits, typo fixes, or an obvious one- or two-line fix. When unsure, use a branch.
- **Commit message format:** `type: short summary`, imperative, no trailing period. Types: `feat`, `fix`, `refactor`, `docs`, `style` (look only), `chore` (config, tooling, metadata). Write in English.
- **PR title** says the direction in one line, same `type: short summary` format. The commits carry the detail. The PR description may be in Chinese.
- Never merge a PR or push to `main` unless the user asked for it.
