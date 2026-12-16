(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const HEAD = 72;

// ---------- language ----------
const L10N = {
  en: {
    gTech: 'Technical notes (for Claude)',
    gFolderPre: 'my-project/\n  media/      your video files\n  music/      your music\n  layers/     the 3 parts, made one by one\n  out/        the finished video',
    appName: 'Layered Cut Board', projName: 'Project name', bind: 'Choose video or photo files', import: 'Open project file', export: 'Save project file', guideBtn: 'How to use',
    pipeline: 'Steps to make the video', copy: 'Copy', previewAria: 'Preview', timeline: 'Timeline',
    cmdNote: 'These are instructions for FFmpeg, a free video tool. The easiest way: ask Claude to run them for you. To do it yourself, open the Terminal app, go to the folder with your videos, paste, and press Return.',
    fromSample: 'Start from the example', blank: 'Blank timeline', back1: '−1 frame', fwd1: '+1 frame', zoom: 'Zoom', fit: 'Fit',
    history: 'Change history', historyEmpty: 'No changes yet. Drags, text edits and Claude’s edits all show up here.',
    addVideo: '+ Picture', addText: '+ Text', addAudio: '+ Sound', split: 'Cut at the red line', magnet: 'Main track snaps', magnetTip: 'On: picture pieces sit end to end from 0:00, no gaps. Dragging a piece changes the order.', del: 'Delete', undo: 'Undo',
    keys: 'Pinch / ⌘+wheel zoom ·Space play · S cut · Delete remove · ⌘Z undo', pickJson: 'Choose a .json file', download: 'Download', close: 'Close',
    L_video: 'Picture', L_text: 'Text', L_audio: 'Sound', L_final: 'Final', L_all: 'Project',
    N_video: 'Picture', N_text: 'Text', N_audio: 'Sound', N_final: 'Final video',
    st_skip: 'empty', st_never: 'not made yet', st_ok: 'up to date', st_dirty: 'needs update',
    clips: '{0} pieces', finalMeta: 'puts picture, text and sound together',
    showCmd: 'Show instructions', hideCmd: 'Hide instructions', exportPng: 'Save text as pictures', markDone: 'Mark as done',
    copyDirty: 'Copy instructions for changed parts', dlSh: 'Download instructions file', flowHint: 'Your video is made of 3 parts. When you change one, only that part needs to be made again.',
    cmdTitle: 'How to make: {0}',
    c_video: '# Picture layer → layers/video.mp4', c_audio: '# Sound layer → layers/audio.wav', c_final: '# Final → out/final.mp4',
    c_noVideo: '# The picture layer has no clips', c_noText: '# The text layer is empty', c_noAudio: '# The sound layer has no clips',
    c_text: '# The text layer needs no FFmpeg. Click “Save text as pictures” on the Text card and unzip\n# text-layer.zip into your project folder. You get these transparent PNGs (same as the preview).\n# Final overlays them at their times.',
    c_head: '# Run in your project folder. Only the layers that changed.', c_textTodo: '# Text layer changed: click “Save text as pictures” on the page and unzip it into the project folder.',
    s_local: 'Local mode · this browser only', s_ws: 'Saved in workspace/ on this computer', s_reading: 'Reading the shared timeline…', s_synced: 'Synced · everyone sees the same timeline', s_saving: 'Saving…',
    s_failed: 'Not saved: {0} (your edits are still on this page)', s_none: 'Connected · no timeline yet', s_slow: 'Shared data did not answer; using local mode', s_readFail: 'Could not read shared data ({0}); using local mode',
    e_loading: 'Reading the timeline…', e_loadingP: 'The shared timeline will show up here.', e_noneT: 'No timeline yet', e_noneP: 'Drop videos onto this page, or click “New project”. You can also start from the example.',
    k_video: 'Video piece', k_text: 'Text', k_audio: 'Sound piece', k_project: 'Project settings',
    f_label: 'Name', f_file: 'File', f_in: 'Use from second', f_out: 'Use until second', f_start: 'Shows up at second', f_gain: 'Volume (1 = normal)',
    f_text: 'Text', f_dur: 'Duration (s)', f_pos: 'Position', f_size: 'Text size', f_title: 'Project name', f_fps: 'Frames per second', f_width: 'Width (px)', f_height: 'Height (px)',
    p_top: 'Top', p_center: 'Center', p_bottom: 'Bottom', backToProject: 'Project settings',
    i_info: '{0} s long · ends at {1}', i_bound: 'file found', i_unbound: 'file not chosen yet', bound: 'found', unbound: 'not chosen',
    i_bindHint: 'Click “Choose video files” and pick these files from your computer to see the real video here. Nothing is uploaded.',
    you: 'You', someone: 'Collaborator', missingMedia: ' (file not chosen yet)', noPicture: 'No picture here', placeholder: 'File not chosen yet, showing stripes instead', srcAt: 'source',
    play: 'Play', pause: 'Pause',
    newText: 'New text', newClip: 'New clip', newSound: 'New sound',
    l_add: 'Added {0} {1}', l_del: 'Deleted {0}', l_split: 'Split {0} at {1}', l_undo: 'Undid the last step', l_move: 'Moved {0} to {1}', l_trim: 'Trimmed {0} to {1} s',
    l_edit: 'Changed {1} of {0}', l_rename: 'Renamed the project to “{0}”', l_mark: 'Marked {0} as done', l_png: 'Saved the text as pictures ({0})', l_sample: 'Started from the example timeline', l_blank: 'Made a blank timeline', l_import: 'Imported timeline JSON',
    project: 'project', untitled: 'Untitled project', clip: 'clip',
    t_copied: 'Copied', t_selectFirst: 'Select a clip first', t_putInside: 'Move the red line inside this piece first, then cut', t_noUndo: 'Nothing to undo',
    t_noMedia: 'No audio or video files in that selection', t_bound: 'Bound {0} files, {1} match the timeline (they stay in your browser)', t_imported: 'Imported',
    t_noText: 'The text layer is empty', t_png: 'Exported {0} PNG. Unzip it into your project folder.', t_notExported: 'Not exported: {0}', t_cancelled: 'cancelled',
    t_noDl: 'Not downloaded: {0}', t_renderSave: 'Render mark not saved: {0}', t_claude: 'Claude just edited the timeline', t_sampleFail: 'Could not load the example; started a blank timeline',
    m_import: 'Import JSON', m_export: 'Export JSON (copy it to Claude or save it as a file)', m_copy: 'Copy this', m_importBtn: 'Import', m_copyBtn: 'Copy',
    m_bad: 'That is not valid JSON: {0}', m_noArrays: 'No video, text or audio arrays found.', m_noClip: 'The browser would not copy directly. The text is selected; press ⌘C / Ctrl+C.',
    gTitle: 'How to use it', gSub: 'No coding needed. Six steps.',
    s1t: 'New project', s1p: 'Click <b>New project</b>, pick your raw videos and the kind of video you want (or describe it / give a reference video under Other).',
    s2t: 'Claude makes a rough cut', s2p: 'A few minutes later the timeline appears. Click any piece to see <b>why</b> Claude chose it.',
    s3t: 'Watch and edit', s3p: 'Press Space to play. Drag a colored block to move it. Drag its left or right edge to make it shorter or longer. Click a block to type exact numbers on the right. <b>S</b> cuts at the red line, <b>⌘Z</b> undoes.',
    s4t: 'Talk to Claude', s4p: 'Open the <b>Claude</b> tab on the left edge (or the Claude button at the top) and say what to change, e.g. “faster pace”. For one piece, select it and press <b>Ask Claude</b>. Claude edits this timeline.',
    s5t: 'Output', s5p: '<b>To JianYing draft</b> sends the timeline to JianYing for fine editing. <b>Render video</b> makes an mp4 directly.',
    s6t: 'Two ways to work', s6p: 'Installed as a desktop app, the board runs everything itself. In the Claude app side panel, Claude Code does the local work. See <b>Settings</b>.',
    gFolder: 'What your folder looks like', gFolderP: 'Keep everything in one folder. The finished video shows up in <code>out</code>.',
    gClaude: 'Let Claude do it for you', gClaudeP: 'You don’t need to learn any commands. Send Claude this page’s link and say what you want in your own words, for example:',
    gPrompt: 'Make piece 2 one second shorter,\nthen make the final video again.',
    gClaudeP2: 'When Claude is done, this page updates on its own, and “Change history” on the right shows what it changed.',
    w_folderPh: '/Users/…/Movies/footage', ask_piece: 'Piece {0}, {1}, at {2} in the video. I want to: ', ask_text: 'text “{0}”', ask_media: '{0} “{1}” (source {2} {3}–{4}s)', board_prefix: 'Editing board {0}: ', ask_job: 'Use jianying-cut to handle the editing board request: ', osa_files: 'Choose raw videos', osa_folder: 'Choose a footage folder', osa_tpl: 'Choose a reference video',
    newProj: 'New project', projects: 'Projects', dupProj: 'Duplicate this project', copySuffix: 'copy', pj_clips: '{0} clips', pj_now: 'open now', pj_int: 'interrupted', pj_err: 'stopped', pj_none: 'No other projects yet', pj_del: 'Delete', pj_delAria: 'Delete project {0}', del_title: 'Delete “{0}” for good?', del_folder: 'Project folder: timeline, chat, working files ({0})', del_folderVideo: 'Project folder: timeline, chat, working files and the finished video ({0})', del_clips: 'Copied clips only this project uses: {0} ({1})', del_ref: 'Reference video ({0})', del_keep: 'Clips you chose with “Use existing files” stay where they are. Copied clips another project still uses are kept.', del_warn: 'This cannot be undone.', del_yes: 'Delete project', del_done: 'Deleted, freed {0}', del_fail: 'Could not delete ({0})', more: 'More', retry: 'Try again', advanced: 'Advanced: layers and commands',
    w_dropT: 'Or drop videos and photos here', w_dropS: 'Dropped files are copied into the workspace folder (workspace/media), which needs more disk space. Choosing files above does not copy anything.', dropHint: 'Drop the videos to start a new project (they are copied into the workspace)',
    clean_title: 'Video saved. Delete the drafts in the workspace?', clean_clips: 'Copied clips: {0} ({1})', clean_ref: 'Reference video ({0})', clean_work: 'Working files: transcript, preview sheets, layers ({0})', clean_keep: 'The finished video is kept: {0}. Clips you chose with “Use existing files” are never touched.', clean_warn: 'After deleting, the timeline cannot preview these clips or make the video again until you import them again. A JianYing draft also needs the clips, so only delete after you are done.', clean_no: 'Keep', clean_yes: 'Delete drafts', clean_done: 'Deleted {0}', clean_fail: 'Could not delete ({0})',
    lib_btn: 'Clips', lib_title: 'Clip library', lib_hint: 'Every clip you have added, shared by all projects. The AI reads the one-line “about” to know what a clip shows, so a good about means a better rough cut. Unticked clips are not used by the AI.', lib_find: 'Search name, about, tags', lib_hideOff: 'Hide unused', lib_link: 'Add videos and photos…', lib_aiAll: 'AI: fill empty abouts', lib_aiOne: 'AI writes', lib_keep: 'Use', lib_aboutPh: 'What is in this clip? e.g. close-up of pouring the milk tea, talking to camera', lib_tagsPh: 'Tags, separated by commas', lib_copy: 'copied', lib_photo: 'photo', lib_linkMode: 'linked', lib_used: 'on timeline', lib_lost: 'missing', lib_cleaned: 'cleaned up', lib_sound: 'sound', lib_mute: 'no sound', lib_none: 'No clips yet. Drop videos on the board or use “Add existing files…”.', lib_noMatch: 'No clip matches.', lib_sum: '{0} clips · {1} with an about · {2} in use', lib_saved: 'Saved', lib_saveFail: 'Could not save ({0})', lib_noServer: 'Open the board through the local server (node server/server.js) to see the clip list.',
    e_oldServer: 'The running server is older than this page. Stop it (Ctrl+C) and start it again: node server/server.js', lib_aiStop: 'Stop', lib_aiNone: 'Every clip that can be found already has an about.', lib_aiNeedApp: 'AI needs the local server and FFmpeg to look at the clips.', lib_aiStep: 'AI is writing {0}/{1}: {2}', lib_aiFrames: 'taking frames', lib_aiSpeech: 'listening to the speech', lib_aiThink: 'writing', lib_aiDone: 'AI wrote {0} about(s).', lib_aiStopped: 'Stopped after {0} about(s).', lib_aiFail: 'Could not write about for {0}: {1}',
    miss_msg: '{0} clip(s) cannot be found', miss_btn: 'Reconnect…', miss_title: 'Reconnect clips', miss_hint: 'The original files were moved or deleted. Choose where each one is now.', miss_fail: 'Could not reconnect ({0})',
    w_linkBtn: 'Choose videos and photos…', w_linkNote: 'Uses the files where they are, nothing is copied. If they are moved or deleted, you will need to reconnect them.', mode_copy: 'copied to workspace', mode_link: 'original file', w_errPick: 'Could not open the file dialog ({0})',
    up_ing: 'importing {0}%', up_ok: 'ready', up_fail: 'could not import', w_ai: 'Cut by {0} · change it in Settings', w_noServer: 'Open the board with node server/server.js to use AI and import videos.',
    st_import: 'Import videos', p_rough_cut: '{0} is making the rough cut', p_render: 'Rendering the video', p_jianying: 'Writing the JianYing draft', p_done_rough_cut: 'Rough cut ready', p_done_render: 'Video ready', p_done_jianying: 'JianYing draft ready', p_err: 'Stopped', p_int: 'Interrupted', p_continue: 'Continue', p_skip: 'already done, skipped ({0})', m_interrupted: 'The page was closed or the computer slept while this was running.', t_opened: 'Opened “{0}”', t_projFail: 'Could not create the project ({0})', p_planHint: 'reading the footage and choosing clips, usually 30 s to 2 min',
    busy: 'Cutting…', l_newProj: 'New project “{0}”', why_raw: 'raw clip, before the AI cut',
    c_hello: 'The rough cut is ready: {0} s, {1} pieces. Click a piece on the timeline to see why I chose it. Tell me what to change, for example “faster pace” or “a stronger opening”.',
    ai_noneT: 'AI is not connected yet', ai_noneP: 'The board uses the AI you pick in Settings ({0}). Sign in once in Terminal, then reload this page:', ai_open: 'Open Settings', ai_reload: 'Reload',
     settings: 'Settings', copyAsk: 'Copy message for Claude', log: 'Log', cancel: 'Cancel', done: 'Done',
    w_title: 'New project', w_s1: '1 · Raw videos and photos', w_pickFiles: 'Choose videos…', w_pickFolder: 'Choose a folder…', w_folder: 'Folder these files are in (needed when Claude Code does the work)', w_folderHint: 'In Finder select the folder and press ⌥⌘C to copy its path, then paste here.', w_folderApp: 'Or paste the footage folder path (uses every video in it)', w_errNoFolder: 'Could not open that folder. Check the path.',
    w_s2: '2 · How to tell it', w_s4: '4 · Feel and sound', w_more: 'More options', w_desc: 'Anything else (overrides the options above)', w_descPh: 'e.g. show the cat more, big captions, no talking in the first 5 s', w_tpl: 'Reference video (optional)', w_pickTpl: 'Choose reference video…', w_tplHint: 'Claude copies its pace: shot length and rhythm.',
    w_s3: '3 · Post to and format', w_aspect: 'Frame', asp_v: 'Vertical 9:16', asp_h: 'Horizontal 16:9', asp_auto: 'Same as footage', w_target: 'Length', w_go: 'Start rough cut', w_prev: 'What the AI will be told', w_prevNone: 'Pick a structure above first.',
    w_errMedia: 'Choose at least one video first', w_errStyle: 'Pick how to tell it', w_errFolder: 'Paste the folder path so Claude Code can find the files',
    w_runApp: 'Runs here on this Mac', w_runClaude: 'Claude Code will do the work', w_replace: 'starts a new project; the current one stays under Projects',
    j_rough_cut: 'Rough cut', j_jianying: 'To JianYing draft', j_render: 'Render video', js_pending: 'waiting for Claude Code', js_running: 'working', js_done: 'done', js_error: 'failed',
    j_waitClaude: 'Copy the message and send it to Claude Code in the Claude app.', t_busy: 'Something is still running', l_job: 'Started: {0}', l_rough: 'Claude made a rough cut',
    out_jy: 'To JianYing draft', out_render: 'Render video',
    e_noMedia: 'No videos in this project yet', e_noPy: 'Python environment not found. Open Settings → Check setup.', e_noSkill: 'jianying-cut not found. Open Settings → Check setup.', e_noSample: 'Claude is not available on this page', e_badPlan: 'Claude did not return a usable plan', e_noDoc: 'No timeline yet',
    m_draftDone: 'Draft “{0}” is in JianYing. Open JianYing to see it.', m_missing: '{0} files had no path and were left out', m_renderDone: 'Saved to out/final.mp4', m_roughDone: '{0} s · {1} pieces',
    st_transcribe: 'Transcribing speech', st_translate: 'Translating subtitles', sp_on: 'Has speech', sp_off: 'No speech · skip', sp_tip: 'Click to change: clips with no talking are not transcribed', st_visual: 'Looking at the footage', st_tpl: 'Studying the reference video', st_bgm: 'Reading the music library', st_proxy: 'Making preview copies', st_plan: 'AI chooses the clips', st_layout: 'Laying out the timeline', st_draft: 'Writing the JianYing draft', st_textpng: 'Drawing captions', st_vlayer: 'Picture layer', st_alayer: 'Sound layer', st_final: 'Putting it together',
    c_title: 'AI', c_hint: 'Edits this timeline', c_ph: 'What should change? e.g. faster pace, a stronger opening line', c_send: 'Send', c_stop: 'Stop', c_empty: 'Type something first', c_think: 'Thinking…',
    c_err: 'Could not reach Claude ({0}). Try again in a moment.', e_aiSetup: 'The AI is not ready yet. Do this once: {0}', c_noTools: 'Claude can only advise here, not edit.',
    sug1: 'Make the pace faster', sug2: 'Open with a stronger line', sug3: 'Check captions for typos', sug4: 'Make the JianYing draft',
    c_splitT: 'Talk to Claude in the chat on the left', c_splitP: 'The board has no chat box. Say what to change in the Claude chat beside it; Claude edits this timeline and the board updates by itself.', c_split1: 'Tap an example below to copy it, paste it in the chat, add your details.', c_split2: 'For one piece: select it on the timeline, then “Ask Claude” on the right to copy its details.', c_split3: 'For drafts and renders, a task bar appears at the top; send its copied message the same way.', c_splitTip: 'The copied text includes this board’s link, so a new chat knows which board you mean.', askAbout: 'Ask Claude', drawerClose: 'Hide', c_noSample: 'Built-in Claude is not available in this view; use the Claude app side by side.',
    s_title: 'Settings', s_where: 'Where this board is running', env_app: 'Desktop app: it can run the tools on this Mac directly.', env_panel: 'Claude app panel or browser: it cannot run local tools; Claude Code does that part.', env_none: 'Opened outside Claude: local mode only.',
    s_install: 'Install as desktop app', s_installHint: 'Then open it from the Dock; it asks once for full access.',
    s_layout: 'Where Claude sits', lay_in: 'Built into the board', layd_in: 'Recommended. Chat with Claude in the drawer on the left; it edits the timeline directly.', lay_split: 'Side by side in the Claude app', layd_split: 'Claude Code chat on the left, this board on the right. Claude does the local work.', lay_board: 'Board', lay_chat: 'Claude chat',
    s_ai: 'AI model for the rough cut and chat', s_model: 'Model', s_modelDef: 'default', s_modelHint_claude: 'Empty = Claude Code’s own default. opus is the strongest and slowest, sonnet is faster, haiku the fastest. A model that needs extra usage credits on your plan stops with a message.', s_modelHint_codex: 'Empty = Codex’s own default (or CODEX_MODEL in .env). Any model name Codex accepts.', s_modelHint_gpt: 'Empty = OPENAI_MODEL in .env, or gpt-5. Any OpenAI model name.', ai_codex: 'Codex', ai_claude: 'Claude Code', ai_gpt: 'GPT', s_aiHint: 'Codex and Claude Code use the command-line tool you are signed in to on this Mac (your own subscription). GPT uses OPENAI_API_KEY from the .env file (see README).',
    s_runner: 'Who runs drafts and renders', run_auto: 'Automatic', run_app: 'This app', run_claude: 'Claude Code', s_runnerHint: 'Automatic = this app when installed, otherwise Claude Code.',
    s_paths: 'Paths', s_skill: 'jianying-cut folder', s_py: 'Python', s_check: 'Check setup', s_checkNeedApp: 'Only works in the desktop app', s_fix: 'Fix: ask Claude Code to run setup.sh in the jianying-cut folder',
    ck_py: 'Python environment', ck_skill: 'jianying-cut scripts', ck_ff: 'FFmpeg', ck_jy: 'JianYing (only needed for “To JianYing draft”)', ck_jyNone: 'not installed, that is fine', e_noJianying: 'JianYing was not found. To make a JianYing draft, install JianYing Pro and open it once. Without it, use “Render video” to get the finished video.', ck_found: 'Found jianying-cut at {0}',
  },
  zh: {
    gTech: '技术说明（给 Claude 看的）',
    gFolderPre: '我的项目/\n  media/      你的视频文件\n  music/      你的音乐\n  layers/     三个部分，分别生成\n  out/        做好的成片',
    appName: '分层剪辑台', projName: '项目名称', bind: '选择视频或照片文件', import: '打开项目文件', export: '保存项目文件', guideBtn: '使用说明',
    pipeline: '生成步骤', copy: '复制', previewAria: '预览画面', timeline: '时间线',
    cmdNote: '这是给 FFmpeg（一个免费的视频工具）的指令。最简单的办法：让 Claude 帮你运行。自己来的话：打开 Mac 上的“终端”App，进入放视频的文件夹，粘贴，按回车。',
    fromSample: '从示例开始', blank: '空白时间线', back1: '−1 帧', fwd1: '+1 帧', zoom: '缩放', fit: '适应',
    history: '修改记录', historyEmpty: '还没有修改。拖动片段、改字幕或让 Claude 改时间线，都会记在这里。',
    addVideo: '+ 画面', addText: '+ 文字', addAudio: '+ 声音', split: '在红线处剪开', magnet: '主轨吸附', magnetTip: '开：画面片段从 0:00 起首尾相接，不留空；拖动片段会调整顺序。', del: '删除', undo: '撤回',
    keys: '双指捏合 / ⌘+滚轮 缩放 ·空格 播放 · S 剪开 · Delete 删除 · ⌘Z 撤回', pickJson: '选择 .json 文件', download: '下载', close: '关闭',
    L_video: '画面', L_text: '文字', L_audio: '声音', L_final: '成片', L_all: '项目',
    N_video: '画面', N_text: '文字', N_audio: '声音', N_final: '合成成片',
    st_skip: '空的', st_never: '还没生成', st_ok: '已是最新', st_dirty: '需要更新',
    clips: '{0} 段', finalMeta: '把画面、文字、声音合在一起',
    showCmd: '看生成指令', hideCmd: '收起指令', exportPng: '把文字存成图片', markDone: '标记完成',
    copyDirty: '复制生成指令（只含改过的部分）', dlSh: '下载指令文件', flowHint: '视频分成三部分。改了哪部分，只需要重新生成那一部分。',
    cmdTitle: '怎么生成：{0}',
    c_video: '# 画面层 → layers/video.mp4', c_audio: '# 声音层 → layers/audio.wav', c_final: '# 合成 → out/final.mp4',
    c_noVideo: '# 画面层没有片段', c_noText: '# 文字层没有内容', c_noAudio: '# 声音层没有片段',
    c_text: '# 文字层不需要 FFmpeg：点“文字”卡片上的“把文字存成图片”，\n# 把 text-layer.zip 解压到项目文件夹，会得到下面这些透明 PNG（和预览里一样）。\n# 合成时按时间把它们叠到画面上。',
    c_head: '# 在项目文件夹里运行。只包含需要重渲的层。', c_textTodo: '# 文字层有改动：先在页面上点“把文字存成图片”，解压到项目文件夹。',
    s_local: '本地模式 · 只在这个浏览器', s_ws: '已保存到工作区（这台电脑）', s_reading: '读取共享时间线…', s_synced: '已同步 · 打开页面的人看到同一份', s_saving: '保存中…',
    s_failed: '没存上：{0}（改动还在这页上）', s_none: '已连接 · 还没有时间线', s_slow: '共享数据没有响应，先用本地模式', s_readFail: '读不到共享数据（{0}），先用本地模式',
    e_loading: '正在读取时间线…', e_loadingP: '共享的时间线会在这里出现。', e_noneT: '还没有时间线', e_noneP: '把视频拖到这个页面上，或者点“新建项目”。也可以先从示例开始看看。',
    k_video: '画面片段', k_text: '文字', k_audio: '声音片段', k_project: '项目设置',
    f_label: '名称', f_file: '文件', f_in: '从素材第几秒开始用', f_out: '用到素材第几秒', f_start: '在成片第几秒出现', f_gain: '音量（1 = 原声大小）',
    f_text: '文字', f_dur: '时长（秒）', f_pos: '位置', f_size: '文字大小', f_title: '项目名称', f_fps: '每秒帧数', f_width: '宽（px）', f_height: '高（px）',
    p_top: '上方', p_center: '居中', p_bottom: '下方', backToProject: '项目设置',
    i_info: '时长 {0} 秒 · 结束于 {1}', i_bound: '已找到文件', i_unbound: '还没选文件', bound: '已找到', unbound: '未选',
    i_bindHint: '点“选择视频文件”，从电脑里选这些文件，这里就能看到真实画面。文件不会上传。',
    you: '你', someone: '协作者', missingMedia: '（还没选文件）', noPicture: '此处没有画面', placeholder: '还没选文件，先显示斜条纹', srcAt: '素材',
    play: '播放', pause: '暂停',
    newText: '新文字', newClip: '新片段', newSound: '新声音',
    l_add: '新增{0}「{1}」', l_del: '删除「{0}」', l_split: '在 {1} 切开「{0}」', l_undo: '撤销上一步', l_move: '移动「{0}」到 {1}', l_trim: '修剪「{0}」，时长 {1} 秒',
    l_edit: '修改「{0}」的{1}', l_rename: '项目改名为「{0}」', l_mark: '标记「{0}」完成', l_png: '把文字存成图片（{0} 张）', l_sample: '从示例创建时间线', l_blank: '新建空白时间线', l_import: '导入时间线 JSON',
    project: '项目', untitled: '未命名项目', clip: '片段',
    t_copied: '已复制', t_selectFirst: '先选中一个片段', t_putInside: '先把红线移到这个片段中间，再剪开', t_noUndo: '没有可以撤销的',
    t_noMedia: '没有可用的音频或视频文件', t_bound: '已绑定 {0} 个文件，{1} 个对上了时间线（只在你的浏览器里）', t_imported: '已导入',
    t_noText: '文字层没有内容', t_png: '已导出 {0} 张 PNG，解压到项目文件夹即可', t_notExported: '没有导出：{0}', t_cancelled: '已取消',
    t_noDl: '没有下载：{0}', t_renderSave: '没存上渲染标记：{0}', t_claude: 'Claude 刚改了时间线', t_sampleFail: '示例没读到，先用空白时间线',
    m_import: '导入 JSON', m_export: '导出 JSON（复制给 Claude 或存成文件）', m_copy: '复制下面的内容', m_importBtn: '导入', m_copyBtn: '复制',
    m_bad: '这不是有效的 JSON：{0}', m_noArrays: '找不到 video、text 或 audio 数组。', m_noClip: '浏览器不让直接复制，内容已选中，用 ⌘C / Ctrl+C。',
    gTitle: '怎么用', gSub: '不需要会写代码，六步就够。',
    s1t: '新建项目', s1p: '点<b>新建项目</b>，选原始视频和想要的视频类型。都不合适就选“其他”，直接描述或者给一个参考视频。',
    s2t: 'Claude 粗剪', s2p: '几分钟后时间线出现。点任意一段，右边会写着 Claude <b>为什么</b>这样选。',
    s3t: '看和改', s3p: '按空格播放。用鼠标拖动彩色的块可以换位置，拖块的左右边可以剪短或拉长。点一下块，右边可以直接填数字。按 <b>S</b> 从红线处剪开，按 <b>⌘Z</b> 撤回。',
    s4t: '跟 Claude 说', s4p: '点页面左边缘的 <b>Claude</b> 标签（或顶部的 Claude 按钮）打开对话，说要改什么，比如“节奏快一点”“开头换句更抓人的”。只改某一段就先选中它，点<b>问 Claude</b>。Claude 改的就是这条时间线。',
    s5t: '输出', s5p: '<b>转剪映草稿</b>：把时间线交给剪映继续精修。<b>直接出片</b>：直接生成 mp4。',
    s6t: '两种工作方式', s6p: '装成桌面 App：剪辑台自己完成所有步骤。在 Claude App 里分屏：本机的活交给旁边的 Claude Code。在<b>设置</b>里切换。',
    gFolder: '文件夹长这样', gFolderP: '所有东西放在同一个文件夹里，做好的视频会出现在 <code>out</code> 里。',
    gClaude: '让 Claude 帮你做', gClaudeP: '不用学任何指令。把这个网页链接发给 Claude，用平常说话的方式告诉它要改什么，比如：',
    gPrompt: '把第 2 段剪短 1 秒，\n然后重新生成成片。',
    gClaudeP2: 'Claude 改完，这个页面会自己更新，右边的“修改记录”会写上它改了什么。',
    w_folderPh: '/Users/…/Movies/素材', ask_piece: '片段 {0}，{1}，在成片 {2}。我想：', ask_text: '文字「{0}」', ask_media: '{0}「{1}」（素材 {2} {3}–{4}s）', board_prefix: '剪辑台 {0} ：', ask_job: '用 jianying-cut 处理剪辑台的请求：', osa_files: '选择原始视频', osa_folder: '选择素材文件夹', osa_tpl: '选择参考视频',
    newProj: '新建项目', projects: '项目', dupProj: '复制当前项目', copySuffix: '副本', pj_clips: '{0} 段', pj_now: '当前', pj_int: '已中断', pj_err: '停下了', pj_none: '还没有其他项目', pj_del: '删除', pj_delAria: '删除项目 {0}', del_title: '彻底删除「{0}」？', del_folder: '项目文件夹：时间线、对话、工作文件（{0}）', del_folderVideo: '项目文件夹：时间线、对话、工作文件和做好的成片（{0}）', del_clips: '只有这个项目用到的已复制素材：{0} 个（{1}）', del_ref: '参考视频（{0}）', del_keep: '用“使用已有文件”选的素材留在原处，不会删。其他项目还在用的已复制素材也会保留。', del_warn: '删除后不能恢复。', del_yes: '删除项目', del_done: '已删除，释放了 {0}', del_fail: '删除失败（{0}）', more: '更多', retry: '重试', advanced: '高级：分层生成与指令',
    w_dropT: '或者把视频和照片拖到这里', w_dropS: '拖进来的文件会复制到工作区（workspace/media），占用更多磁盘空间。上面的“选择文件”不会复制。', dropHint: '松开就用这些视频新建项目（会复制到工作区）',
    clean_title: '成片已保存。要删除工作区里的草稿吗？', clean_clips: '复制的素材：{0} 个（{1}）', clean_ref: '参考视频（{0}）', clean_work: '中间文件：转写、预览小样、分层文件（{0}）', clean_keep: '成片会保留：{0}。用「选择已有文件」直接使用的原文件不会被动。', clean_warn: '删除后，时间线无法预览这些素材，也不能再次出片，需要重新导入。剪映草稿同样需要这些素材，所以请确认用完再删。', clean_no: '保留', clean_yes: '删除草稿', clean_done: '已删除 {0}', clean_fail: '删除失败（{0}）',
    lib_btn: '素材库', lib_title: '素材库', lib_hint: '你加过的所有素材，所有项目共用。AI 靠每条的一句话说明（about）知道素材拍了什么，说明写得好，粗剪就更准。取消“使用”的素材 AI 不会用。', lib_find: '搜索文件名、说明、标签', lib_hideOff: '隐藏不用的', lib_link: '添加视频和照片…', lib_aiAll: 'AI 填写空白说明', lib_aiOne: 'AI 写', lib_keep: '使用', lib_aboutPh: '这段素材拍了什么？例如：倒奶茶的特写、对着镜头讲话', lib_tagsPh: '标签，用逗号分开', lib_copy: '已复制', lib_photo: '照片', lib_linkMode: '链接', lib_used: '时间线在用', lib_lost: '找不到', lib_cleaned: '已清理', lib_sound: '有声', lib_mute: '无声', lib_none: '还没有素材。把视频拖到剪辑台上，或点“添加已有文件…”。', lib_noMatch: '没有符合的素材。', lib_sum: '{0} 个素材 · {1} 个写了说明 · {2} 个在用', lib_saved: '已保存', lib_saveFail: '保存失败（{0}）', lib_noServer: '通过本地服务器打开剪辑台（node server/server.js）才能看到素材库。',
    e_oldServer: '正在运行的服务器比页面旧。先停掉它（Ctrl+C），再重新运行：node server/server.js', lib_aiStop: '停止', lib_aiNone: '能找到的素材都已经写了说明。', lib_aiNeedApp: 'AI 要通过本地服务器和 FFmpeg 才能看素材。', lib_aiStep: 'AI 正在写 {0}/{1}：{2}', lib_aiFrames: '截取画面', lib_aiSpeech: '听里面说的话', lib_aiThink: '写说明', lib_aiDone: 'AI 写好了 {0} 条说明。', lib_aiStopped: '已停止，写好了 {0} 条。', lib_aiFail: '{0} 的说明没写成：{1}',
    miss_msg: '有 {0} 个素材找不到了', miss_btn: '重新连接…', miss_title: '重新连接素材', miss_hint: '这些素材的原文件被移动或删除了。请选择它们现在的位置。', miss_fail: '重新连接失败（{0}）',
    w_linkBtn: '选择视频和照片…', w_linkNote: '直接使用原文件，不复制。当文件被移动或删除后需重新连接。', mode_copy: '已复制到工作区', mode_link: '使用原文件', w_errPick: '打不开文件选择框（{0}）',
    up_ing: '导入中 {0}%', up_ok: '已就绪', up_fail: '导入失败', w_ai: '由 {0} 来剪 · 可以在设置里换', w_noServer: '要用 AI 和导入视频，请用 node server/server.js 打开剪辑台。',
    st_import: '导入视频', p_rough_cut: '{0} 正在粗剪', p_render: '正在出片', p_jianying: '正在写剪映草稿', p_done_rough_cut: '粗剪完成', p_done_render: '成片已生成', p_done_jianying: '剪映草稿已生成', p_err: '停下了', p_int: '被中断了', p_continue: '从中断处继续', p_skip: '已有结果，跳过（{0}）', m_interrupted: '运行途中页面被关闭，或电脑进入了睡眠。', t_opened: '已打开「{0}」', t_projFail: '无法新建项目（{0}）', p_planHint: '正在看素材、挑片段，通常 30 秒到 2 分钟',
    busy: '剪辑中…', l_newProj: '新建项目「{0}」', why_raw: '原始素材，AI 剪之前的样子',
    c_hello: '粗剪好了：{0} 秒，{1} 段。点时间线上的任意一段，能看到我为什么这样选。想怎么改直接告诉我，比如“节奏快一点”“换个更抓人的开头”。',
    ai_noneT: 'AI 还没连上', ai_noneP: '剪辑台用的是设置里选的 AI（{0}）。先在“终端”里登录一次，再刷新页面：', ai_open: '打开设置', ai_reload: '刷新',
     settings: '设置', copyAsk: '复制给 Claude 的话', log: '日志', cancel: '取消', done: '完成',
    w_title: '新建剪辑项目', w_s1: '① 原始视频和照片', w_pickFiles: '选择视频…', w_pickFolder: '选择文件夹…', w_folder: '这些视频所在的文件夹（交给 Claude Code 处理时需要）', w_folderHint: '在访达里选中文件夹，按 ⌥⌘C 复制路径，粘贴到这里。', w_folderApp: '或者直接粘贴素材文件夹路径（会用里面所有视频）', w_errNoFolder: '打不开这个文件夹，检查一下路径',
    w_s2: '② 怎么讲', w_s4: '④ 感觉和声音', w_more: '更多选项', w_desc: '其他补充（优先级最高，和上面的选项冲突时听你的）', w_descPh: '比如：多放猫的镜头、大字幕、前 5 秒不要说话', w_tpl: '参考视频模板（可选）', w_pickTpl: '选择参考视频…', w_tplHint: 'Claude 会模仿它的节奏：镜头长短和切换频率。',
    w_s3: '③ 发布到和画幅', w_aspect: '画幅', asp_v: '竖屏 9:16', asp_h: '横屏 16:9', asp_auto: '跟随素材', w_target: '时长', w_go: '开始粗剪', w_prev: 'AI 将收到的需求', w_prevNone: '先在上面选一个叙事结构。',
    w_errMedia: '先选至少一个视频', w_errStyle: '选一个叙事结构', w_errFolder: '粘贴素材所在的文件夹路径，Claude Code 才找得到文件',
    w_runApp: '在这台 Mac 上直接运行', w_runClaude: '交给 Claude Code 处理', w_replace: '会新建一个项目，当前项目保留在「项目」列表里',
    j_rough_cut: '粗剪', j_jianying: '转剪映草稿', j_render: '直接出片', js_pending: '等 Claude Code 处理', js_running: '进行中', js_done: '完成', js_error: '出错了',
    j_waitClaude: '点“复制给 Claude 的话”，发到 Claude App 里的 Claude Code 对话。', t_busy: '上一个任务还在进行', l_job: '开始：{0}', l_rough: 'Claude 完成粗剪',
    out_jy: '转剪映草稿', out_render: '直接出片',
    e_noMedia: '这个项目还没有视频', e_noPy: '找不到 Python 环境，打开设置 → 检测环境', e_noSkill: '找不到 jianying-cut，打开设置 → 检测环境', e_noSample: '这个页面里用不了 Claude', e_badPlan: 'Claude 没有给出能用的方案', e_noDoc: '还没有时间线',
    m_draftDone: '草稿「{0}」已在剪映里，打开剪映就能看到', m_missing: '{0} 个文件没有路径，没放进去', m_renderDone: '已保存到 out/final.mp4', m_roughDone: '{0} 秒 · {1} 段',
    st_transcribe: '转写语音', st_translate: '翻译字幕', sp_on: '有人声', sp_off: '无人声·不转写', sp_tip: '点一下切换：没人说话的素材不用转写', st_visual: '分析画面', st_tpl: '分析参考视频', st_bgm: '读取曲库', st_proxy: '生成预览小样', st_plan: 'AI 挑选片段', st_layout: '排时间线', st_draft: '写入剪映草稿', st_textpng: '绘制字幕', st_vlayer: '画面层', st_alayer: '声音层', st_final: '合成成片',
    c_title: 'AI', c_hint: '改的就是这条时间线', c_ph: '想改什么？比如：节奏快一点、开头换句更抓人的', c_send: '发送', c_stop: '停止', c_empty: '先输入要改的内容', c_think: '思考中…',
    c_err: '没连上 Claude（{0}），稍后再试。', e_aiSetup: 'AI 还不能用，先按这个做一次：{0}', c_noTools: '这里的 Claude 只能给建议，不能直接改。',
    sug1: '节奏再快一点', sug2: '开头换成更抓人的一句', sug3: '检查字幕错别字', sug4: '生成剪映草稿',
    c_splitT: '在左边的对话里跟 Claude 说', c_splitP: '剪辑台里没有对话框。想改什么，就在 Claude App 左边的对话里说，Claude 会直接改这条时间线，改完这里自动更新。', c_split1: '点下面的例句复制，粘贴到左边对话框，再补上你的要求。', c_split2: '只改某一段：先在时间线上点选它，再点右边的「问 Claude」，会复制这段的信息。', c_split3: '转剪映草稿、出片时，顶部会出现任务条，同样把复制的话发到左边。', c_splitTip: '复制的内容里带着剪辑台链接，新开的对话也知道你说的是哪个剪辑台。', askAbout: '问 Claude', drawerClose: '收起', c_noSample: '这里用不了内置 Claude，请在 Claude App 里分屏使用。',
    s_title: '设置', s_where: '剪辑台现在在哪里运行', env_app: '桌面 App：可以直接运行这台 Mac 上的工具。', env_panel: 'Claude App 面板或浏览器：不能运行本机工具，这部分交给 Claude Code。', env_none: '在 Claude 之外打开：只有本地模式。',
    s_install: '安装为桌面 App', s_installHint: '装好后从程序坞打开，第一次会请求完全访问权限。',
    s_layout: 'Claude 放在哪里', lay_in: '内置在剪辑台', layd_in: '推荐。页面左侧的抽屉里直接和 Claude 对话，它直接改时间线。', lay_split: 'Claude App 里分屏', layd_split: '在 Claude App 左边的对话里说，剪辑台在右边跟着更新。本机的活交给 Claude Code。', lay_board: '剪辑台', lay_chat: 'Claude 对话',
    s_ai: '粗剪和对话用的 AI', s_model: '模型', s_modelDef: '默认', s_modelHint_claude: '留空 = 用 Claude Code 自己的默认模型。opus 最强也最慢，sonnet 快一些，haiku 最快。需要额外用量额度的模型会直接报错提示。', s_modelHint_codex: '留空 = 用 Codex 自己的默认模型（或 .env 里的 CODEX_MODEL）。可以填 Codex 支持的任何模型名。', s_modelHint_gpt: '留空 = 用 .env 里的 OPENAI_MODEL，没有就是 gpt-5。可以填任何 OpenAI 模型名。', ai_codex: 'Codex', ai_claude: 'Claude Code', ai_gpt: 'GPT', s_aiHint: 'Codex 和 Claude Code：用这台 Mac 上已登录的命令行工具，算你自己的订阅。GPT：用 .env 文件里的 OPENAI_API_KEY（见 README）。',
    s_runner: '谁来执行转草稿和出片', run_auto: '自动', run_app: '本机 App', run_claude: 'Claude Code', s_runnerHint: '自动：装成桌面 App 时本机运行，否则交给 Claude Code。',
    s_paths: '路径', s_skill: 'jianying-cut 目录', s_py: 'Python', s_check: '检测环境', s_checkNeedApp: '只能在桌面 App 里检测', s_fix: '修复：让 Claude Code 运行 jianying-cut 目录里的 setup.sh',
    ck_py: 'Python 环境', ck_skill: 'jianying-cut 脚本', ck_ff: 'FFmpeg', ck_jy: '剪映（只有转剪映草稿时才需要）', ck_jyNone: '没装，可以先不装', e_noJianying: '没找到剪映。转剪映草稿需要先安装剪映专业版并打开一次；不用剪映的话，点“直接出片”就能得到成片。', ck_found: '在 {0} 找到了 jianying-cut',
  },
};
let LANG = 'zh';
try { const s = localStorage.getItem('cutboard-lang'); if (s === 'zh' || s === 'en') LANG = s; } catch (e) {}
function tr(k, ...a) { let s = (L10N[LANG] && L10N[LANG][k]) ?? L10N.en[k] ?? k; a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; }
const LAYERS = ['video', 'text', 'audio', 'final'];
const LKEY = 'cutboard-local-draft';
const st = {
  doc: null, rev: 0, sel: null, t: 0, playing: false, wall: 0, t0: 0, pps: 40, fitted: false,
  renders: {}, changes: [], urls: {}, durs: {}, els: {}, db: null, user: null, uid: null, dl: null,
  mode: 'connecting', undo: [], drag: null, scrub: false, writing: false, pending: false, names: {},
  cmdOpen: null, editBefore: null, editTimer: 0, sync: ['s_reading', [], ''], empty: ['e_loading', 'e_loadingP', false],
};

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const str = (v) => (v == null ? '' : String(v));
const arr = (v) => (Array.isArray(v) ? v : []);
const r3 = (x) => Math.round(x * 1000) / 1000;
const f3 = (x) => String(r3(x));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const base = (p) => str(p).split(/[\\/]/).pop();
const uid = (p) => p + Math.random().toString(36).slice(2, 8);
const dur = (it) => (it.dur != null ? it.dur : it.out - it.in);
const end = (it) => it.start + dur(it);
const name = (it) => (it.text != null ? '“' + it.text.slice(0, 14) + (it.text.length > 14 ? '…' : '') + '”' : '“' + (it.label || base(it.file) || tr('clip')) + '”');
function total(d) { if (!d) return 0; let m = 0; for (const k of ['video', 'text', 'audio']) for (const it of d[k]) m = Math.max(m, end(it)); return Math.max(1, r3(m)); }
function fmtTC(t, fps) { fps = fps || 30; t = Math.max(0, t); const f = Math.floor(t * fps + 1e-6); const ff = f % fps, s = Math.floor(f / fps); const p = (n) => String(n).padStart(2, '0'); return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) + ':' + p(ff); }
const fmtShort = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

