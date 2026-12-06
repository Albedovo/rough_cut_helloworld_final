# Storage design: where user data lives

Status: all five branches are implemented: `workspace/`, `prefs.json`, one folder per project under `projects/<id>/`, automatic clip registration, link or copy import, reconnecting lost clips, cleanup after the final video, reopening the last project, and Continue after an interruption. The rough cut and chat read the clip list (branch 3). The Clips panel edits `about`, `keep` and `tags`, and the AI can write the about (branch 5).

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
  media/                      clips copied in by drag and drop (reference videos in media/_templates/)
  projects/<name>/
    project.json              title, timeline, wizard settings, last job status
    chat.json                 chat history (optional)
  projects/<name>/work/       transcript, scene sheets, proxies, layers; out/ holds the finished video
  .cache/clips/               frames and speech the AI used to write an about (safe to delete)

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

A web page cannot see where a dragged file lives, so the two ways are two different controls:

- **Drag and drop / click the drop area = copy.** The wizard says so under the drop area and tags each clip "已复制到工作区": 创建素材副本并保存到工作区，需要更多磁盘空间。
- **"Use existing files…" = link (the default for linking).** Opens the macOS file dialog and records the original path: 直接使用素材文件，当素材被移动或删除后需重新连接

Linked clips are never copied, moved or deleted by the tool.

A clip whose file is gone shows a notice bar with a **Reconnect** action (file dialog for the new location; the timeline and setup are updated to the new path). Clips removed by cleanup are marked `cleaned` and are not reported as lost.

## After the final video

After "render" the board lists what it can delete and asks first: copied clips (`workspace/media/`), the reference video, and the working files in `projects/<name>/work/` except `out/`. The finished video and linked originals are never deleted. It is not offered after a JianYing draft, because the draft still points at the clips. After cleanup the timeline cannot preview those clips until they are imported again.

## Resume after closing the app

On startup:

1. Read `workspace/prefs.json` to find the last opened project.
2. Load its `project.json` and rebuild the timeline.
3. Check each clip: file exists, size and `mtime` unchanged. Flag missing or changed ones, never fail silently.
4. If the last job says "running" but no process is running, mark it "interrupted" and offer **Continue**. Continue skips steps whose output files already exist.

Writing: the server writes the files (the page only sends requests). Write to a temp file, then rename, so a crash never leaves half a file. Autosave is debounced.

Implemented in branch 4: the open project is `prefs.json` → `project`. The job status is saved in `project.json`; a job still marked running when the page opens is shown as interrupted, with **从中断处继续 / Continue**. Continue (also after an error) skips transcription, footage analysis, the reference video and the AI plan when `transcript.json`, `scenes.json`, `template/scenes.json` or `cutlist.json` is already in the work folder; preview copies were already skipped. Clips that are missing are flagged by the notice bar from branch 2.

## What the AI reads (branch 3)

- The rough-cut prompt lists each clip from `videos.json` as `id | path | length | size | sound | about`.
- Chat has `get_clips` (the clip list, with `used` for clips on the timeline) and `add_clip` (put part of a clip on the picture track by id). `get_timeline` pieces carry `clip`, the clip's id.
- The chat rules say to read the clip list instead of asking for paths.
- `prefs.json` → `models.<provider>` is the model passed to Claude Code (`--model`), Codex (`-m`) or GPT; empty keeps the tool's default.

## Clip library (branch 5)

- **素材库 / Clips** in the top bar lists every clip in `videos.json`: name, length, size, sound, copied or linked, on the timeline, missing or cleaned up. Search covers name, about and tags; "Hide unused" hides clips with `keep: false`.
- `about`, `tags` and **Use** (`keep`) save on change through `clips/update`, which only touches those three fields.
- **AI writes** (one clip) and **AI: fill empty abouts** (every clip that can be found and has no about, one after the other, with Stop): FFmpeg takes 4 frames spread through the clip and the first 120 s of sound; the jianying-cut `transcribe.py` turns the sound into text when the Python environment is set up (otherwise frames only). Both go to `sample.json` with the frames as images; the answer is one line of about plus 2–5 tags, in the board's language. Tags are added to the ones already there.
- Frames and speech are cached in `workspace/.cache/clips/<id>-<hash of mtime and size>/`, so a changed file is looked at again. Deleting `.cache/` is safe.
- `keep: false` is passed to the AI: the rough-cut prompt marks those clips 不要用, and the chat rules say not to use them unless asked. Tags go into the rough-cut prompt and `get_clips`.

## Several projects

- One folder per project under `workspace/projects/`. The folder name is the id, made from the date (`2026-12-05_1830`, then `-2`, `-3`); the title is in `project.json`. The first project is `default`.
- All projects share `videos.json`.
- Every rough cut from the wizard is a new project; the one that was open stays as it was.
- The **项目 / Projects** menu lists projects newest first (updated time, clip count, interrupted or stopped) and has New project and Duplicate this project. A duplicate copies the timeline and settings, not the work folder or the job.
- Cleanup after the final video only offers copied clips and the reference video that no other project uses.
- **Delete** next to each project in the menu deletes it for good, after a dialog that lists what goes: the project folder (timeline, chat, work files and the finished video in `work/out/`), the copied clips and reference video no other project uses (their entries leave `videos.json` and their `.cache/clips/` folders go too). Linked originals are never touched. Deleting the open project opens the newest one left, or an empty one.
- Not yet: export as zip (for backup or moving computers), rename by folder.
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
