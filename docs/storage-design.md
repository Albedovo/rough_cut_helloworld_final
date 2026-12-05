# Storage design: where user data lives

Status: branch 1 (`feat/workspace-storage`) is implemented: `workspace/`, `prefs.json`, `projects/default/project.json`. Uploaded videos still go to `videos/` until branch 2.

## Principle

The repo is a **tool**. Anyone can clone it and connect their own Claude. Their videos, clip notes and projects are private and stay on their own computer.

- **Repo (tracked by Git):** code, style presets, examples, docs.
- **`workspace/` (not tracked):** everything personal.

Same pattern as `.env.example` -> `.env`: the repo ships a template, the user's real copy is ignored by Git.

## Layout

```
workspace/                    (gitignored, created on first run)
  videos.json                 clip list: path, length, about, keep
  music.json                  music list (same idea)
  prefs.json                  AI provider, skill and Python paths, last opened project
                              (display language and panel state stay in the browser)
  media/                      only if the user chose "copy"
  projects/<name>/
    project.json              timeline + wizard settings
    chat.json                 chat history (optional)
  .cache/<name>/              transcript, scene table, proxies; safe to delete

examples/                     (tracked)
  videos.example.json
  sample-timeline.json
```

On first run, if `workspace/` is missing, copy `examples/` into it. Migrate any project still in browser localStorage into `workspace/projects/default/`.

## What is kept, cached, temporary

| Tier | What | Where | If lost |
|---|---|---|---|
| Keep | clip list and `about`, projects, prefs | `workspace/` | work is lost; user backs up the folder |
| Cache | transcripts, scene tables, proxy videos, ffprobe results | `workspace/.cache/` | regenerated, only slow |
| Temporary | blob URLs, playback position, selection, upload progress, running-job state | memory only | nothing |
| Ships with code | examples, style presets, field docs, rules | repo | re-download |

Test: after cloning onto a new computer, is it still needed? Yes -> keep. No, but slow to rebuild -> cache. Otherwise temporary.

## `videos.json` fields, grouped by who reads them

| Reader | Fields |
|---|---|
| User (can edit) | `about`, `keep`, `tags` |
| AI agent | `id`, `about`, `durationSec`, `keep` |
| Processing | `path`, `mode` (`link` or `copy`), `sizeMB`, `width`, `height`, `fps`, `hasAudio`, `mtime`, `analyzed: { transcript, visual }` |

Also add a top-level `schemaVersion`. Projects refer to clips by `id`, not by path, so `about` is stored once.

Paths: relative to `workspace/` when the file is inside it, absolute when it is linked from elsewhere.

## Importing a video: link or copy

The user picks one when importing. Default is link.

- **Link (default):** 直接使用素材文件，当素材被移动或删除后需重新连接
- **Copy:** 创建素材副本并保存到工作区，需要更多磁盘空间。

A missing linked clip shows as missing in the clip list, with a **Relink** action.

## Resume after closing the app

On startup:

1. Read `workspace/prefs.json` to find the last opened project.
2. Load its `project.json` and rebuild the timeline.
3. Check each clip: file exists, size and `mtime` unchanged. Flag missing or changed ones, never fail silently.
4. If the last job says "running" but no process is running, mark it "interrupted" and offer **Continue**. Continue skips steps whose output files already exist.

Writing: the server writes the files (the page only sends requests). Write to a temp file, then rename, so a crash never leaves half a file. Autosave is debounced.

## Several projects

- One folder per project under `workspace/projects/`.
- All projects share `videos.json`.
- Actions: new, switch, duplicate, export as zip (for backup or moving computers).
- Users who want version history can run `git init` inside `workspace/` themselves. The tool does not require it.

## Work plan: 5 branches

Each branch is one direction: one PR, several small commits, merged without squashing.

| # | Branch | Contents | Needs |
|---|---|---|---|
| 1 | `feat/workspace-storage` | `workspace/` and `examples/`; `.gitignore` adds `workspace/` and stops tracking `data/videos.json`; server read/write endpoints; migrate localStorage into the workspace; update paths in `CLAUDE.md`, `AGENTS.md`, README | none (do first) |
| 2 | `feat/import-register` | upload runs ffprobe and registers the clip in `workspace/videos.json`; link/copy choice (default link); Relink for missing clips | 1 |
| 3 | `feat/ai-reads-clips` | wizard and chat read `videos.json` (`id`, `about`, duration); chat summary carries `id`; rule "read the clip list first" | 1 (real data comes from 2) |
| 4 | `feat/resume-projects` | restore last project on startup; check media; "interrupted" job with Continue; new, switch, duplicate project | 1 |
| 5 | `feat/clip-library` | clip list panel with editable `about` and `keep`; AI fills `about` from transcript and frames | 3 (data from 2) |

Order: 1 -> 2 -> 3 -> 5. Branch 4 can go anywhere after 1.