function normalize(d) {
  d = d && typeof d === 'object' ? d : {};
  const o = { version: 1, title: str(d.title) || tr('untitled'), fps: clamp(Math.round(num(d.fps, 30)), 1, 120), width: clamp(Math.round(num(d.width, 1920)), 16, 7680), height: clamp(Math.round(num(d.height, 1080)), 16, 7680), video: [], text: [], audio: [] };
  const media = (v, gain) => {
    const it = { id: str(v.id) || uid('m'), label: str(v.label) || base(v.file) || tr('clip'), file: str(v.file), in: Math.max(0, num(v.in, 0)), out: num(v.out, num(v.in, 0) + 3), start: Math.max(0, num(v.start, 0)) };
    if (it.out < it.in + 0.05) it.out = it.in + 0.05;
    if (gain) { it.gain = clamp(num(v.gain, 1), 0, 2); if (v.fadeIn) it.fadeIn = Math.max(0, num(v.fadeIn, 0)); if (v.fadeOut) it.fadeOut = Math.max(0, num(v.fadeOut, 0)); }
    else { if (v.vol != null) it.vol = clamp(num(v.vol, 1), 0, 2); if (v.fill != null) it.fill = !!v.fill; }
    if (v.why) it.why = str(v.why).slice(0, 200);
    return it;
  };
  for (const v of arr(d.video)) if (v && typeof v === 'object') o.video.push(media(v));
  for (const a of arr(d.audio)) if (a && typeof a === 'object') o.audio.push(media(a, true));
  for (const x of arr(d.text)) if (x && typeof x === 'object') {
    const t = { id: str(x.id) || uid('t'), text: str(x.text), start: Math.max(0, num(x.start, 0)), dur: Math.max(0.1, num(x.dur, 3)), pos: ['top', 'center', 'bottom'].includes(x.pos) ? x.pos : 'bottom', size: clamp(num(x.size, 64), 8, 600) };
    if (x.why) t.why = str(x.why).slice(0, 200);
    if (x.kind) t.kind = str(x.kind).slice(0, 20);
    if (x.y != null && Number.isFinite(+x.y)) t.y = clamp(+x.y, -1, 1);
    if (x.bold) t.bold = true;
    o.text.push(t);
  }
  const seen = new Set();
  for (const k of ['video', 'text', 'audio']) for (const it of o[k]) { while (seen.has(it.id)) it.id = uid(k[0]); seen.add(it.id); }
  return o;
}
const clone = (x) => JSON.parse(JSON.stringify(x));

// hash: FNV-1a over canonical JSON (keys sorted).
function canon(x) { if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']'; if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}'; return JSON.stringify(x); }
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
function layerHash(d, k) {
  const b = { total: total(d) };
  if (k === 'video') return fnv(canon({ ...b, fps: d.fps, width: d.width, height: d.height, items: d.video }));
  if (k === 'text') return fnv(canon({ width: d.width, height: d.height, items: d.text }));
  if (k === 'audio') return fnv(canon({ ...b, items: d.audio }));
  return fnv(['video', 'text', 'audio'].map((l) => layerHash(d, l)).join('|'));
}
function status(k) {
  const d = st.doc;
  if (k !== 'final' && !d[k].length) return { cls: 'skip' };
  const h = layerHash(d, k), r = st.renders[k];
  if (!r || !r.hash) return { cls: 'never', h };
  return { cls: r.hash === h ? 'ok' : 'dirty', h };
}

// ---------- text layer as transparent PNGs (drawn exactly like the preview) ----------
function wrapLines(c, text, maxW) {
  const out = []; let line = '';
  for (const ch of String(text)) {
    const test = line + ch;
    if (c.measureText(test).width > maxW && line) { const sp = line.lastIndexOf(' '); if (sp > 0 && /[a-z0-9]/i.test(ch)) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch.trimStart(); } }
    else line = test;
  }
  if (line) out.push(line);
  return out;
}
function paintText(c, x, W, H, sc) {
  const size = Math.max(8, x.size * sc);
  c.font = '600 ' + size.toFixed(1) + 'px Inter, "PingFang SC", "Hiragino Sans GB", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'top';
  const lines = String(x.text).split('\n').flatMap((l) => wrapLines(c, l, W * 0.86)), lh = size * 1.18, bh = lines.length * lh;
  let y = x.pos === 'top' ? H * 0.08 : x.pos === 'center' ? (H - bh) / 2 : H - bh - H * 0.08;
  for (const ln of lines) {
    c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.12); c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(ln, W / 2, y);
    c.fillStyle = '#fff'; c.fillText(ln, W / 2, y); y += lh;
  }
}
const pngPath = (x) => 'layers/text/' + String(x.id).replace(/[^A-Za-z0-9_-]/g, '_') + '.png';
function textPNG(x) {
  const d = st.doc, can = document.createElement('canvas');
  can.width = d.width; can.height = d.height;
  paintText(can.getContext('2d'), x, d.width, d.height, 1);
  return new Promise((res, rej) => can.toBlob((b) => (b ? res(b) : rej(new Error('PNG'))), 'image/png'));
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zipStore(files) { // [{name, data: Uint8Array}], stored, no compression
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
    parts.push(h.buffer, nm, f.data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true);
    cd.setUint32(16, crc, true); cd.setUint32(20, sz, true); cd.setUint32(24, sz, true); cd.setUint16(28, nm.length, true); cd.setUint32(42, off, true);
    central.push(cd.buffer, nm);
    off += 30 + nm.length + sz;
  }
  const csz = central.reduce((a, b) => a + (b.byteLength || b.length), 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
}
async function saveFile(filename, data) {
  if (st.dl) return st.dl.save({ filename, data });
  const blob = data instanceof Blob ? data : new Blob([data]);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function exportTextPNG() {
  const d = st.doc; if (!d || !d.text.length) { toast(tr('t_noText')); return; }
  try {
    const files = [];
    for (const x of d.text) files.push({ name: pngPath(x), data: new Uint8Array(await (await textPNG(x)).arrayBuffer()) });
    await saveFile('text-layer.zip', zipStore(files));
    st.renders.text = { hash: layerHash(d, 'text'), at: Date.now(), by: 'person' };
    renderFlow(); saveRenders(); logChange(tr('l_png', files.length), 'text');
    toast(tr('t_png', files.length));
  } catch (err) { toast(tr('t_notExported', (err && (err.code || err.message)) || tr('t_cancelled'))); }
}

// ---------- FFmpeg commands ----------
const sh = (s) => '"' + String(s).replace(/(["$`\\])/g, '\\$1') + '"';
// sound = the sound clips plus the live sound of picture clips Claude kept (vol > 0)
const audioItems = (d) => d.audio.concat(d.video.filter((v) => v.vol > 0).map((v) => ({ file: v.file, in: v.in, out: v.out, start: v.start, gain: v.vol })));
function cmdFor(k) {
  const d = st.doc, T = f3(total(d)), W = d.width, H = d.height, fps = d.fps;
  if (k === 'video') {
    if (!d.video.length) return tr('c_noVideo');
    // jump to each clip's start on the input (-ss/-t) so FFmpeg does not decode the whole file up to it
    const ins = d.video.map((v) => '  ' + (isImg(v.file) ? '-loop 1 -framerate ' + fps + ' -t ' + f3(v.out) + ' ' : '-ss ' + f3(v.in) + ' -t ' + f3(v.out - v.in) + ' ') + '-i ' + sh(v.file)).join(' \\\n');
    const g = []; let last = '0:v';
    d.video.forEach((v, i) => {
      const n = i + 1;
      g.push('[' + n + ':v]' + (isImg(v.file) ? 'trim=start=' + f3(v.in) + ':end=' + f3(v.out) : 'trim=duration=' + f3(v.out - v.in)) + ',setpts=PTS-STARTPTS+' + f3(v.start) + '/TB,scale=' + W + ':' + H + (v.fill ? ':force_original_aspect_ratio=increase,crop=' + W + ':' + H : ':force_original_aspect_ratio=decrease,pad=' + W + ':' + H + ':(ow-iw)/2:(oh-ih)/2') + ',setsar=1[c' + n + ']');
      g.push('[' + last + '][c' + n + ']overlay=eof_action=pass[o' + n + ']');
      last = 'o' + n;
    });
    return tr('c_video') + '\nffmpeg -y -f lavfi -i color=c=black:s=' + W + 'x' + H + ':r=' + fps + ':d=' + T + ' \\\n' + ins + ' \\\n  -filter_complex ' + sh(g.join(';')) + ' \\\n  -map "[' + last + ']" -an -r ' + fps + ' -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p layers/video.mp4';
  }
  if (k === 'text') {
    if (!d.text.length) return tr('c_noText');
    return tr('c_text') + '\n' + d.text.map((x) => '#   ' + pngPath(x) + '   ' + f3(x.start) + 's → ' + f3(end(x)) + 's   “' + x.text.replace(/\s+/g, ' ').slice(0, 30) + '”').join('\n');
  }
  if (k === 'audio') {
    const A = audioItems(d);
    if (!A.length) return tr('c_noAudio');
    const ins = A.map((a) => '  -ss ' + f3(a.in) + ' -t ' + f3(a.out - a.in) + ' -i ' + sh(a.file)).join(' \\\n');
    const g = A.map((a, i) => '[' + i + ':a]atrim=duration=' + f3(a.out - a.in) + ',asetpts=PTS-STARTPTS,volume=' + f3(a.gain) + ',adelay=' + Math.round(a.start * 1000) + ':all=1[a' + i + ']');
    const labels = A.map((_, i) => '[a' + i + ']').join('');
    g.push(A.length > 1 ? labels + 'amix=inputs=' + A.length + ':normalize=0:dropout_transition=0,apad,atrim=end=' + T + '[mix]' : '[a0]apad,atrim=end=' + T + '[mix]');
    return tr('c_audio') + '\nffmpeg -y \\\n' + ins + ' \\\n  -filter_complex ' + sh(g.join(';')) + ' \\\n  -map "[mix]" -ac 2 -ar 48000 layers/audio.wav';
  }
  const hasA = audioItems(d).length > 0;
  let c = tr('c_final') + '\nffmpeg -y -i layers/video.mp4';
  d.text.forEach((x) => { c += ' \\\n  -loop 1 -framerate ' + fps + ' -t ' + f3(end(x) - x.start) + ' -i ' + sh(pngPath(x)); });
  if (hasA) c += ' \\\n  -i layers/audio.wav';
  let map = '-map 0:v';
  if (d.text.length) {
    const g = []; let last = '0:v';
    d.text.forEach((x, i) => { const n = i + 1; g.push('[' + n + ':v]setpts=PTS-STARTPTS+' + f3(x.start) + '/TB[p' + n + '];[' + last + '][p' + n + ']overlay=eof_action=pass[v' + n + ']'); last = 'v' + n; });
    c += ' \\\n  -filter_complex ' + sh(g.join(';'));
    map = '-map "[' + last + ']"';
  }
  c += ' \\\n  ' + map;
  if (hasA) c += ' -map ' + (d.text.length + 1) + ':a -c:a aac -b:a 192k';
  return c + ' \\\n  ' + (d.text.length ? '-c:v libx264 -crf 18 -pix_fmt yuv420p' : '-c:v copy') + ' -t ' + T + ' out/final.mp4';
}
function dirtyScript() {
  const parts = ['#!/bin/sh', 'set -e', tr('c_head'), 'mkdir -p layers out', ''];
  let any = false;
  for (const k of ['video', 'text', 'audio']) {
    const s = status(k); if (s.cls !== 'dirty' && s.cls !== 'never') continue;
    any = true;
    parts.push(k === 'text' ? tr('c_textTodo') : cmdFor(k), '');
  }
  if (any || status('final').cls !== 'ok') parts.push(cmdFor('final'), '');
  return parts.join('\n');
}

// ---------- rendering the page ----------
function setSync(key, args, cls) { st.sync = [key, args || [], cls || '']; const el = $('#sync'); el.textContent = tr(key, ...(args || [])); el.className = 'sync ' + (cls || ''); }
let toastTimer = 0;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2800); }
function applyI18n() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = tr(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', tr(el.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', tr(el.dataset.i18nPh)); });
  $('#gPrompt').textContent = tr('gPrompt');
  $('#btnLang').textContent = LANG === 'en' ? '中文' : 'EN';
  $('#btnPlay').setAttribute('aria-label', tr(st.playing ? 'pause' : 'play'));
  setSync(...st.sync);
  showEmpty(...st.empty);
  if (typeof renderJob === 'function') { renderJob(); renderClaude(); }
  if (!$('#libModal').hidden) renderLib();
}
function renderAll() {
  const d = st.doc;
  $('#btnRender').disabled = !d || !d.video.length; $('#btnJy').disabled = !d || !d.video.length;
  $('#empty').hidden = !!d;
  if (!d) { $('#flow').innerHTML = ''; $('#tl').innerHTML = ''; $('#inspector').innerHTML = ''; $('#cmdPanel').hidden = true; return; }
  if (document.activeElement !== $('#projTitle')) $('#projTitle').value = d.title;
  const cv = $('#cv'), h = Math.round(960 * d.height / d.width);
  if (cv.height !== h) cv.height = h;
  $('#screen').style.aspectRatio = d.width + ' / ' + d.height; $('#screen').style.setProperty('--ar', String(d.width / d.height));
  if (st.sel && !find(st.sel)) st.sel = null;
  st.t = Math.min(st.t, total(d));
  if (!st.fitted) { fit(); st.fitted = true; }
  renderFlow(); renderCmd(); renderTimeline(); renderInspector();
}
function renderFlow() {
  const d = st.doc; if (!d) return;
  const meta = (k) => (k === 'final' ? tr('finalMeta') : tr('clips', d[k].length));
  $('#flow').innerHTML = LAYERS.map((k, i) => {
    const s = status(k), open = st.cmdOpen === k;
    return '<div class="node n-' + k + (open ? ' open' : '') + '" title="hash ' + (s.h || '—') + '"><div class="node-top"><span class="node-name">' + tr('N_' + k) + '</span><span class="chip c-' + s.cls + '">' + tr('st_' + s.cls) + '</span></div>' +
      '<div class="node-meta">' + meta(k) + '</div><div class="node-btns"><button class="mini" type="button" data-act="cmd" data-k="' + k + '">' + tr(open ? 'hideCmd' : 'showCmd') + '</button>' +
      (k === 'text' ? '<button class="mini" type="button" data-act="png"' + (s.cls === 'skip' ? ' disabled' : '') + '>' + tr('exportPng') + '</button>' :
        '<button class="mini" type="button" data-act="mark" data-k="' + k + '"' + (s.cls === 'ok' || s.cls === 'skip' ? ' disabled' : '') + '>' + tr('markDone') + '</button>') + '</div></div>' + (i < 3 ? '<div class="link" aria-hidden="true"></div>' : '');
  }).join('') + '<div class="flow-all"><button class="btn primary" type="button" data-act="render">' + tr('out_render') + '</button><button class="btn" type="button" data-act="jianying">' + tr('out_jy') + '</button><button class="btn" type="button" data-act="dirty">' + tr('copyDirty') + '</button>' + (st.dl ? '<button class="btn" type="button" data-act="sh">' + tr('dlSh') + '</button>' : '') + '<span class="hint">' + tr('flowHint') + '</span></div>';
}
function renderCmd() {
  const p = $('#cmdPanel');
  if (!st.doc || !st.cmdOpen) { p.hidden = true; return; }
  p.hidden = false;
  $('#cmdTitle').textContent = tr('cmdTitle', tr('N_' + st.cmdOpen));
  $('#cmdText').textContent = cmdFor(st.cmdOpen);
}
function ticks(w, pps) {
  const step = pps >= 60 ? 1 : pps >= 24 ? 2 : pps >= 10 ? 5 : pps >= 5 ? 10 : 30;
  let s = ''; const T = w / pps;
  for (let x = 0; x <= T; x += step) s += '<span class="tick" style="left:' + (x * pps).toFixed(1) + 'px">' + fmtShort(x) + '</span>';
  return s;
}
const LANE_H = { video: 52, text: 36, audio: 44 };
function packLanes(list) {
  const lanes = [], at = {};
  for (const it of [...list].sort((a, b) => a.start - b.start)) {
    let i = lanes.findIndex((e) => e <= it.start + 1e-6);
    if (i < 0) { i = lanes.length; lanes.push(0); }
    lanes[i] = end(it); at[it.id] = i;
  }
  return { at, n: Math.max(1, lanes.length) };
}
function blk(k, it, lane) {
  const left = it.start * st.pps, wd = Math.max(4, dur(it) * st.pps), lh = LANE_H[k];
  const miss = k !== 'text' && !st.urls[base(it.file)];
  const lab = k === 'text' ? '“' + esc(it.text) + '”' : esc(it.label) + (k === 'audio' ? ' · ' + Math.round(it.gain * 100) + '%' : '');
  const tip = k === 'text' ? it.text : it.label + ' · ' + it.file + (miss ? tr('missingMedia') : '');
  return '<div class="blk b-' + k + (st.sel === it.id ? ' sel' : '') + (miss ? ' missing' : '') + '" data-id="' + esc(it.id) + '" style="left:' + left.toFixed(1) + 'px;width:' + wd.toFixed(1) + 'px;top:' + (5 + (lane || 0) * lh) + 'px;height:' + (lh - 8) + 'px" title="' + esc(tip) + '"><span class="h-l"></span><span class="blk-t">' + lab + '</span><span class="h-r"></span></div>';
}
function renderTimeline() {
  const d = st.doc; if (!d) return;
  const box = $('#tl'), keep = box.scrollLeft;
  const w = Math.ceil((total(d) + 4) * st.pps);
  let h = '<div class="tl-inner" style="width:' + (w + HEAD) + 'px"><div class="tl-row tl-ruler" style="border-top:0"><div class="tl-head">' + d.fps + 'fps</div><div class="tl-lane" style="width:' + w + 'px">' + ticks(w, st.pps) + '</div></div>';
  for (const k of ['video', 'text', 'audio']) {
    const p = packLanes(d[k]);
    h += '<div class="tl-row r-' + k + '"><div class="tl-head">' + tr('L_' + k) + '</div><div class="tl-lane" style="width:' + w + 'px;height:' + (p.n * LANE_H[k] + 2) + 'px">' + d[k].map((it) => blk(k, it, p.at[it.id])).join('') + '</div></div>';
  }
  h += '<div class="tl-ph" id="ph"></div></div>';
  box.innerHTML = h;
  box.scrollLeft = keep;
  placePH();
}
function placePH() { const ph = $('#ph'); if (ph) ph.style.transform = 'translateX(' + (st.t * st.pps).toFixed(1) + 'px)'; }
function find(id) { const d = st.doc; if (!d || !id) return null; for (const k of ['video', 'text', 'audio']) { const i = d[k].findIndex((x) => x.id === id); if (i >= 0) return { k, it: d[k][i], i }; } return null; }

const FIELDS = {
  video: [['label', 'text', 'wide'], ['file', 'text', 'wide'], ['in', 'num'], ['out', 'num'], ['start', 'num']],
  audio: [['label', 'text', 'wide'], ['file', 'text', 'wide'], ['in', 'num'], ['out', 'num'], ['start', 'num'], ['gain', 'num']],
  text: [['text', 'area', 'wide'], ['start', 'num'], ['dur', 'num'], ['pos', 'sel'], ['size', 'num']],
  project: [['title', 'text', 'wide'], ['fps', 'num'], ['width', 'num'], ['height', 'num']],
};
function renderInspector(force) {
  const box = $('#inspector'), d = st.doc; if (!d) return;
  if (!force && box.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) return;
  const f = st.sel && find(st.sel);
  const kind = f ? f.k : 'project', obj = f ? f.it : d;
  const field = ([k, t, w]) => '<div class="f' + (w ? ' wide' : '') + '"><label for="f-' + k + '">' + tr('f_' + k) + '</label>' +
    (t === 'area' ? '<textarea id="f-' + k + '" data-k="' + k + '" data-t="text" rows="2"></textarea>' :
      t === 'sel' ? '<select id="f-' + k + '" data-k="' + k + '" data-t="text"><option value="top">' + tr('p_top') + '</option><option value="center">' + tr('p_center') + '</option><option value="bottom">' + tr('p_bottom') + '</option></select>' :
        '<input id="f-' + k + '" data-k="' + k + '" data-t="' + t + '"' + (t === 'num' ? ' type="number" step="' + (['fps', 'width', 'height', 'size'].includes(k) ? '1' : '0.1') + '"' : ' type="text"') + '>') + '</div>';
  let foot = '';
  if (f) {
    const bound = f.k !== 'text' ? tr(st.urls[base(f.it.file)] ? 'i_bound' : 'i_unbound') : '';
    foot = '<div class="insp-foot"><span>' + tr('i_info', r3(dur(f.it)), fmtTC(end(f.it), d.fps)) + (bound ? ' · ' + bound : '') + '</span><button class="mini" type="button" data-act="ask">' + tr('askAbout') + '</button><button class="mini" type="button" data-act="split">' + tr('split') + '</button><button class="mini" type="button" data-act="del">' + tr('del') + '</button></div>';
  } else {
    const files = [...new Set([...d.video, ...d.audio].map((x) => x.file).filter(Boolean))];
    foot = '<ul class="files">' + files.map((p) => '<li><code title="' + esc(p) + '">' + esc(p) + '</code><span class="chip ' + (st.urls[base(p)] ? 'c-ok">' + tr('bound') : 'c-never">' + tr('unbound')) + '</span></li>').join('') + '</ul>' +
      (files.length ? '<p class="note" style="margin-top:8px">' + tr('i_bindHint') + '</p>' : '');
  }
  box.innerHTML = '<div class="insp-head"><h3>' + tr('k_' + kind) + '</h3>' + (f ? '<button class="mini" type="button" data-act="desel">' + tr('backToProject') + '</button>' : '') + '</div>' + (f && f.it.why ? '<p class="why"><b>Claude</b>' + esc(f.it.why) + '</p>' : '') + '<div class="fields">' + FIELDS[kind].map(field).join('') + '</div>' + foot;
  for (const [k] of FIELDS[kind]) { const el = box.querySelector('#f-' + k); if (el) el.value = obj[k] ?? ''; }
}
function refreshInspectorValues() {
  const f = st.sel && find(st.sel); if (!f) return;
  for (const [k] of FIELDS[f.k]) { const el = $('#inspector').querySelector('#f-' + k); if (el && el !== document.activeElement) el.value = f.it[k] ?? ''; }
}
function whoName(c) { if (c.actor === 'claude') return 'Claude'; if (!st.db || (c.uid && c.uid === st.uid)) return tr('you'); return (c.uid && st.names[c.uid]) || tr('someone'); }
function renderLog() {
  const ol = $('#log'); ol.textContent = '';
  const list = st.changes.slice(0, 30);
  $('#logEmpty').hidden = list.length > 0;
  for (const c of list) {
    const li = document.createElement('li');
    const when = document.createElement('span'); when.className = 'when';
    const dt = new Date(num(c.at, 0)); when.textContent = String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
    const who = document.createElement('span'); who.className = 'who' + (c.actor === 'claude' ? ' claude' : ''); who.textContent = whoName(c);
    const what = document.createElement('span'); what.className = 'what';
    const lay = ['video', 'text', 'audio', 'final', 'all'].includes(c.layer) ? tr('L_' + c.layer) : '';
    what.textContent = (lay ? '[' + lay + '] ' : '') + str(c.summary).slice(0, 200);
    li.append(when, who, what); ol.append(li);
  }
}
async function resolveNames() {
  if (!st.user) return;
  const ids = [...new Set(st.changes.map((c) => c.uid).filter((x) => typeof x === 'string' && x && !st.names[x] && x !== st.uid))];
  if (!ids.length) return;
  try { const ps = await st.user.profiles(ids); for (const id of ids) { const n = ps && ps[id] && ps[id].name; if (n) st.names[id] = n; } renderLog(); } catch (e) { /* names are optional */ }
}

// ---------- preview ----------
const cv = $('#cv'), ctx = cv.getContext('2d');
function topActive(list, t) { let r = null; for (const it of list) if (t >= it.start && t < end(it)) r = it; return r; }
const pz = (el) => { if (el.pause && !el.paused) el.pause(); }; // photos are <img>: nothing to pause
function getEl(it, k) {
  const key = base(it.file), url = st.urls[key];
  let e = st.els[it.id];
  if (!url) { if (e) pz(e.el); return null; }
  if (!e || e.key !== key || e.url !== url) {
    if (e) pz(e.el);
    const el = document.createElement(k === 'video' && isImg(it.file) ? 'img' : k === 'video' ? 'video' : 'audio');
    if (el.tagName !== 'IMG') { el.preload = 'auto'; el.playsInline = true; el.muted = k === 'video'; }
    el.src = url;
    e = st.els[it.id] = { el, key, url };
  }
  return e.el;
}
function syncList(list, k) {
  const t = st.t;
  for (const it of list) {
    const el = getEl(it, k); if (!el || el.tagName === 'IMG') continue;
    if (k === 'audio') el.volume = clamp(it.gain, 0, 1);
    const active = t >= it.start && t < end(it);
    if (!active) { if (!el.paused) el.pause(); if (k === 'video' && it.start > t && it.start - t < 2 && !el.seeking && Math.abs(el.currentTime - it.in) > 0.05) { try { el.currentTime = it.in; } catch (e) {} } continue; }
    const want = it.in + (t - it.start);
    if (st.playing) {
      if (el.paused) { try { el.currentTime = want; } catch (e) {} el.play().catch(() => {}); }
      else if (Math.abs(el.currentTime - want) > 0.3) { try { el.currentTime = want; } catch (e) {} }
    } else {
      if (!el.paused) el.pause();
      if (k === 'video' && !el.seeking && Math.abs(el.currentTime - want) > 0.5 / st.doc.fps) { try { el.currentTime = want; } catch (e) {} }
    }
  }
  for (const id in st.els) if (!find(id)) { pz(st.els[id].el); delete st.els[id]; }
}
function hueOf(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; }
function draw() {
  const d = st.doc, W = cv.width, H = cv.height, t = st.t, sc = H / d.height;
  const v = topActive(d.video, t);
  if (!st.hold) { st.hold = document.createElement('canvas'); }
  ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, W, H);
  if (v) {
    const e = st.els[v.id], el = e && e.el;
    const isI = el && el.tagName === 'IMG', ew = el && (isI ? el.naturalWidth : el.videoWidth), eh = el && (isI ? el.naturalHeight : el.videoHeight);
    const ready = el && (isI ? el.complete : el.readyState >= 2) && ew;
    if (st.urls[base(v.file)] && ready) {
      const r = Math.min(W / ew, H / eh), w = ew * r, h = eh * r;
      ctx.drawImage(el, (W - w) / 2, (H - h) / 2, w, h);
      const hc = st.hold; if (hc.width !== W || hc.height !== H) { hc.width = W; hc.height = H; }
      hc.getContext('2d').drawImage(cv, 0, 0); st.holdOk = true;
    } else if (st.urls[base(v.file)] && st.holdOk && st.hold.width === W && st.hold.height === H) {
      ctx.drawImage(st.hold, 0, 0);
    } else {
      const hu = hueOf(v.label + v.file), g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, 'hsl(' + hu + ',32%,20%)'); g.addColorStop(1, 'hsl(' + ((hu + 40) % 360) + ',38%,30%)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 14;
      for (let x = -H; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '600 ' + Math.round(H * 0.075) + 'px Inter, "PingFang SC", sans-serif';
      ctx.fillText(v.label, W * 0.05, H * 0.17);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = Math.round(H * 0.034) + 'px "JetBrains Mono", Menlo, monospace';
      ctx.fillText(base(v.file) + ' · ' + tr('srcAt') + ' ' + fmtTC(v.in + (t - v.start), d.fps), W * 0.05, H * 0.24);
      ctx.fillText(tr('placeholder'), W * 0.05, H * 0.29);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = Math.round(H * 0.035) + 'px Inter, "PingFang SC", sans-serif';
    ctx.fillText(tr('noPicture'), W / 2, H / 2);
  }
  for (const x of d.text) if (t >= x.start && t < end(x) && x.text) paintText(ctx, x, W, H, sc);
}
function updateTC() { const d = st.doc; $('#tc').innerHTML = fmtTC(st.t, d.fps) + ' <small>/ ' + fmtTC(total(d), d.fps) + '</small>'; }
// The preview redraws every frame while playing or right after the person does something;
// idle it redraws 4 times a second (enough to pick up seeks and AI edits) instead of 60.
let dirtyUntil = 0, lastIdle = 0;
const wake = () => { dirtyUntil = performance.now() + 500; };
['pointerdown', 'wheel', 'keydown', 'input', 'change', 'seeked', 'loadeddata'].forEach((ev) => document.addEventListener(ev, wake, true));
document.addEventListener('pointermove', (e) => { if (e.buttons) wake(); }, true);
window.addEventListener('resize', wake);
function frame(now) {
  const idle = st.doc && !st.playing && now > dirtyUntil && now - lastIdle < 250;
  if (st.doc && !idle) {
    if (!st.playing && now > dirtyUntil) lastIdle = now;
    if (st.playing) {
      st.t = st.t0 + (now - st.wall) / 1000;
      if (st.t >= total(st.doc)) { st.t = total(st.doc); pause(); }
      const box = $('#tl'), x = HEAD + st.t * st.pps;
      if (x > box.scrollLeft + box.clientWidth - 40 || x < box.scrollLeft + HEAD) box.scrollLeft = x - HEAD - 40;
    }
    syncList(st.doc.video, 'video'); syncList(st.doc.audio, 'audio');
    draw(); placePH(); updateTC();
  }
  requestAnimationFrame(frame);
}
function play() { if (!st.doc) return; if (st.t >= total(st.doc) - 0.01) st.t = 0; st.playing = true; st.t0 = st.t; st.wall = performance.now(); $('#playIcon').setAttribute('d', 'M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z'); $('#btnPlay').setAttribute('aria-label', tr('pause')); }
function pause() { st.playing = false; for (const id in st.els) pz(st.els[id].el); $('#playIcon').setAttribute('d', 'M4 2.5v11l9-5.5z'); $('#btnPlay').setAttribute('aria-label', tr('play')); }
function seek(t) { st.t = clamp(t, 0, total(st.doc)); if (st.playing) { st.t0 = st.t; st.wall = performance.now(); } }
function fit() { const box = $('#tl'); const w = Math.max(200, (box.clientWidth || 900) - HEAD - 24); st.pps = clamp(w / (total(st.doc) + 2), 4, 160); $('#zoom').value = Math.round(st.pps); }

// ---------- editing ----------
// The picture track is magnetic by default: pieces sit end to end from 0, no gaps.
// The order is where each piece's middle is; a piece being dragged counts by its leading edge,
// so it swaps with a neighbour once that edge passes the neighbour's middle.
const magnet = () => SET.magnet !== false;
function packMain(d, moved) {
  if (!d || !magnet()) return;
  const key = (it) => (moved && it.id === moved.id ? (moved.dir < 0 ? it.start : end(it)) : it.start + dur(it) / 2);
  let t = 0;
  d.video.sort((a, b) => key(a) - key(b)).forEach((it) => { it.start = r3(t); t += dur(it); });
}
function renderMagnet() { const b = $('#btnMagnet'); b.classList.toggle('on', magnet()); b.setAttribute('aria-pressed', String(magnet())); b.title = tr('magnetTip'); }
$('#btnMagnet').addEventListener('click', () => {
  SET.magnet = !magnet(); saveSet(); renderMagnet();
  if (magnet() && st.doc) { const before = JSON.stringify(st.doc); packMain(st.doc); if (JSON.stringify(st.doc) !== before) commit(before, tr('magnet'), 'video'); }
});
function commit(before, summary, layer) {
  st.undo.push(before); if (st.undo.length > 80) st.undo.shift();
  packMain(st.doc, st.moved); st.moved = null;
  st.rev++; renderAll(); save(); logChange(summary, layer);
}
// ---------- local saving: workspace/projects/<id>/project.json (browser localStorage if there is no server) ----------
// st.project is the open project's folder name; the last one opened is kept in prefs.json (SET.project).
st.project = 'default'; st.projMeta = {};
const projFile = () => 'projects/' + st.project + '/project.json';
// Intermediate files (transcript, scene sheets, proxies, layers) live here; out/ inside it holds the finished video.
const workspaceWork = async () => (await window.lcb.workspaceDir()) + '/projects/' + st.project + '/work';
const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
async function saveLocal() {
  if (!window.lcb) { try { localStorage.setItem(LKEY, JSON.stringify(st.doc)); } catch (e) {} setSync('s_local', [], 'warn'); return; }
  st.wsPending = true; if (st.wsWriting) return; st.wsWriting = true; setSync('s_saving');
  while (st.wsPending) { // edits that arrive during a write are saved right after it
    st.wsPending = false;
    const job = st.job && st.job.runner === 'app' ? st.job : null; // kept so a job cut off by a reload or crash shows as interrupted
    const data = { schemaVersion: 1, title: (st.doc && st.doc.title) || st.projMeta.title || st.project, createdAt: st.projMeta.createdAt || null, timeline: st.doc, setup: st.setup || null, job };
    try { await window.lcb.ws.write(projFile(), data); setSync('s_ws', [], 'ok'); }
    catch (e) { setSync('s_failed', [(e && (e.code || e.message)) || '?'], 'warn'); }
  }
  st.wsWriting = false;
}
// Wait until every pending write has reached the disk (before switching projects).
async function flushSave() { while (st.wsWriting || st.wsPending) await new Promise((r) => setTimeout(r, 40)); }
function logChange(summary, layer, actor) {
  const c = { at: Date.now(), actor: actor || 'person', uid: st.uid || null, layer: layer || 'all', summary };
  if (st.db) st.db.collection('changes').add(c).catch(() => {});
  else { st.changes.unshift(c); st.changes = st.changes.slice(0, 30); renderLog(); }
}
async function save() {
  if (!st.db) { saveLocal(); return; }
  st.pending = true; if (st.writing) return; st.writing = true; setSync('s_saving');
  while (st.pending) {
    st.pending = false;
    const body = { doc: clone(st.doc), rev: st.rev, updatedBy: 'person', uid: st.uid || null, updatedAt: Date.now() };
    try { await st.db.doc('project/timeline').set(body); setSync('s_synced', [], 'ok'); }
    catch (e) { setSync('s_failed', [(e && (e.code || e.message)) || '?'], 'warn'); }
  }
  st.writing = false;
}
async function saveRenders() {
  if (!st.db) { renderFlow(); return; }
  try { await st.db.doc('project/renders').set(clone(st.renders)); } catch (e) { toast(tr('t_renderSave', e.code || e.message)); }
}
function snapPoints(id) {
  const pts = [0, st.t];
  for (const k of ['video', 'text', 'audio']) for (const it of st.doc[k]) if (it.id !== id) pts.push(it.start, end(it));
  return pts;
}
function snapPt(x, id) { const lim = 8 / st.pps; let best = x, bd = lim; for (const p of snapPoints(id)) { const dd = Math.abs(p - x); if (dd < bd) { bd = dd; best = p; } } return best === x ? Math.round(x * st.doc.fps) / st.doc.fps : best; }
function snapMove(s, len, id) {
  const lim = 8 / st.pps; let best = null, bd = lim;
  for (const p of snapPoints(id)) { for (const off of [0, len]) { const dd = Math.abs(p - (s + off)); if (dd < bd) { bd = dd; best = p - off; } } }
  return Math.max(0, best != null ? best : Math.round(s * st.doc.fps) / st.doc.fps);
}
function fixItem(f) {
  const d = st.doc;
  if (!f) { d.fps = clamp(Math.round(num(d.fps, 30)), 1, 120); d.width = clamp(Math.round(num(d.width, 1920)), 16, 7680); d.height = clamp(Math.round(num(d.height, 1080)), 16, 7680); return; }
  const it = f.it; it.start = Math.max(0, num(it.start, 0));
  if (f.k === 'text') { it.dur = Math.max(0.1, num(it.dur, 1)); it.size = clamp(num(it.size, 64), 8, 600); }
  else { it.in = Math.max(0, num(it.in, 0)); it.out = Math.max(it.in + 0.05, num(it.out, it.in + 1)); if (f.k === 'audio') it.gain = clamp(num(it.gain, 1), 0, 2); }
}
function select(id) { st.sel = id; document.querySelectorAll('.blk.sel').forEach((b) => b.classList.remove('sel')); if (id) { const b = document.querySelector('.blk[data-id="' + CSS.escape(id) + '"]'); if (b) b.classList.add('sel'); } renderInspector(true); }
function addItem(k) {
  if (!st.doc) return;
  const before = JSON.stringify(st.doc), t = r3(st.t);
  let it;
  if (k === 'text') it = { id: uid('t'), text: tr('newText'), start: t, dur: 3, pos: 'bottom', size: 64 };
  else {
    const want = k === 'video' ? /\.(mp4|mov|webm|m4v|jpe?g|png|webp|gif)$/i : /\.(mp3|wav|m4a|aac|ogg|mp4|mov)$/i;
    const file = Object.keys(st.urls).find((n) => want.test(n)) || (k === 'video' ? 'media/new-clip.mp4' : 'music/new-sound.mp3');
    const len = Math.min(st.durs[file] || 5, 5);
    it = { id: uid(k[0]), label: tr(k === 'video' ? 'newClip' : 'newSound'), file, in: 0, out: r3(len), start: t };
    if (k === 'audio') it.gain = 1;
  }
  st.doc[k].push(it); st.sel = it.id;
  commit(before, tr('l_add', tr('k_' + k).toLowerCase(), name(it)), k);
  renderInspector(true);
}
function removeSel() {
  const f = st.sel && find(st.sel); if (!f) return;
  const before = JSON.stringify(st.doc);
  st.doc[f.k].splice(f.i, 1); st.sel = null;
  commit(before, tr('l_del', name(f.it)), f.k); renderInspector(true);
}
function splitSel() {
  const f = st.sel && find(st.sel); if (!f) { toast(tr('t_selectFirst')); return; }
  const it = f.it, t = r3(st.t);
  if (t <= it.start + 0.05 || t >= end(it) - 0.05) { toast(tr('t_putInside')); return; }
  const before = JSON.stringify(st.doc), off = t - it.start;
  const b = clone(it); b.id = uid(f.k[0]); b.start = t;
  if (f.k === 'text') { b.dur = r3(it.dur - off); it.dur = r3(off); }
  else { b.in = r3(it.in + off); it.out = r3(it.in + off); }
  st.doc[f.k].splice(f.i + 1, 0, b);
  commit(before, tr('l_split', name(it), fmtTC(t, st.doc.fps)), f.k);
}
function undo() {
  const prev = st.undo.pop(); if (!prev) { toast(tr('t_noUndo')); return; }
  st.doc = normalize(JSON.parse(prev)); st.rev++; renderAll(); renderInspector(true); save(); logChange(tr('l_undo'), 'all');
}
function setDoc(d, summary, actor) {
  const before = st.doc ? JSON.stringify(st.doc) : null;
  st.doc = normalize(d); st.sel = null; st.t = 0; st.fitted = false; st.rev++;
  if (before) st.undo.push(before);
  renderAll(); renderInspector(true); save(); logChange(summary, 'all', actor);
}

// ---------- media binding ----------
function probeDur(key) { if (isImg(key)) { st.durs[key] = IMAGE_SEC; return; } const el = document.createElement('video'); el.preload = 'metadata'; el.onloadedmetadata = () => { if (Number.isFinite(el.duration)) st.durs[key] = el.duration; }; el.src = st.urls[key]; }
function bindFiles(files) {
  let n = 0;
  for (const f of files) {
    if (!/^(video|audio|image)\//.test(f.type) && !/\.(mp4|mov|webm|m4v|mp3|wav|m4a|aac|ogg)$/i.test(f.name) && !IMAGE_RE.test(f.name)) continue;
    if (st.urls[f.name]) URL.revokeObjectURL(st.urls[f.name]);
    st.urls[f.name] = URL.createObjectURL(f); probeDur(f.name); n++;
  }
  if (!n) { toast(tr('t_noMedia')); return; }
  const refs = st.doc ? new Set([...st.doc.video, ...st.doc.audio].map((x) => base(x.file))) : new Set();
  toast(tr('t_bound', n, [...files].filter((f) => refs.has(f.name)).length));
  renderTimeline(); renderInspector(true);
}

// ---------- modal ----------
let modalMode = 'import';
function openModal(mode, titleKey, text) {
  modalMode = mode; $('#modalTitle').textContent = tr(titleKey); $('#modalErr').textContent = '';
  const ta = $('#modalText'); ta.value = text || ''; ta.readOnly = mode !== 'import';
  $('#modalOk').textContent = tr(mode === 'import' ? 'm_importBtn' : 'm_copyBtn');
  $('#modalFileLbl').hidden = mode !== 'import';
  $('#modalDl').hidden = mode !== 'export';
  $('#modal').hidden = false; ta.focus(); if (mode !== 'import') ta.select();
}
function closeModal() { $('#modal').hidden = true; }
function importText(txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { $('#modalErr').textContent = tr('m_bad', e.message); return false; }
  if (d && d.doc && !d.video) d = d.doc;
  if (!d || typeof d !== 'object' || (!Array.isArray(d.video) && !Array.isArray(d.text) && !Array.isArray(d.audio))) { $('#modalErr').textContent = tr('m_noArrays'); return false; }
  setDoc(d, tr('l_import')); closeModal(); toast(tr('t_imported')); return true;
}

// ---------- events ----------
$('#btnLang').addEventListener('click', () => {
  LANG = LANG === 'en' ? 'zh' : 'en';
  try { localStorage.setItem('cutboard-lang', LANG); } catch (e) {}
  applyI18n(); renderAll(); renderInspector(true); renderLog(); renderMagnet(); if (!$('#wiz').hidden) renderWiz();
});
$('#btnGuide').addEventListener('click', () => $('#guide').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
$('#flow').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-act]'); if (!b || !st.doc) return;
  const k = b.dataset.k, act = b.dataset.act;
  if (act === 'cmd') { st.cmdOpen = st.cmdOpen === k ? null : k; renderFlow(); renderCmd(); }
  else if (act === 'mark') {
    st.renders[k] = { hash: layerHash(st.doc, k), at: Date.now(), by: 'person' };
    renderFlow(); saveRenders(); logChange(tr('l_mark', tr('N_' + k).toLowerCase()), k);
  } else if (act === 'png') exportTextPNG();
  else if (act === 'dirty') copy(dirtyScript());
  else if (act === 'jianying' || act === 'render') startJob(act);
  else if (act === 'sh') { try { await saveFile('render.sh', dirtyScript()); } catch (err) { toast(tr('t_noDl', err.code || err.message || tr('t_cancelled'))); } }
});
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(tr('t_copied')); }
  catch (e) { openModal('copy', 'm_copy', text); }
}
$('#btnCopyCmd').addEventListener('click', () => copy($('#cmdText').textContent));
$('#btnPlay').addEventListener('click', () => (st.playing ? pause() : play()));
$('#btnBack').addEventListener('click', () => st.doc && seek(st.t - 1 / st.doc.fps));
$('#btnFwd').addEventListener('click', () => st.doc && seek(st.t + 1 / st.doc.fps));
$('#zoom').addEventListener('input', (e) => { if (!st.doc) return; st.pps = +e.target.value; renderTimeline(); });
$('#btnFit').addEventListener('click', () => { if (!st.doc) return; fit(); renderTimeline(); });
document.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => addItem(b.dataset.add)));
$('#btnSplit').addEventListener('click', splitSel);
$('#btnDel').addEventListener('click', () => (st.sel ? removeSel() : toast(tr('t_selectFirst'))));
$('#btnUndo').addEventListener('click', undo);
$('#mediaIn').addEventListener('change', (e) => { bindFiles(e.target.files); e.target.value = ''; });
$('#btnImport').addEventListener('click', () => openModal('import', 'm_import', ''));
$('#btnImport2').addEventListener('click', () => openModal('import', 'm_import', ''));
$('#btnExport').addEventListener('click', () => { if (st.doc) openModal('export', 'm_export', JSON.stringify(st.doc, null, 2)); });
$('#modalCancel').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) closeModal(); });
$('#modalOk').addEventListener('click', () => {
  if (modalMode === 'import') { importText($('#modalText').value); return; }
  const txt = $('#modalText').value;
  navigator.clipboard.writeText(txt).then(() => { toast(tr('t_copied')); closeModal(); }, () => { $('#modalText').select(); $('#modalErr').textContent = tr('m_noClip'); });
});
$('#modalDl').addEventListener('click', async () => { try { await saveFile('timeline.json', $('#modalText').value); } catch (err) { $('#modalErr').textContent = tr('t_noDl', err.code || err.message || tr('t_cancelled')); } });
$('#jsonIn').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { $('#modalText').value = t; importText(t); }); e.target.value = ''; });
$('#btnSample').addEventListener('click', async () => { try { const r = await fetch('examples/sample-timeline.json'); setDoc(await r.json(), tr('l_sample')); } catch (e) { toast(tr('t_sampleFail')); setDoc({ title: tr('untitled') }, tr('l_blank')); } });
$('#btnBlank').addEventListener('click', () => setDoc({ title: tr('untitled') }, tr('l_blank')));
$('#projTitle').addEventListener('change', (e) => { if (!st.doc) return; const before = JSON.stringify(st.doc); st.doc.title = e.target.value.trim() || tr('untitled'); commit(before, tr('l_rename', st.doc.title), 'all'); });

$('#inspector').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  if (b.dataset.act === 'desel') select(null); else if (b.dataset.act === 'del') removeSel(); else if (b.dataset.act === 'split') splitSel(); else if (b.dataset.act === 'ask') askAbout();
});
$('#inspector').addEventListener('input', (e) => {
  const k = e.target.dataset.k; if (!k || !st.doc) return;
  const f = st.sel && find(st.sel), obj = f ? f.it : st.doc;
  if (!st.editBefore) st.editBefore = JSON.stringify(st.doc);
  let v = e.target.value;
  if (e.target.dataset.t === 'num') { v = parseFloat(v); if (!Number.isFinite(v)) return; }
  obj[k] = v; if (k === 'pos') delete obj.y; fixItem(f);
  renderTimeline(); renderFlow(); renderCmd();
  const label = tr('f_' + k).toLowerCase();
  clearTimeout(st.editTimer);
  st.editTimer = setTimeout(() => { const b = st.editBefore; st.editBefore = null; if (b && b !== JSON.stringify(st.doc)) commit(b, tr('l_edit', f ? name(f.it) : tr('project'), label), f ? f.k : 'all'); }, 700);
});

const tl = $('#tl');
// Zoom: trackpad pinch (arrives as ctrl+wheel) or mouse wheel; horizontal swipes keep scrolling. Anchored at the pointer.
let zoomQ = null;
tl.addEventListener('wheel', (e) => {
  if (!st.doc) return;
  if (!e.ctrlKey && !e.metaKey) return; // pinch (ctrl+wheel) or ⌘+wheel zooms; a plain wheel scrolls as usual
  e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
  const rect = tl.getBoundingClientRect(), px = e.clientX - rect.left;
  if (!zoomQ) zoomQ = { f: 1, px };
  zoomQ.f *= Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0025)); zoomQ.px = px;
  if (zoomQ.raf) return;
  zoomQ.raf = requestAnimationFrame(() => {
    const q = zoomQ; zoomQ = null;
    const t = (q.px + tl.scrollLeft - HEAD) / st.pps;
    const pps = clamp(st.pps * q.f, 4, 400);
    if (Math.abs(pps - st.pps) < 0.01) return;
    st.pps = pps; $('#zoom').value = Math.round(pps); renderTimeline();
    tl.scrollLeft = Math.max(0, t * pps + HEAD - q.px);
  });
}, { passive: false });
function seekFromX(e) { const inner = tl.querySelector('.tl-inner'); if (!inner) return; const x = e.clientX - inner.getBoundingClientRect().left - HEAD; seek(x / st.pps); }
tl.addEventListener('pointerdown', (e) => {
  if (!st.doc) return;
  const b = e.target.closest('.blk');
  if (b) {
    const f = find(b.dataset.id); if (!f) return;
    if (st.sel !== f.it.id) select(f.it.id);
    const mode = e.target.classList.contains('h-l') ? 'l' : e.target.classList.contains('h-r') ? 'r' : 'm';
    st.drag = { id: f.it.id, k: f.k, mode, x0: e.clientX, orig: clone(f.it), before: JSON.stringify(st.doc), el: b, moved: false };
    try { b.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault(); return;
  }
  if (e.target.closest('.tl-lane')) { st.scrub = true; seekFromX(e); try { tl.setPointerCapture(e.pointerId); } catch (err) {} }
});
window.addEventListener('pointermove', (e) => {
  if (st.drag) {
    const g = st.drag, f = find(g.id); if (!f) return;
    const it = f.it, o = g.orig, media = g.k !== 'text', dt = (e.clientX - g.x0) / st.pps;
    if (Math.abs(e.clientX - g.x0) > 2) g.moved = true;
    if (!g.moved) return;
    if (g.mode === 'm') it.start = r3(snapMove(Math.max(0, o.start + dt), dur(o), g.id));
    else if (g.mode === 'r') { const nd = Math.max(0.2, snapPt(end(o) + dt, g.id) - o.start); if (media) it.out = r3(o.in + nd); else it.dur = r3(nd); }
    else {
      let ns = snapPt(o.start + dt, g.id); ns = Math.min(ns, end(o) - 0.2); if (media) ns = Math.max(ns, o.start - o.in); ns = Math.max(0, ns);
      const d2 = ns - o.start; it.start = r3(ns); if (media) it.in = r3(o.in + d2); else it.dur = r3(dur(o) - d2);
    }
    g.el.style.left = (it.start * st.pps).toFixed(1) + 'px'; g.el.style.width = Math.max(4, dur(it) * st.pps).toFixed(1) + 'px';
    refreshInspectorValues(); renderFlow();
  } else if (st.scrub) seekFromX(e);
});
window.addEventListener('pointerup', () => {
  if (st.drag) {
    const g = st.drag; st.drag = null;
    if (g.moved) {
      const f = find(g.id);
      if (f && g.mode === 'm') st.moved = { id: g.id, dir: Math.sign(f.it.start - g.orig.start) };
      if (f) commit(g.before, g.mode === 'm' ? tr('l_move', name(f.it), fmtTC(f.it.start, st.doc.fps)) : tr('l_trim', name(f.it), r3(dur(f.it))), g.k);
    }
    if (st.queued) { const q = st.queued; st.queued = null; applyRemote(q); }
  }
  st.scrub = false;
});
window.addEventListener('keydown', (e) => {
  if (!st.doc || e.target.matches('input,textarea,select') || !$('#modal').hidden || !$('#libModal').hidden) return;
  if (e.code === 'Space') { e.preventDefault(); st.playing ? pause() : play(); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { if (st.sel) { e.preventDefault(); removeSel(); } }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(st.t - (e.shiftKey ? 1 : 1 / st.doc.fps)); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); seek(st.t + (e.shiftKey ? 1 : 1 / st.doc.fps)); }
  else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  else if (e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); splitSel(); }
  else if (e.key === 'Escape') select(null);
});
const hasFiles = (e) => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
window.addEventListener('dragover', (e) => { e.preventDefault(); if (hasFiles(e) && $('#wiz').hidden) $('#dropHint').hidden = false; });
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('#dropHint').hidden = true; });
window.addEventListener('drop', (e) => {
  e.preventDefault(); const files = [...((e.dataTransfer && e.dataTransfer.files) || [])]; if (!files.length) return;
  $('#dropHint').hidden = true;
  if (files.some(isPicFile) && !files.some((f) => /\.json$/i.test(f.name))) { if ($('#wiz').hidden) openWiz(files); else addFiles(files); return; }
  const json = files.find((f) => /\.json$/i.test(f.name));
  if (json) { json.text().then((t) => { openModal('import', 'm_import', t); importText(t); }); return; }
  bindFiles(files);
});

// ---------- settings (per viewer, this computer) ----------
const ARTIFACT_URL = location.origin; // this board, served by server/server.js
const SKEY = 'cutboard-settings';
// With the server, settings live in workspace/prefs.json (loaded in boot); without it, in localStorage.
const OLD_SKILL_DIR = '~/.claude/skills/jianying-cut'; // the default before the board used the repo's own copy (set in boot)
const SET = Object.assign({ ai: 'codex', runner: 'auto', claudeWhere: 'inside', skillDir: OLD_SKILL_DIR, py: '~/.local/share/jianying-cut/venv/bin/python' },
  window.lcb ? {} : (() => { try { return JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { return {}; } })());
function saveSet() {
  if (window.lcb) { window.lcb.savePrefs(SET).catch(() => {}); return; }
  try { localStorage.setItem(SKEY, JSON.stringify(SET)); } catch (e) {}
}
const AI_NAME = { codex: 'Codex', claude: 'Claude Code', gpt: 'GPT' };
// Model per provider, chosen in Settings; '' = the tool's own default.
const MODEL_SUGGEST = { claude: ['opus', 'sonnet', 'haiku'], codex: [], gpt: ['gpt-5'] };
const aiModel = () => ((SET.models || {})[SET.ai] || '');
const aiName = () => (AI_NAME[SET.ai] || 'AI') + (aiModel() ? ' · ' + aiModel() : '');
const canLocal = () => !!(st.desk && st.desk.fs && st.desk.childProcess);
const appMode = () => canLocal();
const VIDEO_RE = /\.(mp4|mov|m4v|mkv|avi|mts|webm|insv)$/i;
const IMAGE_RE = /\.(jpe?g|png|webp|gif|bmp|tiff?|heic|heif)$/i; // a photo is a clip with no length of its own
const IMAGE_SEC = 4;
const isImg = (f) => IMAGE_RE.test(str(f));
const isPicFile = (f) => VIDEO_RE.test(f.name) || IMAGE_RE.test(f.name) || /^(video|image)\//.test(f.type);
const slug = (t) => str(t).replace(/[\/\\:*?"<>|\n]/g, '_').trim().slice(0, 60) || 'project';
async function home() { if (!st.home) st.home = await st.desk.os.homedir(); return st.home; }
async function xp(p) { p = str(p).trim(); return p.startsWith('~/') ? (await home()) + p.slice(1) : p; }
function lastJson(out) { const ln = str(out).trim().split('\n').reverse().find((l) => l.trim().startsWith('{')); try { return ln ? JSON.parse(ln) : {}; } catch (e) { return {}; } }

// ---------- running local tools (desktop app only) ----------
function run(cmd, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    let out = '', err = '';
    let p;
    try { p = st.desk.childProcess.spawn('/bin/zsh', ['-lc', cmd], opts.cwd ? { cwd: opts.cwd } : {}); }
    catch (e) { resolve({ code: -1, out, err: str(e && e.message) }); return; }
    p.stdout.on('data', (c) => { out += c; if (!opts.quiet) jobLog(c); });
    p.stderr.on('data', (c) => { err += c; if (!opts.quiet) jobLog(c); });
    p.on('error', (e) => resolve({ code: -1, out, err: err + str(e && e.message) }));
    p.on('close', (code) => resolve({ code, out, err }));
  });
}
async function must(cmd, opts) {
  const r = await run(cmd, opts);
  if (r.code !== 0) {
    const tail = (r.err || r.out).trim().split('\n').slice(-4).join('\n');
    jobLog(tail);
    throw new Error(((opts && opts.what) || 'command') + ': ' + tail.split('\n').pop());
  }
  return r;
}

// ---------- jobs: rough cut, 剪映 draft, render ----------
st.job = null; st.jobLog = []; st.setup = null;
function jobLog(s) {
  const lines = str(s).split(/\r?\n|\r/).map((l) => l.trimEnd()).filter(Boolean);
  if (!lines.length) return;
  st.jobLog.push(...lines); if (st.jobLog.length > 300) st.jobLog = st.jobLog.slice(-300);
  const pre = $('#jobLog'); pre.textContent = st.jobLog.join('\n'); pre.scrollTop = pre.scrollHeight;
}
async function setJob(patch) {
  st.job = Object.assign({}, st.job || {}, patch, { updatedAt: Date.now() });
  renderJob();
  if (st.db) { try { await st.db.doc('project/job').set(clone(st.job)); } catch (e) {} }
  else if (window.lcb) saveLocal();
}
function step(key) {
  jobLog('▸ ' + tr(key));
  const steps = (st.job && st.job.steps) || [];
  if (!steps.includes(key)) steps.push(key);
  setJob({ steps, cur: steps.indexOf(key), message: '' });
}
function stepsFor(action) {
  if (action === 'render') { const d = st.doc; return [].concat(d.text.length ? ['st_textpng'] : [], d.video.length ? ['st_vlayer'] : [], audioItems(d).length ? ['st_alayer'] : [], ['st_final']); }
  if (action === 'jianying') return ['st_draft'];
  const s = st.setup || {}, S = PLAN.flags(s);
  return ['st_import'].concat(S.speech ? ['st_transcribe'] : [], S.visual ? ['st_visual'] : [], s.template && s.template.path ? ['st_tpl'] : [], S.music ? ['st_bgm'] : [], ['st_proxy', 'st_plan', 'st_layout'], S.subs && S.sublang !== 'orig' ? ['st_translate'] : []);
}
const mmss = (ms) => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function renderJob() {
  const j = st.job, box = $('#prog'), badge = $('#busyBadge');
  const running = !!(j && j.status === 'running');
  badge.hidden = !(running && j.action === 'rough_cut'); $('#busyText').textContent = tr('busy', aiName());
  // The job lives in a small chip in the top bar; its steps open as a panel under it.
  const chip = $('#jobChip');
  if (!j || !j.action || j.hidden) { box.hidden = true; chip.hidden = true; st.progOpen = false; return; }
  const stopped = j.status === 'error' || j.status === 'interrupted';
  const key = (j.at || 0) + ':' + j.status;
  if (stopped && st.progAuto !== key) { st.progAuto = key; st.progOpen = true; } // a stopped job opens once, so Retry/Continue is in view
  chip.hidden = false; chip.className = 'jobchip s-' + (stopped ? 'error' : j.status);
  const nSteps = (j.steps || []).length, cur = Math.min(j.cur || 0, Math.max(0, nSteps - 1));
  $('#jobChipText').textContent = j.status === 'running' && nSteps ? (cur + 1) + '/' + nSteps + ' ' + tr(j.steps[cur]) : j.status === 'done' ? tr('p_done_' + j.action) : j.status === 'error' ? tr('p_err') : j.status === 'interrupted' ? tr('p_int') : tr('p_' + j.action, aiName());
  chip.setAttribute('aria-expanded', String(!!st.progOpen));
  box.hidden = !st.progOpen;
  box.className = 'card prog s-' + (stopped ? 'error' : j.status);
  $('#progTitle').textContent = j.status === 'done' ? tr('p_done_' + j.action) : j.status === 'error' ? tr('p_err') : j.status === 'interrupted' ? tr('p_int') : tr('p_' + j.action, aiName());
  $('#progTime').textContent = mmss((j.status === 'running' ? Date.now() : (j.updatedAt || Date.now())) - (j.at || Date.now()));
  const ol = $('#progSteps'); ol.textContent = '';
  (j.steps || []).forEach((k, i) => {
    const li = document.createElement('li');
    const state = j.status === 'done' || i < j.cur ? 'done' : i === j.cur ? (stopped ? 'err' : 'now') : 'todo';
    li.className = 'ps ps-' + state;
    const ic = document.createElement('span'); ic.className = 'ps-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = state === 'done' ? '✓' : state === 'err' ? '!' : '';
    const tx = document.createElement('span'); tx.className = 'ps-tx'; tx.textContent = tr(k);
    li.append(ic, tx);
    if (state === 'now' && k === 'st_plan') { const h = document.createElement('small'); h.textContent = tr('p_planHint'); li.append(h); }
    ol.append(li);
  });
  $('#progMsg').textContent = j.message || '';
  $('#progRetry').hidden = !stopped;
  $('#progRetry').textContent = tr(j.action === 'rough_cut' ? 'p_continue' : 'retry');
  $('#progClose').hidden = j.status === 'running';
}
setInterval(() => { if (st.job && st.job.status === 'running') renderJob(); }, 1000);
async function saveSetup() {
  if (st.db && st.setup) { try { await st.db.doc('project/setup').set(clone(st.setup)); } catch (e) {} }
  else if (window.lcb) { saveLocal(); }
  else { try { localStorage.setItem('cutboard-setup', JSON.stringify(st.setup)); } catch (e) {} }
}
async function startJob(action, resume) {
  if (st.job && st.job.status === 'running') { toast(tr('t_busy')); return; }
  if (action !== 'rough_cut' && !st.doc) { toast(tr('e_noDoc')); return; }
  if (!appMode()) { toast(tr('w_noServer')); return; }
  st.jobLog = []; $('#jobLog').textContent = '';
  await setJob({ id: uid('j'), action, runner: 'app', status: 'running', at: Date.now(), message: '', result: null, hidden: false, steps: stepsFor(action), cur: 0 });
  logChange(tr('l_job', tr('j_' + action)), 'all');
  try {
    if (action === 'rough_cut') await roughCutApp(!!resume);
    else if (action === 'jianying') await jianyingApp();
    else if (action === 'render') await renderApp();
  } catch (e) { await setJob({ status: 'error', message: str(e && e.message) || '?' }); }
}
async function workDir() {
  if (st.setup && st.setup.work) return st.setup.work;
  return window.lcb ? workspaceWork() : (await home()) + '/Movies/剪辑台/' + slug(st.doc ? st.doc.title : 'project');
}
async function makeProxies(paths, work) {
  await st.desk.fs.mkdir(work + '/proxy', { recursive: true });
  for (const p of paths) {
    if (!VIDEO_RE.test(p)) continue;
    const out = work + '/proxy/' + base(p).replace(/\.[^.]+$/, '') + '.mp4';
    if (await st.desk.fs.exists(out)) continue;
    // write to .part and rename when done, so a stopped FFmpeg never leaves a half file that looks finished
    const part = out + '.part';
    await must('ffmpeg -v error -y -i ' + sh(p) + ' -vf scale=-2:480 -c:v libx264 -preset veryfast -crf 30 -c:a aac -b:a 96k -f mp4 ' + sh(part) + ' && mv -f ' + sh(part) + ' ' + sh(out), { what: tr('st_proxy'), quiet: true });
  }
}
async function bindLocalMedia() {
  if (!canLocal() || !st.doc) return;
  const fs = st.desk.fs, work = st.setup && st.setup.work, seen = new Set();
  let n = 0;
  for (const it of [...st.doc.video, ...st.doc.audio]) {
    const key = base(it.file);
    if (!key || seen.has(key) || (st.urls[key] && st.urls[key].startsWith('blob:'))) continue;
    seen.add(key);
    let p = null;
    try {
      if (work && VIDEO_RE.test(key)) { const px = work + '/proxy/' + key.replace(/\.[^.]+$/, '') + '.mp4'; if (await fs.exists(px)) p = px; }
      if (!p && it.file.startsWith('/') && (await fs.exists(it.file))) p = it.file;
      if (!p) continue;
      if (window.lcb) { st.urls[key] = window.lcb.mediaUrl(p); probeDur(key); n++; continue; }
      const u8 = await fs.readFile(p);
      const type = /\.mp3$/i.test(p) ? 'audio/mpeg' : /\.wav$/i.test(p) ? 'audio/wav' : /\.(m4a|aac)$/i.test(p) ? 'audio/mp4' : 'video/mp4';
      st.urls[key] = URL.createObjectURL(new Blob([u8], { type })); probeDur(key); n++;
    } catch (e) { /* preview is optional */ }
  }
  if (n) { renderTimeline(); renderInspector(true); }
}
async function autoBind() {
  if (!canLocal() || !st.doc) return;
  try { if ((await st.desk.permissions.state('full-access')) === 'granted') bindLocalMedia(); } catch (e) {}
}
function summarizeTemplate(sc) {
  if (!sc.length) return '';
  const d = sc.map((x) => x.end - x.start).sort((a, b) => a - b);
  const tot = d.reduce((a, b) => a + b, 0), med = d[Math.floor(d.length / 2)];
  const mot = sc.reduce((a, x) => a + (x.motion || 0), 0) / sc.length;
  return 'Reference video: ' + sc.length + ' shots in ' + tot.toFixed(1) + ' s, median shot ' + med.toFixed(2) + ' s, average shot ' + (tot / sc.length).toFixed(2) + ' s, motion level ' + mot.toFixed(2) + ' (0-1). Match this pace.';
}
async function planWithClaude(s, S, work, bgmTable, tplNote) {
  if (!st.sample) throw new Error(tr('e_noSample'));
  const fs = st.desk.fs, sk = await xp(SET.skillDir);
  await loadClips();
  const rd = async (p, n) => { try { return (await fs.readFile(p, 'utf8')).slice(0, n); } catch (e) { return ''; } };
  const preset = PLAN.rulesText(s);
  const transcript = S.speech ? await rd(work + '/transcript.md', 60000) : '';
  const scenes = S.visual ? await rd(work + '/scenes.md', 40000) : '';
  const images = [];
  if (S.visual && st.sLim && st.sLim.images) {
    const max = Math.min(st.sLim.images.maxCount || 4, 6);
    const dirs = [work + '/sheets'].concat(s.template && s.template.path ? [work + '/template/sheets'] : []);
    for (const dir of dirs) {
      const ents = (await fs.readdir(dir).catch(() => [])).filter((e) => /\.jpg$/i.test(e.name)).sort((a, b) => (a.name < b.name ? -1 : 1));
      for (const e of ents) { if (images.length >= max) break; images.push(new Blob([await fs.readFile(dir + '/' + e.name)], { type: 'image/jpeg' })); }
    }
  }
  const need = PLAN.needLines(s, { tplNote: tplNote ? tplNote + (images.length ? '（最后几张拼图是参考视频）' : '') : '' });
  const prompt = [
    '你是视频剪辑师，为「分层剪辑台」做一版粗剪方案。只输出一个 JSON 对象（cutlist），不要任何解释。',
    '## 需求\n' + need.join('\n'),
    '## 风格规则\n' + preset,
    '## cutlist 格式（只写这些；音量、淡入淡出、去停顿、字幕样式、卡点由程序设置，不要写）\n{"clips":[{"lines":[起始编号,结束编号],"why":"…"} 或 {"scene":"S12","beats":4,"why":"…"} 或 {"src":"素材绝对路径","in":秒,"out":秒,"why":"…"}],\n "subtitle_overrides":{"编号":"改正后的字"}, "drop_subtitles":[编号],\n "texts":[{"text":"标题","start":0,"end":3,"y":0.72,"size":11,"why":"…"}],\n "music":[{"src":"曲库里的绝对路径","why":"…"}]}\n规则：clips 按成片顺序；每个 clip、text、music 都要有 why（一句中文，≤24 字，说明为什么这样选）；lines 编号来自转写表，scene 编号来自画面表；没有合适的音乐就不写 music。',
    '## 素材（来自 workspace/videos.json：id | 路径 | 时长 | 分辨率 | 声音 | about。about 是一句话说明，挑片段时优先参考；标了“不要用”的素材不要选）\n' + s.media.map((m) => { const c = clipFor(m.path); return c ? clipLine(c) : m.path; }).join('\n'),
    transcript ? '## 转写表\n' + transcript : '',
    scenes ? '## 画面表（附缩略图拼图，每格标了编号）\n' + scenes : '',
    bgmTable ? '## 曲库\n' + bgmTable : '',
  ].filter(Boolean).join('\n\n');
  jobLog('  prompt: ' + prompt.length + ' chars (transcript ' + transcript.length + ', scenes ' + scenes.length + ', preset ' + preset.length + ', clips ' + s.media.length + ')');
  const opts = { modelTier: 'default' };
  if (images.length) opts.images = images;
  let cut;
  try { cut = await st.sample.json(prompt, opts); }
  catch (e) { throw new Error(aiErr(e)); }
  if (!cut || !Array.isArray(cut.clips) || !cut.clips.length) throw new Error(tr('e_badPlan'));
  return cut;
}
// resume: skip the slow steps whose results are already in the work folder (Continue after an interruption).
// Subtitle language: ask the AI to translate only the subtitle lines that made it into the cut.
// Answers are kept in work/translations.json (source text -> {zh, en}) so a re-run costs nothing.
async function translateSubs(tl, mode, work) {
  const fs = st.desk.fs, file = work + '/translations.json', keys = mode === 'bi' ? ['zh', 'en'] : [mode];
  let cache = {};
  try { cache = JSON.parse(await fs.readFile(file, 'utf8')); } catch (e) {}
  const items = tl.text.filter((x) => x.kind === 'subtitle' && x.text);
  const todo = [...new Set(items.map((x) => x.text))].filter((tx) => !keys.every((k) => cache[tx] && cache[tx][k]));
  const NAME = { zh: '简体中文', en: 'English' };
  for (let i = 0; i < todo.length; i += 100) {
    const part = todo.slice(i, i + 100);
    const prompt = '把下面的字幕逐条翻译。每条给出 ' + keys.map((k) => '"' + k + '"（' + NAME[k] + '）').join(' 和 ') + '；原文已经是该语言就原样返回。译文口语、简短，适合做字幕。只输出 JSON 数组：[{"i":编号,' + keys.map((k) => '"' + k + '":"…"').join(',') + '}]\n' + part.map((tx, j) => (j + 1) + '|' + tx).join('\n');
    let out;
    try { out = await st.sample.json(prompt, { modelTier: 'default' }); } catch (e) { throw new Error(aiErr(e)); }
    for (const r of Array.isArray(out) ? out : []) { const tx = part[(r && r.i) - 1]; if (tx) cache[tx] = Object.assign(cache[tx] || {}, r); }
  }
  try { await fs.writeFile(file, JSON.stringify(cache, null, 1), 'utf8'); } catch (e) {}
  let miss = 0;
  for (const x of items) {
    const c = cache[x.text] || {};
    if (!keys.every((k) => c[k])) { miss++; continue; } // no translation came back: keep the original
    x.text = keys.map((k) => c[k]).join('\n');
    if (mode === 'bi') x.size = Math.round(x.size * 0.85);
  }
  jobLog('  ' + items.length + ' subtitles' + (miss ? ', ' + miss + ' left as spoken' : ''));
}
async function roughCutApp(resume) {
  const s = st.setup;
  if (!s || !s.media || !s.media.length) throw new Error(tr('e_noMedia'));
  step('st_import');
  await Promise.all((st.uploads || []).map((m) => m.promise));
  for (const m of s.media) { const up = (st.uploads || []).find((u) => u.name === m.name); if (up && up.path) m.path = up.path; }
  if (st.doc) for (const v of st.doc.video) { const m = s.media.find((x) => x.name === v.file); if (m && m.path) v.file = m.path; }
  saveSetup();
  const fs = st.desk.fs, py = await xp(SET.py), sk = await xp(SET.skillDir);
  if (!(await fs.exists(py))) throw new Error(tr('e_noPy'));
  if (!(await fs.exists(sk + '/scripts/build_draft.py'))) throw new Error(tr('e_noSkill'));
  const paths = s.media.map((m) => m.path).filter(Boolean);
  const work = await workspaceWork();
  await fs.mkdir(work, { recursive: true });
  s.work = work; saveSetup(); setJob({ work });
  const S = PLAN.flags(s), files = paths.map(sh).join(' '), PY = sh(py) + ' ', SC = (n) => sh(sk + '/scripts/' + n) + ' ';
  // the scripts write their JSON once, at the end, so a file that exists is a finished result
  const have = async (f) => { if (!resume || !(await fs.exists(work + '/' + f))) return false; jobLog('  ' + tr('p_skip', f)); return true; };
  // only the clips with someone talking are transcribed (the wizard marks them); none = nothing to transcribe
  const talk = s.media.filter((m) => m.path && m.speech !== false && !isImg(m.path)).map((m) => sh(m.path)).join(' ');
  if (S.speech && talk) { step('st_transcribe'); if (!(await have('transcript.json'))) await must(PY + SC('transcribe.py') + talk + ' --lang ' + S.lang + ' -o ' + sh(work), { what: tr('st_transcribe'), quiet: true }); }
  else if (S.speech) jobLog('  ' + tr('sp_off'));
  if (S.visual) { step('st_visual'); if (!(await have('scenes.json'))) await must(PY + SC('analyze_visual.py') + files + ' -o ' + sh(work) + (S.beat ? ' --max-shot 2' : ''), { what: tr('st_visual'), quiet: true }); }
  let tplNote = '';
  if (s.template && s.template.path) {
    step('st_tpl');
    if (!(await have('template/scenes.json'))) await must(PY + SC('analyze_visual.py') + sh(s.template.path) + ' -o ' + sh(work + '/template') + ' --per-sheet 30', { what: tr('st_tpl'), quiet: true });
    try { tplNote = summarizeTemplate(JSON.parse(await fs.readFile(work + '/template/scenes.json', 'utf8'))); } catch (e) {}
  }
  let bgmTable = '';
  if (S.music) {
    step('st_bgm');
    const r = await run(PY + SC('bgm.py') + 'index', { quiet: true });
    try { const idx = JSON.parse(await fs.readFile((await home()) + '/Music/剪辑BGM/bgm_index.json', 'utf8')); bgmTable = idx.map((x) => x.path + ' | ' + (x.tags || []).join('/') + ' | ' + Math.round(x.tempo) + ' BPM | ' + Math.round(x.duration) + ' s | 能量' + (x.energy_level || '')).join('\n'); } catch (e) { bgmTable = r.out.slice(0, 4000); }
  }
  step('st_proxy'); await makeProxies(paths, work);
  step('st_plan');
  const cut = (await have('cutlist.json')) ? JSON.parse(await fs.readFile(work + '/cutlist.json', 'utf8')) : await planWithClaude(s, S, work, bgmTable, tplNote);
  cut.draft_name = slug(s.title);
  const canvas = { '9:16': { width: 1080, height: 1920, fps: 30 }, '16:9': { width: 1920, height: 1080, fps: 30 } }[s.aspect];
  if (canvas) cut.canvas = canvas; else delete cut.canvas;
  PLAN.applyDefaults(cut, s);
  await fs.writeFile(work + '/cutlist.json', JSON.stringify(cut, null, 1), 'utf8');
  step('st_layout');
  const r = await must(PY + SC('build_draft.py') + sh(work + '/cutlist.json') + ' --plan-only --timeline-out ' + sh(work + '/timeline.json'), { what: tr('st_layout'), quiet: true });
  const res = lastJson(r.out);
  const tl = JSON.parse(await fs.readFile(work + '/timeline.json', 'utf8'));
  tl.title = s.title;
  if (S.subs && S.sublang !== 'orig') { step('st_translate'); await translateSubs(tl, S.sublang, work); }
  await loadClips(); aboutLabels(tl);
  setDoc(tl, tr('l_rough'), 'claude');
  await bindLocalMedia();
  await setJob({ status: 'done', message: tr('m_roughDone', res.duration, res.clips) + (res.warnings && res.warnings.length ? ' · ' + res.warnings.join('；') : '') });
  st.chat.push({ role: 'assistant', content: tr('c_hello', res.duration, res.clips) });
  setDrawer(true); renderClaude();
}
async function jianyingApp() {
  const fs = st.desk.fs, py = await xp(SET.py), sk = await xp(SET.skillDir), work = await workDir();
  if (!(await fs.exists(py)) || !(await fs.exists(sk + '/scripts/timeline_to_draft.py'))) throw new Error(tr('e_noSkill'));
  if (!(await fs.exists((await home()) + '/Movies/JianyingPro/User Data/Projects/com.lveditor.draft'))) throw new Error(tr('e_noJianying'));
  await fs.mkdir(work, { recursive: true });
  const p = work + '/timeline_board.json';
  await fs.writeFile(p, JSON.stringify(st.doc), 'utf8');
  step('st_draft');
  const r = await must(sh(py) + ' ' + sh(sk + '/scripts/timeline_to_draft.py') + ' ' + sh(p) + ' --name ' + sh(slug(st.doc.title) + '_剪辑台'), { what: tr('st_draft'), quiet: true });
  const res = lastJson(r.out);
  await setJob({ status: 'done', result: res, message: tr('m_draftDone', res.name || '') + (res.missing && res.missing.length ? ' · ' + tr('m_missing', res.missing.length) : '') });
  logChange(tr('m_draftDone', res.name || ''), 'final');
}
async function renderApp() {
  const d = st.doc, fs = st.desk.fs, work = await workDir();
  await fs.mkdir(work + '/layers/text', { recursive: true }); await fs.mkdir(work + '/out', { recursive: true });
  if (d.text.length) { step('st_textpng'); for (const x of d.text) await fs.writeFile(work + '/' + pngPath(x), new Uint8Array(await (await textPNG(x)).arrayBuffer())); }
  if (d.video.length) { step('st_vlayer'); await must(cmdFor('video'), { cwd: work, what: tr('st_vlayer'), quiet: true }); }
  if (audioItems(d).length) { step('st_alayer'); await must(cmdFor('audio'), { cwd: work, what: tr('st_alayer'), quiet: true }); }
  step('st_final'); await must(cmdFor('final'), { cwd: work, what: tr('st_final'), quiet: true });
  for (const k of LAYERS) st.renders[k] = { hash: layerHash(d, k), at: Date.now(), by: 'app' };
  saveRenders(); renderFlow();
  const outp = work + '/out/final.mp4';
  await setJob({ status: 'done', result: { file: outp }, message: tr('m_renderDone') });
  logChange(tr('m_renderDone'), 'final');
  st.desk.shell.showItemInFolder(outp).catch(() => {});
  offerCleanup();
}

// AI errors the person can fix themselves (not signed in, tool missing) show the server's instructions.
function aiErr(e) {
  const code = String((e && e.code) || '');
  if (/(_login|^no_claude|^no_codex|^no_key)$/.test(code)) return tr('e_aiSetup', str(e.message));
  return tr('c_err', code || '?');
}

// ---------- new project: drop videos, then switch to the project at once ----------
const wz = { media: [], style: null, aspect: '9:16', target: 60, template: null, o: {}, sub: {} };
st.uploads = [];
const fmtMB = (b) => (b / 1048576 >= 1024 ? (b / 1073741824).toFixed(1) + ' GB' : Math.max(0.1, b / 1048576).toFixed(1) + ' MB');
function importFile(f, kind) {
  const m = { name: f.name, size: f.size, url: URL.createObjectURL(f), path: '', progress: 0, state: 'up' };
  st.urls[f.name] = m.url;
  if (window.lcb) {
    m.promise = window.lcb.upload(f, (p) => { m.progress = p; renderWiz(); }, kind)
      .then((r) => { m.path = r.path; m.state = 'ok'; m.mode = 'copy'; renderWiz(); return r.path; })
      .catch((e) => { m.state = 'fail'; renderWiz(); throw e; });
    m.promise.catch(() => {});
  } else { m.state = 'fail'; m.promise = Promise.reject(new Error(tr('w_noServer'))); m.promise.catch(() => {}); }
  st.uploads.push(m);
  return m;
}
function addFiles(files) {
  const vids = [...files].filter(isPicFile);
  const have = new Set(wz.media.map((m) => m.name));
  for (const f of vids) if (!have.has(f.name)) wz.media.push(importFile(f));
  $('#wErr').textContent = ''; renderWiz();
}
// "Use existing files": the OS file dialog gives real paths; nothing is copied.
function addLinked(c) {
  if (wz.media.some((m) => m.name === base(c.abs))) return;
  const m = { name: base(c.abs), size: (c.sizeMB || 0) * 1048576, url: window.lcb.mediaUrl(c.abs), path: c.abs, progress: 1, state: 'ok', mode: c.mode === 'copy' ? 'copy' : 'link', promise: Promise.resolve(c.abs) };
  st.urls[m.name] = m.url;
  wz.media.push(m);
}
$('#wLink').addEventListener('click', async () => {
  if (!window.lcb) { $('#wErr').textContent = tr('w_noServer'); return; }
  try { for (const c of await window.lcb.clips.link()) addLinked(c); $('#wErr').textContent = ''; renderWiz(); }
  catch (e) { $('#wErr').textContent = tr('w_errPick', (e && (e.code || e.message)) || '?'); }
});
// ---------- after the final video: offer to delete the drafts in the workspace ----------
async function offerCleanup() {
  if (!window.lcb) return;
  let p;
  try { p = await window.lcb.cleanup(false, st.project); } catch (e) { return; }
  if (!p.totalBytes) return;
  const ul = $('#cleanList'); ul.textContent = '';
  const row = (t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); };
  if (p.clips.length) row(tr('clean_clips', p.clips.length, fmtMB(p.clips.reduce((s, c) => s + c.bytes, 0))));
  if (p.referenceBytes) row(tr('clean_ref', fmtMB(p.referenceBytes)));
  if (p.workBytes) row(tr('clean_work', fmtMB(p.workBytes)));
  $('#cleanKeep').textContent = tr('clean_keep', p.keep.replace(/^.*\/workspace\//, 'workspace/') + '/final.mp4');
  $('#cleanErr').textContent = ''; $('#cleanModal').hidden = false;
}
$('#cleanKeepBtn').addEventListener('click', () => { $('#cleanModal').hidden = true; });
$('#cleanGo').addEventListener('click', async () => {
  try { const r = await window.lcb.cleanup(true, st.project); $('#cleanModal').hidden = true; toast(tr('clean_done', fmtMB(r.totalBytes))); checkClips(); }
  catch (e) { $('#cleanErr').textContent = tr('clean_fail', (e && (e.code || e.message)) || '?'); }
});
// ---------- clips whose files are gone: tell the person, and let them point at the new location ----------
st.missing = [];
// The clip list (workspace/videos.json) is also what the AI reads to know each clip: id, length, about.
st.clips = [];
async function loadClips() {
  if (!window.lcb) return st.clips;
  try { st.clips = await window.lcb.clips.list(); } catch (e) { /* keep the last list */ }
  return st.clips;
}
const clipFor = (file) => { const f = str(file); return f ? st.clips.find((c) => c.abs === f) || null : null; };
const clipLine = (c) => [c.id, c.abs, (c.durationSec != null ? r3(c.durationSec) + ' s' : '?'), (c.width && c.height ? c.width + 'x' + c.height : ''), c.hasAudio === false ? '无声' : '有声', c.about || '（没写 about）', (c.tags || []).length ? '标签：' + c.tags.join('、') : '', c.keep === false ? '【用户标记：不要用】' : ''].filter(Boolean).join(' | ');
async function checkClips() {
  if (!window.lcb) return;
  st.missing = (await loadClips()).filter((c) => c.missing);
  renderMissing();
  syncAboutLabels();
}
// A picture piece is named by its clip's about, when the clip has one.
function aboutLabels(d) {
  let n = 0;
  for (const v of (d && d.video) || []) { const c = clipFor(v.file), a = c && str(c.about).trim(); if (a && v.label !== a) { v.label = a; n++; } }
  return n;
}
function syncAboutLabels() { if (st.doc && aboutLabels(st.doc)) { save(); renderAll(); renderInspector(true); } }
function renderMissing() {
  $('#missBar').hidden = !st.missing.length;
  $('#missMsg').textContent = tr('miss_msg', st.missing.length);
  const ul = $('#missList'); ul.textContent = '';
  st.missing.forEach((c) => {
    const li = document.createElement('li');
    const nm = document.createElement('code'); nm.textContent = base(c.abs); nm.title = c.abs;
    const where = document.createElement('span'); where.className = 'fpath'; where.textContent = c.abs.replace(/\/[^/]*$/, ''); where.title = c.abs;
    const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = tr('miss_btn');
    b.onclick = () => relinkClip(c);
    li.append(nm, where, b); ul.append(li);
  });
}
function swapPath(from, to) { // the timeline and the new-project setup point at the new file
  let hit = false;
  if (st.doc) for (const it of [...st.doc.video, ...st.doc.audio]) if (it.file === from) { it.file = to; hit = true; }
  if (st.setup && st.setup.media) for (const m of st.setup.media) if (m.path === from) { m.path = to; hit = true; }
  if (hit) { save(); saveSetup(); renderAll(); bindLocalMedia(); }
}
async function relinkClip(c) {
  try {
    const n = await window.lcb.clips.relink(c.id);
    if (!n) return; // cancelled
    swapPath(c.abs, n.abs);
    st.missing = st.missing.filter((x) => x.id !== c.id); renderMissing();
    if (!st.missing.length) $('#missModal').hidden = true;
  } catch (e) { toast(tr('miss_fail', (e && (e.code || e.message)) || '?')); }
}
$('#missBtn').addEventListener('click', () => { renderMissing(); $('#missModal').hidden = false; });
$('#missClose').addEventListener('click', () => { $('#missModal').hidden = true; });
// ---------- clip library: the clip list with what the person (or the AI) writes about each clip ----------
const fmtDur = (sec) => { sec = Math.round(Number(sec) || 0); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, x = sec % 60, p = (n) => String(n).padStart(2, '0'); return (h ? h + ':' + p(m) : m) + ':' + p(x); };
const usedFiles = () => new Set(st.doc ? st.doc.video.map((v) => v.file) : []);
const parseTags = (s) => str(s).split(/[,，、;；]/).map((t) => t.trim()).filter(Boolean);
const saveErr = (e) => (e && (e.code === 'unknown_route' || e.message === 'unknown route') ? tr('e_oldServer') : str((e && (e.code || e.message)) || '?'));
async function saveClip(c, patch, rethrow) {
  try {
    const n = await window.lcb.clips.update(c.id, patch);
    Object.assign(c, n);
    const i = st.clips.findIndex((x) => x.id === c.id); if (i >= 0) st.clips[i] = c;
    renderLibSum();
    if (patch.about != null) syncAboutLabels();
  } catch (e) { if (rethrow) throw Object.assign(new Error(saveErr(e)), { code: '' }); toast(tr('lib_saveFail', saveErr(e))); }
}
function renderLibSum() {
  const used = usedFiles();
  $('#libSum').textContent = st.clips.length ? tr('lib_sum', st.clips.length, st.clips.filter((c) => str(c.about).trim()).length, st.clips.filter((c) => used.has(c.abs)).length) : '';
}
function libRow(c, used) {
  const row = document.createElement('div'); row.className = 'lib-row' + (c.keep === false ? ' off' : ''); row.dataset.id = c.id;
  const top = document.createElement('div'); top.className = 'lib-top';
  const keep = document.createElement('label'); keep.className = 'lib-keep';
  const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = c.keep !== false;
  cb.onchange = () => { row.classList.toggle('off', !cb.checked); saveClip(c, { keep: cb.checked }); };
  keep.append(cb, tr('lib_keep'));
  const nm = document.createElement('code'); nm.textContent = base(c.abs); nm.title = c.abs;
  const meta = document.createElement('span'); meta.className = 'fmeta';
  meta.textContent = [c.kind !== 'image' && c.durationSec != null ? fmtDur(c.durationSec) : '', c.width && c.height ? c.width + '×' + c.height : '', c.kind === 'image' ? '' : c.hasAudio === false ? tr('lib_mute') : c.hasAudio ? tr('lib_sound') : ''].filter(Boolean).join(' · ');
  const sp = document.createElement('span'); sp.className = 'spacer';
  const badge = (cls, key) => { const b = document.createElement('span'); b.className = 'badge ' + cls; b.textContent = tr(key); return b; };
  top.append(keep, nm, meta, sp);
  if (used.has(c.abs)) top.append(badge('used', 'lib_used'));
  if (c.cleaned) top.append(badge('', 'lib_cleaned'));
  else if (c.missing) top.append(badge('lost', 'lib_lost'));
  if (c.kind === 'image') top.append(badge('', 'lib_photo'));
  top.append(badge(c.mode === 'link' ? 'linked' : '', c.mode === 'link' ? 'lib_linkMode' : 'lib_copy'));
  const ai = document.createElement('button'); ai.className = 'mini'; ai.type = 'button'; ai.textContent = tr('lib_aiOne'); ai.dataset.ai = c.id;
  ai.disabled = !!(c.missing || c.cleaned || st.libRun);
  top.append(ai);
  const ab = document.createElement('textarea'); ab.rows = 2; ab.value = c.about || ''; ab.placeholder = tr('lib_aboutPh'); ab.setAttribute('aria-label', 'about ' + base(c.abs));
  ab.onchange = () => saveClip(c, { about: ab.value });
  const tg = document.createElement('input'); tg.className = 'tags'; tg.value = (c.tags || []).join(', '); tg.placeholder = tr('lib_tagsPh'); tg.setAttribute('aria-label', 'tags ' + base(c.abs));
  tg.onchange = () => saveClip(c, { tags: parseTags(tg.value) });
  row.append(top, ab, tg);
  return row;
}
function renderLib() {
  const box = $('#libList'); box.textContent = '';
  const q = str($('#libFind').value).trim().toLowerCase(), hideOff = $('#libHideOff').checked, used = usedFiles();
  const list = st.clips.filter((c) => (!hideOff || c.keep !== false) && (!q || [base(c.abs), c.about, (c.tags || []).join(' ')].join(' ').toLowerCase().includes(q)));
  for (const c of list) box.append(libRow(c, used));
  if (!list.length) { const p = document.createElement('p'); p.className = 'lib-empty'; p.textContent = tr(st.clips.length ? 'lib_noMatch' : 'lib_none'); box.append(p); }
  renderLibSum();
}
async function openLib() {
  $('#libStatus').textContent = window.lcb ? '' : tr('lib_noServer');
  $('#libLink').disabled = $('#libAi').disabled = !window.lcb;
  $('#libModal').hidden = false;
  await loadClips(); renderLib();
}
$('#btnLib').addEventListener('click', openLib);
$('#libClose').addEventListener('click', () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); $('#libModal').hidden = true; });
$('#libFind').addEventListener('input', renderLib);
$('#libHideOff').addEventListener('change', renderLib);
$('#libLink').addEventListener('click', async () => {
  try { const added = await window.lcb.clips.link(); if (added.length) { await loadClips(); renderLib(); } }
  catch (e) { toast(tr('lib_saveFail', (e && (e.code || e.message)) || '?')); }
});
// AI writes the about: it looks at a few frames and the first two minutes of speech.
// Frames and speech are cached in workspace/.cache/clips/<id>-<hash>/, so asking again is quick.
const AI_FRAMES = 4, AI_SPEECH_SEC = 120;
async function clipEvidence(c, say) {
  const fs = st.desk.fs, dur = Number(c.durationSec) || 0;
  const dir = (await window.lcb.workspaceDir()) + '/.cache/clips/' + c.id + '-' + fnv(str(c.mtime) + '|' + str(c.sizeMB));
  await fs.mkdir(dir, { recursive: true });
  say('lib_aiFrames');
  const images = [];
  if (c.kind === 'image') { // a photo is sent as it is (shrunk by FFmpeg: also turns HEIC into JPEG), no frames or speech
    const f = dir + '/photo.jpg';
    if (!(await fs.exists(f))) await must('ffmpeg -v error -y -i ' + sh(c.abs) + ' -frames:v 1 -vf scale=\'min(1280,iw)\':-2 -q:v 3 ' + sh(f), { what: 'ffmpeg', quiet: true });
    return { images: [new Blob([await fs.readFile(f)], { type: 'image/jpeg' })], speech: '' };
  }
  for (let i = 0; i < AI_FRAMES; i++) {
    const f = dir + '/frame' + i + '.jpg';
    if (!(await fs.exists(f))) await must('ffmpeg -v error -y -ss ' + r3(dur * (i + 0.5) / AI_FRAMES) + ' -i ' + sh(c.abs) + ' -frames:v 1 -vf scale=640:-2 -q:v 4 ' + sh(f), { what: 'ffmpeg', quiet: true });
    images.push(new Blob([await fs.readFile(f)], { type: 'image/jpeg' }));
  }
  let speech = '';
  const py = await xp(SET.py), sk = await xp(SET.skillDir);
  if (c.hasAudio !== false && (await fs.exists(py)) && (await fs.exists(sk + '/scripts/transcribe.py'))) {
    try {
      if (!(await fs.exists(dir + '/transcript.json'))) {
        say('lib_aiSpeech');
        await must('ffmpeg -v error -y -t ' + AI_SPEECH_SEC + ' -i ' + sh(c.abs) + ' -vn -ac 1 -ar 16000 ' + sh(dir + '/speech.wav'), { what: 'ffmpeg', quiet: true });
        await must(sh(py) + ' ' + sh(sk + '/scripts/transcribe.py') + ' ' + sh(dir + '/speech.wav') + ' -o ' + sh(dir), { what: tr('st_transcribe'), quiet: true });
      }
      speech = JSON.parse(await fs.readFile(dir + '/transcript.json', 'utf8')).map((l) => l.text).join(' ').slice(0, 2500);
    } catch (e) { /* no speech is fine: frames are enough */ }
  }
  return { images, speech };
}
async function describeClip(c, say) {
  const { images, speech } = await clipEvidence(c, say);
  say('lib_aiThink');
  const zh = LANG === 'zh';
  const photo = c.kind === 'image';
  const prompt = [
    photo ? 'You label photos for a rough-cut editor. Below is one photo that will be shown as a still in the video.' : 'You label raw video clips for a rough-cut editor. Below are ' + images.length + ' frames taken evenly through one clip, in order' + (speech ? ', and what is said in its first ' + AI_SPEECH_SEC + ' seconds' : '') + '.',
    'File: ' + base(c.abs) + (photo ? ' | photo | ' : ' | length ' + r3(c.durationSec || 0) + ' s | ') + (c.width && c.height ? c.width + 'x' + c.height : '') + (photo ? '' : ' | ' + (c.hasAudio === false ? 'no sound' : 'has sound')),
    photo ? '' : speech ? 'Speech: ' + speech : 'No speech was found.',
    'Write "about": ONE short line (' + (zh ? 'in Chinese, at most 40 characters' : 'in English, at most 20 words') + ') saying what the clip shows and what it is good for in an edit: subject, action, shot type (close-up, wide, talking to camera, B-roll), and the gist of any speech. No filler like "this video shows".',
    'Write "tags": 2 to 5 short ' + (zh ? 'Chinese' : 'English') + ' tags (subject, place, shot type).',
    'Return JSON: {"about": "...", "tags": ["..."]}',
  ].filter(Boolean).join('\n');
  const r = await st.sample.json(prompt, { images });
  const about = str(r && r.about).replace(/\s+/g, ' ').trim();
  if (!about) throw new Error('empty answer');
  await saveClip(c, { about, tags: [...new Set([...(c.tags || []), ...(Array.isArray(r.tags) ? r.tags.map(str) : [])])] }, true);
}
st.libRun = null;
async function runDescribe(list) {
  if (st.libRun) { st.libRun.stop = true; return; }
  if (!canLocal() || !st.sample) { $('#libStatus').textContent = tr(st.sample ? 'lib_aiNeedApp' : 'e_noSample'); return; }
  if (!list.length) { $('#libStatus').textContent = tr('lib_aiNone'); return; }
  const run = st.libRun = { stop: false };
  $('#libAi').textContent = tr('lib_aiStop');
  document.querySelectorAll('[data-ai]').forEach((b) => { b.disabled = true; });
  let done = 0;
  const fails = [];
  for (let i = 0; i < list.length && !run.stop; i++) {
    const c = list[i], row = document.querySelector('.lib-row[data-id="' + CSS.escape(c.id) + '"]');
    if (row) row.classList.add('busy');
    const say = (k) => { $('#libStatus').textContent = tr('lib_aiStep', i + 1, list.length, base(c.abs)) + ' · ' + tr(k); };
    try { await describeClip(c, say); done++; }
    catch (e) { fails.push(tr('lib_aiFail', base(c.abs), e && e.code ? aiErr(e) : str(e && e.message).slice(0, 200))); }
    if (row) { row.classList.remove('busy'); const ta = row.querySelector('textarea'), tg = row.querySelector('input.tags'); ta.value = c.about || ''; tg.value = (c.tags || []).join(', '); }
  }
  st.libRun = null;
  $('#libAi').textContent = tr('lib_aiAll');
  $('#libStatus').textContent = [tr(run.stop ? 'lib_aiStopped' : 'lib_aiDone', done), ...fails].join('\n');
  renderLib();
}
$('#libAi').addEventListener('click', () => runDescribe(st.clips.filter((c) => !c.missing && !c.cleaned && !str(c.about).trim())));
$('#libList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ai]'); if (!b || st.libRun) return;
  const c = st.clips.find((x) => x.id === b.dataset.ai); if (c) runDescribe([c]);
});
function openWiz(files) {
  $('#wRunner').textContent = (window.lcb ? tr('w_ai', aiName()) : tr('w_noServer')) + (st.doc && st.doc.video.length ? ' · ' + tr('w_replace') : '');
  $('#wErr').textContent = '';
  if (!wz.style && SET.wiz) { // first open since the page loaded: start from last time's choices
    const w = SET.wiz; wz.style = PLAN.STRUCT[w.style] ? w.style : PLAN.LEGACY[w.style] || null; wz.aspect = w.aspect || wz.aspect; wz.target = +w.target || wz.target;
    wz.o = w.o || {}; wz.sub = w.sub || {};
  }
  renderWiz(); $('#wiz').hidden = false;
  if (files) addFiles(files);
}
// The wizard's choices as the setup object the job (and PLAN.needLines) reads.
function wizSetup(desc) {
  return { style: wz.style, o: wz.o, sub: wz.sub, note: desc == null ? $('#wDesc').value.trim() : desc, aspect: wz.aspect, target: wz.target };
}
// Chips for one choice group; the tables in plan.js say what to draw.
const lbl = (x) => x[LANG] || x.zh;
function optRow(label, choices, cur, multi, onPick) {
  const row = document.createElement('div'); row.className = 'opt';
  const sp = document.createElement('span'); sp.textContent = label;
  const seg = document.createElement('div'); seg.className = 'seg';
  choices.forEach((c) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl(c);
    b.classList.toggle('on', multi ? cur.includes(c.id) : cur === c.id); b.onclick = () => onPick(c.id); seg.append(b);
  });
  row.append(sp, seg); return row;
}
function renderChoices() {
  const s = wizSetup(), t = PLAN.STRUCT[wz.style], rerender = () => { $('#wErr').textContent = ''; renderWiz(); };
  const types = $('#wTypes'); types.textContent = '';
  Object.keys(PLAN.STRUCT).forEach((id) => {
    const d = PLAN.STRUCT[id], b = document.createElement('button'), n = document.createElement('b'), sm = document.createElement('span');
    b.type = 'button'; b.className = 'type' + (id === wz.style ? ' on' : ''); n.textContent = lbl(d); sm.textContent = LANG === 'en' ? d.den : d.dzh; b.append(n, sm);
    b.onclick = () => { if (wz.style !== id) wz.sub = {}; wz.style = id; rerender(); };
    types.append(b);
  });
  const fill = (box, keys) => {
    box.textContent = '';
    keys.forEach((k) => {
      const o = PLAN.OPTS[k]; if (!o) return;
      const cur = PLAN.pick(s, k);
      box.append(optRow(lbl(o), o.choices, cur, !!o.multi, (id) => {
        if (o.multi) { const a = cur.filter((x) => x !== id); if (a.length === cur.length) a.push(id); wz.o[k] = a.slice(-o.multi); } else wz.o[k] = id;
        const c = o.choices.find((x) => x.id === id);
        if (k === 'platform' && c && c.cut) { wz.aspect = c.cut.aspect; wz.target = c.cut.target; }
        renderWiz();
      }));
    });
  };
  const beat = t && t.flags.beat;
  fill($('#wPlat'), ['platform']);
  fill($('#wFeel'), ['genre', 'mood'].concat(beat ? [] : ['pace'], ['sound', 'subs'], PLAN.pick(s, 'subs') === 'on' ? ['sublang'] : []));
  fill($('#wMore'), (beat ? [] : ['hook']).concat(PLAN.pick(s, 'sound') === 'orig' ? [] : ['energy'], ['speechlang']));
  const sub = $('#wSub'); sub.textContent = '';
  if (t) t.sub.forEach((d) => sub.append(optRow(lbl(d), d.choices, PLAN.subPick(s, d), false, (id) => { wz.sub[d.key] = id; renderWiz(); })));
}
// Does this file have anyone talking? The user's choice wins; otherwise "has an audio track" from the clip list.
function speechOf(m) {
  if (m.speech != null) return m.speech;
  const c = m.path ? clipFor(m.path) : null;
  return c ? c.hasAudio !== false : true;
}
// The "what the AI will be told" box. Filled even if drawing the rest of the wizard fails, and never left blank.
function renderPrev() {
  let t;
  try { t = wz.style ? PLAN.needLines(wizSetup(), { tplNote: wz.template ? '已选参考视频：' + wz.template.name : '' }).join('\n') : ''; }
  catch (e) { t = String(e && e.message || e); }
  $('#wPrev').textContent = t || tr('w_prevNone');
}
function renderWiz() {
  try { renderWizParts(); } finally { renderPrev(); }
}
function renderWizParts() {
  const ul = $('#wList'); ul.textContent = '';
  wz.media.forEach((m, i) => {
    const li = document.createElement('li');
    const nm = document.createElement('code'); nm.textContent = m.name; nm.title = m.path || m.name;
    const meta = document.createElement('span'); meta.className = 'fmeta';
    meta.textContent = fmtMB(m.size) + ' · ' + (m.state === 'ok' ? tr('up_ok') : m.state === 'fail' ? tr('up_fail') : tr('up_ing', Math.round(m.progress * 100)));
    const tag = document.createElement('span'); tag.className = 'fmode ' + (m.mode || ''); tag.textContent = m.mode ? tr('mode_' + m.mode) : '';
    const bar = document.createElement('i'); bar.className = 'fbar s-' + m.state; bar.style.setProperty('--p', String(m.state === 'ok' ? 1 : m.progress));
    const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', tr('del'));
    x.onclick = () => { wz.media.splice(i, 1); renderWiz(); };
    const sp = document.createElement('button'); sp.type = 'button'; sp.className = 'fmode fspeech' + (speechOf(m) ? '' : ' off'); sp.title = tr('sp_tip'); sp.textContent = tr(speechOf(m) ? 'sp_on' : 'sp_off');
    sp.hidden = isImg(m.name); sp.onclick = () => { m.speech = !speechOf(m); renderWiz(); };
    li.append(nm, tag, sp, meta, x, bar); ul.append(li);
  });
  $('#wDrop').classList.toggle('has', wz.media.length > 0);
  renderChoices();
  document.querySelectorAll('#wAspect button').forEach((b) => b.classList.toggle('on', b.dataset.v === wz.aspect));
  document.querySelectorAll('#wTarget button').forEach((b) => b.classList.toggle('on', +b.dataset.v === +wz.target));
  $('#wTplName').textContent = wz.template ? wz.template.name : '';
}
['#wDesc'].forEach((id) => $(id).addEventListener('input', renderWiz));
['dragenter', 'dragover'].forEach((ev) => $('#wDrop').addEventListener(ev, (e) => { e.preventDefault(); $('#wDrop').classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => $('#wDrop').addEventListener(ev, () => $('#wDrop').classList.remove('over')));
$('#wDrop').addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); addFiles((e.dataTransfer && e.dataTransfer.files) || []); });
$('#wAspect').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { wz.aspect = b.dataset.v; renderWiz(); } });
$('#wTarget').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { wz.target = +b.dataset.v; renderWiz(); } });
$('#wPickTpl').addEventListener('click', () => $('#wTplFile').click());
$('#wTplFile').addEventListener('change', (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const m = importFile(f, 'template'); wz.template = m; renderWiz();
});
$('#wCancel').addEventListener('click', () => { $('#wiz').hidden = true; });
function probeFile(url, name) {
  return new Promise((res) => {
    if (isImg(name)) { const im = new Image(); im.onload = () => res({ duration: IMAGE_SEC, width: im.naturalWidth, height: im.naturalHeight }); im.onerror = () => res({ duration: IMAGE_SEC, width: 1920, height: 1080 }); im.src = url; return; }
    const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    const done = (o) => { v.removeAttribute('src'); v.load(); res(o); };
    v.onloadedmetadata = () => done({ duration: v.duration, width: v.videoWidth, height: v.videoHeight });
    v.onerror = () => done({ duration: 5, width: 1920, height: 1080 });
    v.src = url;
  });
}
$('#wGo').addEventListener('click', async () => {
  const media = wz.media.filter((m) => m.state !== 'fail');
  const desc = $('#wDesc').value.trim();
  const err = !window.lcb ? 'w_noServer' : !media.length ? 'w_errMedia' : !wz.style ? 'w_errStyle' : '';
  if (err) { $('#wErr').textContent = tr(err); return; }
  if (jobBusy()) { $('#wErr').textContent = tr('t_busy'); return; }
  const title = base(media[0].name).replace(/\.[^.]+$/, '') + '_' + PLAN.nameOf(wizSetup(), LANG);
  // every rough cut is its own project: the one open now stays in the project list
  try { await newProject(title); } catch (e) { $('#wErr').textContent = tr('t_projFail', (e && (e.code || e.message)) || '?'); return; }
  SET.wiz = JSON.parse(JSON.stringify({ style: wz.style, aspect: wz.aspect, target: wz.target, o: wz.o, sub: wz.sub })); saveSet();
  st.setup = {
    title, media: media.map((m) => ({ name: m.name, path: m.path, speech: !isImg(m.name) && speechOf(m) })), ...JSON.parse(JSON.stringify(wizSetup(desc))),
    template: wz.template ? { name: wz.template.name, path: '' } : null,
    at: Date.now(), work: null,
  };
  if (st.setup.template) wz.template.promise.then((p) => { if (st.setup && st.setup.template) st.setup.template.path = p; }).catch(() => {});
  $('#wiz').hidden = true;
  // Show the new project right away: the raw clips in order, at the chosen frame. The AI cut replaces it when ready.
  const metas = await Promise.all(media.map((m) => probeFile(m.url, m.name)));
  const m0 = metas[0] || {}, k = Math.min(1, 1920 / Math.max(m0.width || 1920, m0.height || 1080));
  const size = { '9:16': [1080, 1920], '16:9': [1920, 1080] }[wz.aspect] || [Math.round((m0.width || 1920) * k / 2) * 2, Math.round((m0.height || 1080) * k / 2) * 2];
  let t = 0;
  const video = media.map((m, i) => { const d = r3(metas[i].duration || 5); const it = { id: 'raw' + i, label: m.name, file: m.path || m.name, in: 0, out: d, start: r3(t), why: tr('why_raw'), fill: true }; t += d; return it; });
  setDoc({ title, fps: 30, width: size[0], height: size[1], video, text: [], audio: [] }, tr('l_newProj', title));
  wz.media = []; wz.template = null;
  startJob('rough_cut');
});
$('#btnNew').addEventListener('click', () => { $('#projMenu').open = false; openWiz(); });
// ---------- project menu: every project in workspace/projects/, newest first ----------
async function renderProjects() {
  const ol = $('#projList'); ol.textContent = '';
  $('#btnDup').hidden = !window.lcb || !st.doc; ol.hidden = !window.lcb;
  if (!window.lcb) return;
  let list = [];
  try { list = await window.lcb.projects.list(); } catch (e) { return; }
  const when = (ms) => new Date(ms).toLocaleString(LANG === 'zh' ? 'zh-CN' : 'en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  for (const p of list) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'mi' + (p.id === st.project ? ' cur' : '');
    const t = document.createElement('span'); t.textContent = p.id === st.project && st.doc ? st.doc.title : p.title;
    const m = document.createElement('small');
    m.append(when(p.updatedAt) + ' · ' + tr('pj_clips', p.clips) + (p.id === st.project ? ' · ' + tr('pj_now') : ''));
    const js = p.id === st.project && st.job ? st.job.status : p.job && p.job.status;
    if (js === 'running' || js === 'interrupted' || js === 'error') { const w = document.createElement('span'); w.className = 'warn'; w.textContent = ' · ' + tr(js === 'error' ? 'pj_err' : 'pj_int'); m.append(w); }
    b.append(t, m);
    if (p.id !== st.project) b.onclick = () => { $('#projMenu').open = false; switchProject(p.id); };
    const x = document.createElement('button'); x.type = 'button'; x.className = 'pj-del'; x.textContent = tr('pj_del');
    x.setAttribute('aria-label', tr('pj_delAria', t.textContent));
    x.onclick = (e) => { e.stopPropagation(); $('#projMenu').open = false; askDeleteProject(p.id, t.textContent); };
    li.append(b, x); ol.append(li);
  }
  if (list.length < 2) { const li = document.createElement('li'); li.className = 'none'; li.textContent = tr('pj_none'); ol.append(li); }
}
$('#projMenu').addEventListener('toggle', () => { if ($('#projMenu').open) { $('#more').open = false; renderProjects(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('#projMenu')) $('#projMenu').open = false; });
$('#btnDup').addEventListener('click', async () => {
  $('#projMenu').open = false;
  if (jobBusy()) { toast(tr('t_busy')); return; }
  try {
    await flushSave();
    const r = await window.lcb.projects.duplicate(st.project, st.doc.title + ' ' + tr('copySuffix'));
    await switchProject(r.id);
  } catch (e) { toast(tr('t_projFail', (e && (e.code || e.message)) || '?')); }
});
$('#btnNew2').addEventListener('click', () => openWiz());
// Delete a project for good: the server shows what goes (folder, copied clips only it uses) and deletes after the person agrees.
st.delId = null;
const delErr = (e) => str((e && (e.code || e.message)) || '?');
async function askDeleteProject(id, title) {
  if (id === st.project && jobBusy()) { toast(tr('t_busy')); return; }
  let info;
  try { if (id === st.project) await flushSave(); info = await window.lcb.projects.remove(id, false); }
  catch (e) { toast(tr('del_fail', delErr(e))); return; }
  st.delId = id;
  $('#delTitle').textContent = tr('del_title', title);
  const ul = $('#delList'); ul.textContent = '';
  const line = (text) => { const li = document.createElement('li'); const c = document.createElement('code'); c.textContent = text; c.title = text; li.append(c); ul.append(li); };
  line(tr(info.hasVideo ? 'del_folderVideo' : 'del_folder', fmtMB(info.folderBytes)));
  if (info.clips.length) line(tr('del_clips', info.clips.length, fmtMB(info.clips.reduce((n, c) => n + c.bytes, 0))));
  if (info.referenceBytes) line(tr('del_ref', fmtMB(info.referenceBytes)));
  $('#delErr').textContent = ''; $('#delGo').disabled = false;
  $('#delModal').hidden = false;
}
$('#delNo').addEventListener('click', () => { $('#delModal').hidden = true; st.delId = null; });
$('#delGo').addEventListener('click', async () => {
  const id = st.delId; if (!id) return;
  $('#delGo').disabled = true;
  try {
    const wasOpen = id === st.project;
    if (wasOpen) await flushSave();
    const r = await window.lcb.projects.remove(id, true);
    $('#delModal').hidden = true; st.delId = null;
    toast(tr('del_done', fmtMB(r.totalBytes)));
    if (wasOpen) { // open the newest project left, or start an empty one
      const left = await window.lcb.projects.list();
      st.project = null;
      if (left.length) await switchProject(left[0].id); else { await newProject(tr('untitled')); showEmpty('e_noneT', 'e_noneP', true); }
    }
    checkClips();
  } catch (e) { $('#delErr').textContent = tr('del_fail', delErr(e)); $('#delGo').disabled = false; }
});

// ---------- progress card ----------
$('#progLogBtn').addEventListener('click', () => { const p = $('#jobLog'); p.hidden = !p.hidden; });
$('#progClose').addEventListener('click', () => { if (st.job) { st.job.hidden = true; renderJob(); } });
$('#jobChip').addEventListener('click', () => { st.progOpen = !st.progOpen; renderJob(); });
document.addEventListener('click', (e) => { if (st.progOpen && !e.target.closest('.jobwrap')) { st.progOpen = false; renderJob(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.progOpen) { st.progOpen = false; renderJob(); } });
$('#progRetry').addEventListener('click', () => { if (st.job && st.job.action) startJob(st.job.action, true); });
$('#btnRender').addEventListener('click', () => startJob('render'));
$('#btnJy').addEventListener('click', () => startJob('jianying'));

// ---------- settings ----------
async function openSettings() {
  $('#sSkill').value = SET.skillDir; $('#sPy').value = SET.py;
  $('#sCheckNote').textContent = canLocal() ? '' : tr('s_checkNeedApp'); $('#sCheck').disabled = !canLocal();
  renderSettings(); $('#setModal').hidden = false;
}
function renderSettings() {
  document.querySelectorAll('#sAi button').forEach((b) => b.classList.toggle('on', b.dataset.v === SET.ai));
  const mi = $('#sModel'), dl = $('#sModelList');
  if (document.activeElement !== mi) mi.value = aiModel();
  mi.placeholder = tr('s_modelDef');
  dl.textContent = '';
  for (const m of MODEL_SUGGEST[SET.ai] || []) { const o = document.createElement('option'); o.value = m; dl.append(o); }
  $('#sModelNote').textContent = tr('s_modelHint_' + SET.ai);
}
$('#sModel').addEventListener('input', () => {
  SET.models = Object.assign({}, SET.models, { [SET.ai]: $('#sModel').value.trim() });
  saveSet(); renderJob();
});
$('#btnSettings').addEventListener('click', openSettings);
$('#sClose').addEventListener('click', () => { SET.skillDir = $('#sSkill').value.trim() || SET.skillDir; SET.py = $('#sPy').value.trim() || SET.py; saveSet(); $('#setModal').hidden = true; renderClaude(); });
$('#sAi').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; SET.ai = b.dataset.v; SET.aiChosen = true; saveSet(); renderSettings(); });
$('#sCheck').addEventListener('click', async () => {
  const ul = $('#sCheckOut'); ul.textContent = '';
  const add = (ok, label, note) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = label; b.className = ok ? 'ok' : 'no'; b.textContent = ok ? '✓' : '✗ ' + (note || tr('s_fix')); li.append(a, b); ul.append(li); };
  try {
    SET.skillDir = $('#sSkill').value.trim() || SET.skillDir; SET.py = $('#sPy').value.trim() || SET.py;
    let sk = await xp(SET.skillDir);
    if (!(await st.desk.fs.exists(sk + '/scripts/build_draft.py'))) {
      const r = await run('ls -d ~/.claude/skills/jianying-cut ~/.claude/plugins/*/*/skills/jianying-cut ~/.claude/plugins/cache/*/*/*/skills/jianying-cut 2>/dev/null | head -1', { quiet: true });
      const found = r.out.trim();
      if (found) { SET.skillDir = found; $('#sSkill').value = found; sk = found; toast(tr('ck_found', found)); }
    }
    saveSet();
    add(await st.desk.fs.exists(sk + '/scripts/timeline_to_draft.py'), tr('ck_skill'));
    const py = await xp(SET.py);
    add((await run(sh(py) + ' -c "import pyJianYingDraft, mlx_whisper, librosa"', { quiet: true })).code === 0, tr('ck_py'));
    add((await run('ffmpeg -version', { quiet: true })).code === 0, tr('ck_ff'), 'brew install ffmpeg');
    const hasJy = await st.desk.fs.exists((await home()) + '/Movies/JianyingPro/User Data/Projects/com.lveditor.draft');
    add(true, tr('ck_jy') + (hasJy ? '' : ' · ' + tr('ck_jyNone')));
  } catch (e) { add(false, 'full access', str(e && e.message)); }
});

// ---------- Claude panel ----------
st.chat = []; st.chatDraft = ''; st.chatCtl = null;
const SUGS = ['sug1', 'sug2', 'sug3', 'sug4'];
function setDrawer(open) {
  document.body.classList.toggle('drawer-open', open);
  try { localStorage.setItem('cutboard-drawer', open ? '1' : '0'); } catch (e) {}
  if (open) setTimeout(() => { const i = $('#chatIn'); if (i) i.focus(); }, 220);
}
function askAbout() {
  const f = st.sel && find(st.sel); if (!f) { toast(tr('t_selectFirst')); return; }
  const it = f.it, span = r3(it.start) + '–' + r3(end(it)) + 's';
  const what = f.k === 'text' ? tr('ask_text', it.text) : tr('ask_media', tr('L_' + f.k), it.label || base(it.file), base(it.file), r3(it.in), r3(it.out));
  const ref = tr('ask_piece', it.id, what, span);
  setDrawer(true);
  const i = $('#chatIn'); if (i) { i.value = ref; i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}
$('#drawerTab').addEventListener('click', () => setDrawer(true));
$('#drawerClose').addEventListener('click', () => setDrawer(false));
$('#btnClaude').addEventListener('click', () => setDrawer(!document.body.classList.contains('drawer-open')));
(() => { let v = null; try { v = localStorage.getItem('cutboard-drawer'); } catch (e) {} setDrawer(v ? v === '1' : innerWidth >= 1100); })();
function renderClaude() {
  const box = $('#claudeCard');
  if (!st.sample) {
    $('#drawerSub').textContent = '';
    const cmd = { codex: 'codex login', claude: 'claude auth login', gpt: 'OPENAI_API_KEY=…  (.env)' }[SET.ai] || '';
    box.innerHTML = '<div class="insp-head"><h3>' + esc(tr('ai_noneT')) + '</h3></div><p class="note">' + esc(window.lcb ? tr('ai_noneP', aiName()) : tr('w_noServer')) + '</p>' +
      (window.lcb ? '<pre class="lc-cmd">' + esc(cmd) + '</pre>' : '') +
      '<div class="row" style="margin-top:10px"><button class="btn" type="button" data-act="openSet">' + esc(tr('ai_open')) + '</button><button class="btn primary" type="button" data-act="reload">' + esc(tr('ai_reload')) + '</button></div>';
    return;
  }
  $('#drawerSub').textContent = tr('c_hint');
  box.innerHTML = '<div class="msgs" id="msgs" aria-live="polite"></div>' +
    '<div class="chat-in"><textarea id="chatIn" rows="2" placeholder="' + esc(tr('c_ph')) + '" aria-label="' + esc(tr('c_ph')) + '"></textarea>' +
    '<div class="row"><span class="err" id="chatErr"></span><button class="mini" type="button" id="chatStop" hidden>' + esc(tr('c_stop')) + '</button><button class="btn primary" type="button" id="chatSend">' + esc(tr('c_send')) + '</button></div></div>' +
    '<div class="sugs">' + SUGS.map((k) => '<button class="mini" type="button" data-sug="' + k + '">' + esc(tr(k)) + '</button>').join('') + '</div>';
  renderMsgs();
}
function renderMsgs() {
  const box = $('#msgs'); if (!box) return;
  box.textContent = '';
  const list = st.chat.slice(-20);
  for (const m of list) { const d = document.createElement('div'); d.className = 'msg ' + (m.role === 'user' ? 'me' : 'ai'); d.textContent = m.content; box.append(d); }
  if (st.chatCtl) { const d = document.createElement('div'); d.className = 'msg ai'; d.textContent = st.chatDraft || tr('c_think'); box.append(d); }
  box.scrollTop = box.scrollHeight;
  const send = $('#chatSend'), stop = $('#chatStop');
  if (send) send.disabled = !!st.chatCtl; if (stop) stop.hidden = !st.chatCtl;
}
function compact() {
  const d = st.doc; if (!d) return { empty: true };
  return {
    title: d.title, size: d.width + 'x' + d.height, duration: total(d),
    video: d.video.map((v) => ({ id: v.id, clip: (clipFor(v.file) || {}).id || '', start: r3(v.start), dur: r3(dur(v)), in: r3(v.in), out: r3(v.out), file: base(v.file), why: v.why || '' })),
    text: d.text.map((x) => ({ id: x.id, start: r3(x.start), dur: r3(x.dur), text: x.text, kind: x.kind || '', pos: x.pos })),
    audio: d.audio.map((a) => ({ id: a.id, clip: (clipFor(a.file) || {}).id || '', start: r3(a.start), dur: r3(dur(a)), gain: a.gain, file: base(a.file) })),
  };
}
function claudeEdited(summary, layer) {
  if (!st.chatSnap) { st.chatSnap = true; st.undo.push(st.chatBefore); }
  packMain(st.doc);
  st.rev++; renderAll(); renderInspector(true); save(); logChange(str(summary).slice(0, 200) || 'Claude', layer || 'all', 'claude');
}
function chatTools() {
  const NUM = { type: 'number' }, STR = { type: 'string' };
  const T = [
    { name: 'get_clips', description: 'Read the clip list (workspace/videos.json): every clip with id, file, kind (video or image: an image is a photo, shown as a still for as many seconds as you give it, default 4, with in = 0), length in seconds, size, whether it has sound, the one-line about, tags, keep (false = the user does not want it used), missing, and whether the timeline uses it. Read this first to learn what each clip is; never ask the user for paths.',
      execute: async () => { const used = new Set([...st.doc.video, ...st.doc.audio].map((x) => x.file)); return (await loadClips()).map((c) => ({ id: c.id, file: base(c.abs), kind: c.kind === 'image' ? 'image' : 'video', sec: c.durationSec, size: c.width && c.height ? c.width + 'x' + c.height : '', sound: c.hasAudio !== false, about: c.about || '', tags: c.tags || [], keep: c.keep !== false, missing: !!c.missing, used: used.has(c.abs) })); } },
    { name: 'add_clip', description: 'Put a part of a clip from the clip list on the picture track. clip = its id from get_clips; in/out = seconds in the source; start = where in the finished video (default: the end). While the main track snaps, picture pieces are laid back to back after every change, so start only picks the place in the order. Returns the new piece.',
      inputSchema: { type: 'object', properties: { clip: STR, in: NUM, out: NUM, start: NUM, why: STR, summary: STR }, required: ['clip', 'in', 'out', 'summary'] },
      execute: async (i) => {
        const c = (await loadClips()).find((x) => x.id === str(i.clip));
        if (!c) throw new Error('no clip with id ' + str(i.clip) + '; call get_clips');
        if (c.missing) throw new Error('that clip\'s file is missing');
        const photo = c.kind === 'image', max = photo ? 1e9 : c.durationSec || 1e9, a = photo ? 0 : clamp(num(i.in, 0), 0, max), b = clamp(num(i.out, a + (photo ? IMAGE_SEC : 2)), a + 0.05, max);
        const it = { id: uid('v'), label: c.about || base(c.abs), file: c.abs, in: r3(a), out: r3(b), start: r3(i.start != null ? Math.max(0, num(i.start, 0)) : total(st.doc)) };
        if (i.why) it.why = str(i.why);
        st.doc.video.push(it); st.doc.video.sort((x, y) => x.start - y.start);
        claudeEdited(i.summary, 'video'); bindLocalMedia(); return it;
      } },
    { name: 'get_timeline', description: 'Read the current timeline: every piece with id, start (s, in the finished video), dur, source in/out, file, text, gain and Claude\'s reason. Returns JSON.', execute: () => compact() },
    { name: 'edit_items', description: 'Change pieces. Each change has an id plus the fields to set: start/in/out (picture & sound, seconds), dur/text/pos (top|center|bottom)/size (text), gain (sound 0-2), why. Returns the changed pieces.',
      inputSchema: { type: 'object', properties: { changes: { type: 'array', items: { type: 'object', properties: { id: STR, start: NUM, in: NUM, out: NUM, dur: NUM, text: STR, pos: STR, size: NUM, gain: NUM, why: STR }, required: ['id'] } }, summary: { type: 'string', description: 'one short sentence in the user\'s language: what changed' } }, required: ['changes', 'summary'] },
      execute: (i) => {
        if (!st.doc) throw new Error('no timeline');
        const out = [];
        for (const c of arr(i.changes)) {
          const f = find(str(c.id)); if (!f) throw new Error('unknown id ' + c.id);
          for (const k of ['start', 'in', 'out', 'dur', 'size', 'gain']) if (c[k] != null && Number.isFinite(+c[k])) f.it[k] = +c[k];
          if (c.text != null && f.k === 'text') f.it.text = str(c.text);
          if (c.pos != null && f.k === 'text' && ['top', 'center', 'bottom'].includes(c.pos)) { f.it.pos = c.pos; delete f.it.y; }
          if (c.why != null) f.it.why = str(c.why).slice(0, 200);
          fixItem(f); out.push(f.it);
        }
        claudeEdited(i.summary); return out;
      } },
    { name: 'delete_items', description: 'Delete pieces by id. Returns how many were deleted.',
      inputSchema: { type: 'object', properties: { ids: { type: 'array', items: STR }, summary: STR }, required: ['ids', 'summary'] },
      execute: (i) => { let n = 0; for (const id of arr(i.ids)) { const f = find(str(id)); if (f) { st.doc[f.k].splice(f.i, 1); n++; } } if (n) claudeEdited(i.summary); return { deleted: n }; } },
    { name: 'reorder_video', description: 'Lay picture pieces back to back from 0 s in the given id order; captions inside each piece move with it. ids must list every picture piece. Returns the new order with starts.',
      inputSchema: { type: 'object', properties: { ids: { type: 'array', items: STR }, summary: STR }, required: ['ids', 'summary'] },
      execute: (i) => {
        const d = st.doc, ids = arr(i.ids).map(str);
        if (ids.length !== d.video.length || !d.video.every((v) => ids.includes(v.id))) throw new Error('ids must contain every picture piece exactly once');
        const map = d.video.map((v) => ({ v, texts: d.text.filter((x) => x.kind !== 'title' && x.start >= v.start - 1e-3 && x.start < end(v) - 1e-3) }));
        let t = 0;
        for (const id of ids) { const m = map.find((x) => x.v.id === id), delta = t - m.v.start; m.v.start = r3(t); for (const x of m.texts) x.start = r3(x.start + delta); t += dur(m.v); }
        claudeEdited(i.summary, 'video'); return compact().video;
      } },
    { name: 'add_text', description: 'Add a text (caption or title). Returns the new piece.',
      inputSchema: { type: 'object', properties: { text: STR, start: NUM, dur: NUM, pos: STR, size: NUM, why: STR, summary: STR }, required: ['text', 'start', 'dur', 'summary'] },
      execute: (i) => { const it = { id: uid('t'), text: str(i.text), start: Math.max(0, num(i.start, 0)), dur: Math.max(0.1, num(i.dur, 2)), pos: ['top', 'center', 'bottom'].includes(i.pos) ? i.pos : 'top', size: clamp(num(i.size, 90), 8, 600) }; if (i.why) it.why = str(i.why); st.doc.text.push(it); claudeEdited(i.summary, 'text'); return it; } },
    { name: 'run_output', description: 'Start an output job: "jianying" writes a 剪映 draft, "render" makes an mp4, "rough_cut" redoes the rough cut from the project settings. Only when the user asks for it.',
      inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['jianying', 'render', 'rough_cut'] } }, required: ['action'] },
      execute: (i) => { const a = str(i.action); if (!['jianying', 'render', 'rough_cut'].includes(a)) throw new Error('bad action'); startJob(a); return 'started; progress shows in the progress card next to the preview'; } },
  ];
  if (canLocal() && st.setup && st.setup.work) T.push({ name: 'read_transcript', description: 'Read the speech transcript of the raw footage (line number, source time, words) to find where something was said.', execute: async () => (await st.desk.fs.readFile(st.setup.work + '/transcript.md', 'utf8')).slice(0, 30000) });
  return T;
}
// What the chat AI is for: it operates this board with the tools below and nothing else.
const CHAT_RULES = 'You are the operator of “分层剪辑台”, a video timeline board. Your job is to carry out the user\'s editing requests on this project with the tools you are given: read the timeline and clip list, add, move, trim, reorder and delete pieces, write captions, set sound levels, and start an output job when asked. That is all you do. '
  + 'You do not build or design features, write code or scripts, change the app or its settings, touch files, or promise anything the tools cannot do. If a request needs something the board cannot do (a new effect, a filter, a transition, colour grading, AI-made video), say in one sentence that the board cannot do it, then offer the closest thing your tools can do, or nothing. Do not suggest new features. '
  + 'Times are in seconds. Before editing, call get_timeline; to know what a clip shows and how long it is, call get_clips (the clip list, with the user\'s one-line about for each clip) instead of asking for paths. Do not use clips with keep false unless the user asks for them. A clip may be a photo (kind image): it has no sound and no source range, use in 0 and out = how many seconds to show it. Pieces carry clip = the clip\'s id. '
  + 'Keep the video tight: no gaps between picture pieces. When you change something, write a short reason into why. Reply in the user\'s language, in one or two short sentences saying what you changed.';
async function sendChat(textIn) {
  const box = $('#chatIn'), text = str(textIn != null ? textIn : box.value).trim();
  if (!text) { $('#chatErr').textContent = tr('c_empty'); return; }
  if (!st.sample || st.chatCtl) return;
  $('#chatErr').textContent = ''; box.value = '';
  st.chat.push({ role: 'user', content: text });
  st.chatCtl = new AbortController(); st.chatDraft = ''; st.chatSnap = false; st.chatBefore = st.doc ? JSON.stringify(st.doc) : '{}';
  renderMsgs();
  const useTools = !!(st.sLim && st.sLim.tools);
  const turns = [{ role: 'user', content: CHAT_RULES + (magnet() ? ' The main track snaps: after every change the picture pieces are laid back to back from 0 s; use reorder_video to change their order.' : ' The main track does not snap: you set each picture piece\'s start yourself.') + (useTools ? '' : '\n(You cannot edit here; advise only.)') + '\n\nTimeline now:\n' + JSON.stringify(compact()).slice(0, 20000) }].concat(st.chat.slice(-12));
  try {
    const opts = { signal: st.chatCtl.signal, cache: false, onText: ({ text: t }) => { st.chatDraft = t; renderMsgs(); } };
    if (useTools) { delete opts.cache; opts.tools = chatTools(); }
    const { text: ans } = await st.sample(turns, opts);
    st.chat.push({ role: 'assistant', content: ans });
  } catch (e) {
    if (e && e.code !== 'cancelled') st.chat.push({ role: 'assistant', content: (e.text ? e.text + '\n' : '') + aiErr(e) });
    if (e && (e.code === 'not_granted' || e.code === 'sampling_disabled')) { st.sample = null; }
  } finally { st.chatCtl = null; st.chatDraft = ''; renderMsgs(); if (!st.sample) renderClaude(); }
}
$('#claudeCard').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="openSet"]')) { openSettings(); return; }
  if (e.target.closest('[data-act="reload"]')) { location.reload(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'chatSend') sendChat();
  else if (b.id === 'chatStop') { if (st.chatCtl) st.chatCtl.abort(); }
  else if (b.dataset.sug) sendChat(tr(b.dataset.sug));
  else if (b.dataset.act === 'openSet') openSettings();
  else if (b.dataset.act === 'reload') location.reload();
});
$('#claudeCard').addEventListener('keydown', (e) => { if (e.target.id === 'chatIn' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendChat(); } });
$('#claudeCard').addEventListener('input', (e) => { if (e.target.id === 'chatIn') $('#chatErr').textContent = ''; });

// ---------- desktop app icon ----------
function drawIcon() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#1C2433'; g.beginPath(); g.roundRect(8, 8, 240, 240, 52); g.fill();
  [['#4FD1A5', 64, 60, 120], ['#8DBEFF', 104, 40, 90], ['#FFA65C', 144, 80, 110]].forEach(([col, y, x, w]) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, 26, 8); g.fill(); });
  g.fillStyle = '#FFA65C'; g.fillRect(150, 44, 6, 150);
  return c.toDataURL('image/png');
}

// ---------- data: shared store or local ----------
function showEmpty(titleKey, textKey, buttons) { st.empty = [titleKey, textKey, buttons]; $('#emptyTitle').textContent = tr(titleKey); $('#emptyText').textContent = tr(textKey); $('#emptyBtns').hidden = !buttons; }
function applyRemote(data) {
  st.doc = normalize(clone(data.doc)); st.rev = num(data.rev, 0);
  renderAll(); renderInspector(true);
  if (data.updatedBy === 'claude') toast(tr('t_claude'));
}
async function localMode(key, args) {
  if (st.mode === 'local') return;
  st.mode = 'local'; st.db = null;
  setSync(key || 's_local', args, 'warn');
  let d = null;
  if (window.lcb) {
    st.project = /^[A-Za-z0-9_-]{1,64}$/.test(SET.project || '') ? SET.project : 'default';
    let p = await readProject();
    if (!p && st.project !== 'default') { st.project = 'default'; p = await readProject(); } // last project was deleted by hand
    if (!p) { // first run with the workspace: bring over what an older version kept in this browser
      const draft = lsGet(LKEY), setup = lsGet('cutboard-setup');
      if (draft || setup) p = { schemaVersion: 1, timeline: draft, setup };
    }
    if (p) d = applyProject(p);
  } else { d = lsGet(LKEY); if (!st.setup) st.setup = lsGet('cutboard-setup'); }
  if (!d) { try { d = await (await fetch('examples/sample-timeline.json')).json(); } catch (e) { d = {}; } }
  st.doc = normalize(d); renderAll(); renderJob();
  if (window.lcb) setSync('s_ws', [], 'ok');
  bindLocalMedia();
}
// ---------- projects ----------
async function readProject() { try { return await window.lcb.ws.read(projFile()); } catch (e) { return null; } }
// Take a loaded project.json into the page; returns its timeline (may be null).
function applyProject(p) {
  st.projMeta = { title: p.title || null, createdAt: p.createdAt || null };
  st.setup = p.setup || null;
  st.job = p.job || null;
  if (st.job && st.job.status === 'running') { // the page was closed or reloaded mid-job: nothing is running any more
    st.job = Object.assign({}, st.job, { status: 'interrupted', hidden: false, message: tr('m_interrupted') });
  }
  return p.timeline || null;
}
// Everything that belongs to one project, cleared before another is opened.
function resetProject() {
  st.doc = null; st.setup = null; st.job = null; st.undo = []; st.changes = []; st.chat = []; st.sel = null;
  st.t = 0; st.fitted = false; st.rev++; st.jobLog = []; $('#jobLog').textContent = ''; st.projMeta = {};
  pause();
}
function rememberProject(id) { st.project = id; SET.project = id; saveSet(); }
const jobBusy = () => !!(st.job && st.job.status === 'running');
async function switchProject(id) {
  if (!window.lcb || id === st.project) return;
  if (jobBusy()) { toast(tr('t_busy')); return; }
  await flushSave();
  resetProject(); rememberProject(id);
  const p = await readProject();
  const d = p ? applyProject(p) : null;
  st.doc = normalize(d || { title: (p && p.title) || id });
  renderAll(); renderInspector(true); renderJob(); renderLog(); renderClaude();
  bindLocalMedia(); checkClips();
  toast(tr('t_opened', st.doc.title));
}
// A new, empty project folder; the wizard fills it.
async function newProject(title) {
  await flushSave();
  const r = await window.lcb.projects.create(title);
  resetProject(); rememberProject(r.id);
  st.projMeta = { title: r.title, createdAt: Date.now() };
  renderAll(); renderJob(); renderLog(); renderClaude();
  return r;
}

async function boot() {
  applyI18n();
  requestAnimationFrame(frame);
  const C = window.claude;
  let db = null, user = null;
  try { if (C && C.use) [db, user] = await Promise.all([C.use('db'), C.use('user')]); } catch (e) {}
  try { st.dl = C && C.use ? await C.use('downloads') : null; } catch (e) { st.dl = null; }
  try { st.desk = C && C.use ? await C.use('desktop') : null; } catch (e) { st.desk = null; }
  try { st.sample = C && C.use ? await C.use('sample') : null; } catch (e) { st.sample = null; }
  try { st.assets = C && C.use ? await C.use('assets') : null; } catch (e) { st.assets = null; }
  if (window.lcb) { // load settings from workspace/prefs.json; migrate the old browser copy once
    await window.lcb.ready;
    const saved = window.lcb.prefs;
    if (Object.keys(saved).length) Object.assign(SET, saved);
    else { const old = lsGet(SKEY); if (old) { Object.assign(SET, old); saveSet(); } }
    // Use the scripts that ship with this repo, not an older copy installed in ~/.claude/skills.
    try {
      const own = (await window.lcb.status()).root + '/skills/jianying-cut';
      if ((!SET.skillDir || SET.skillDir === OLD_SKILL_DIR) && st.desk && await st.desk.fs.exists(own + '/scripts/transcribe.py')) { SET.skillDir = own; saveSet(); }
    } catch (e) {}
  }
  if (window.lcb && !SET.aiChosen) { // first run: use an AI that is installed on this Mac
    try { const s = await window.lcb.status(); SET.ai = s.claude ? 'claude' : s.codex ? 'codex' : s.gpt ? 'gpt' : SET.ai; saveSet(); } catch (e) {}
  }
  if (st.sample) { try { st.sLim = await st.sample.limits(); } catch (e) { st.sLim = null; } }
  if (!window.lcb) { const su = lsGet('cutboard-setup'); if (su && !st.setup) st.setup = su; }
  if (st.desk && st.desk.app && st.desk.fs) st.desk.app.dock.setIcon(drawIcon()).catch(() => {});
  renderClaude(); renderJob(); renderMagnet();
  st.user = user;
  if (user) { try { st.uid = await user.id(); } catch (e) {} }
  if (!db) { localMode(); checkClips(); return; }
  st.db = db; st.mode = 'db'; setSync('s_reading');
  let got = false;
  const timer = setTimeout(() => { if (!got) localMode('s_slow'); }, 10000);
  db.doc('project/timeline').onSnapshot((snap) => {
    got = true; clearTimeout(timer);
    if (st.mode !== 'db') return;
    if (!snap.exists) { st.doc = null; renderAll(); setSync('s_none', [], 'ok'); showEmpty('e_noneT', 'e_noneP', true); return; }
    if (snap.metadata && snap.metadata.hasPendingWrites) return;
    const data = snap.data() || {};
    setSync('s_synced', [], 'ok');
    if (st.doc && num(data.rev, 0) === st.rev) return;
    if (st.drag || st.editBefore) { st.queued = data; return; }
    applyRemote(data);
  }, (err) => { clearTimeout(timer); localMode('s_readFail', [(err && err.code) || '?']); });
  db.doc('project/media').onSnapshot((snap) => {
    const files = (snap.exists && snap.data() && snap.data().files) || {};
    let n = 0;
    for (const [name, url] of Object.entries(files)) {
      if (typeof url !== 'string' || !(url.startsWith('https://') || url.startsWith('/_blob/'))) continue;
      if (st.urls[name] && st.urls[name].startsWith('blob:')) continue;
      if (st.urls[name] !== url) { st.urls[name] = url; probeDur(name); n++; }
    }
    if (n && st.doc) { renderTimeline(); renderInspector(true); seek && seek(st.t); }
  }, () => {});
  db.doc('project/setup').onSnapshot((snap) => { if (snap.metadata && snap.metadata.hasPendingWrites) return; st.setup = snap.exists ? clone(snap.data() || {}) : null; autoBind(); }, () => {});
  db.doc('project/job').onSnapshot((snap) => { if (snap.metadata && snap.metadata.hasPendingWrites) return; if (!snap.exists) return; const j = clone(snap.data() || {}); if (st.job && st.job.runner === 'app' && st.job.status === 'running' && j.id === st.job.id) return; st.job = j; renderJob(); }, () => {});
  db.doc('project/renders').onSnapshot((snap) => { st.renders = snap.exists ? clone(snap.data() || {}) : {}; if (st.doc) renderFlow(); }, () => {});
  db.collection('changes').orderBy('at', 'desc').limit(30).onSnapshot((qs) => { st.changes = qs.docs.map((d) => d.data()); renderLog(); resolveNames(); }, () => {});
}
renderLog();
boot();
})();
