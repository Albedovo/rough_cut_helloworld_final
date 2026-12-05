# 分层剪辑台 Layered Cut Board

[English](README.md) · [简体中文](README.zh-CN.md)

一个在浏览器里运行的 **AI 辅助粗剪**视频编辑器。导入原始素材，让 AI 给出粗剪方案，再用手拖动或和 AI 对话来修改时间线。可以导出剪映草稿，也可以用 FFmpeg 直接出 mp4。

粗剪就是成品：挑片段、排顺序、裁剪、加文字和声音。它不生成视频。

## 运行
```bash
node server/server.js
# 打开 http://127.0.0.1:5173
```
需要 Node 18+。完整流程还需要 FFmpeg、Python 和 `jianying-cut` 技能（设置 → 检测环境）。**剪映是可选的**：“直接出片”不需要剪映，只有“转剪映草稿”才需要。

## 选择 AI（设置 → 粗剪和对话用的 AI）
- **Codex**：使用本机的 Codex 命令行，先运行一次 `codex login`。
- **Claude Code**：使用本机的 Claude Code，算你自己的 Claude 订阅，不需要 API key。也能找到 Claude 桌面 App 自带的那份。第一次先登录：`claude auth login`。
- **GPT**：使用 OpenAI API。把 `.env.example` 复制成 `.env`，填入 `OPENAI_API_KEY`。

在 AI 下面的「模型」里可以选模型（留空 = 用工具自己的默认模型；Claude Code 可填 `opus`、`sonnet`、`haiku`）。保存在 `workspace/prefs.json`，AI 名字旁边会显示当前模型。

## 视频元数据
导入视频有两种方式，行为不同：

- **拖入（或点击拖放区）：** 视频会**复制**一份到 `workspace/media/`，需要更多磁盘空间。
- **「选择已有文件…」：** 直接使用素材文件，**不复制**。如果之后移动或删除了原文件，剪辑台会提示，并让你重新连接。

两种方式都会把素材登记到 `workspace/videos.json`（路径、时长、大小、帧率、是否有声音）。命令行里 `node server/make-metadata.js ~/视频文件夹 [--copy]` 效果一样。导出成片后，剪辑台会问你要不要删除复制的素材和中间文件（成片和直接使用的原文件会保留）。

请给每段视频补一句 `about` 简介，再次运行会保留你写的内容。AI 读 `workspace/videos.json`，不用再到电脑里找路径。

## 工作原理
人 → 浏览器页面（`src/`）→ 本地服务器（`server/server.js`）→ AI（Codex、Claude Code 或 GPT）/ FFmpeg / Python → 时间线 JSON → 剪映草稿或 mp4。
系统图见 `docs/system.md`。

## 文件夹
| 文件夹 | 内容 |
|---|---|
| `src/` | 网页：HTML（结构）、CSS（外观）、JS（行为） |
| `server/` | 本地小服务器（API key 不放在网页里）、元数据脚本 |
| `workspace/` | 你自己的数据：素材简介、项目、设置（第一次运行时自动创建，不进 Git） |
| `examples/` | 模板：示例素材清单和示例时间线 |
| `music/` | 你的音乐（只在你电脑上，不进 Git） |
| `docs/` | 笔记和系统图 |
| `skills/`、`.claude-plugin/` | `jianying-cut` Claude 插件（转写、分析画面、生成剪映草稿） |
| `board/` | 剪辑台最初的 Claude artifact 版本（留作历史） |

## 当前状态
第 12 周期末项目：从 Claude artifact 导出为项目文件夹，AI 可在 Codex、Claude Code 和 GPT 之间切换，并加入了视频元数据。

---

## 附：jianying-cut 插件（原 README）

把视频素材交给 Claude，它不会直接渲染成片，而是生成一个**剪映草稿**。你打开剪映就能在时间线上拖片段、改字幕、换音乐，最后在剪映里导出。

## 三种风格

| 风格 | 素材 | 成片 |
|---|---|---|
| **口播干货** | 一个视频 = 一条成片 | 约 1 分钟（±30 秒）。开头放钩子，去掉口头禅和停顿，字幕经过校对，配乐压得很低 |
| **第一人称体验** | 一个文件夹 = 一条成片 | 约 1 分钟。Claude 看画面挑出高光，保留现场原声和惊叹，按体验过程排序 |
| **Vlog 卡点** | 一个文件夹 = 一条成片 | 约 1 分钟。先问你主题，自动选 BGM，画面按节拍切换 |

用的时候不需要描述需求，Claude 会弹出选项卡让你点选：风格、画幅、出稿方式（Vlog 还会问主题和情绪）。

**批量**：给一个文件夹即可。口播按文件逐个出草稿；第一人称和 Vlog 按子文件夹逐个出草稿。

## 分层剪辑台（可视化界面，v0.2 新增）

[`board/index.html`](board/index.html) 是一个可视化剪辑页面，作为 Claude artifact 运行：

```
选素材 + 视频类型 → Claude 粗剪成时间线（每段写着理由）→ 你拖动 / 和 Claude 对话修改 → 直接出片，或转剪映草稿
```

- **新建项目**：选原始视频；视频类型选口播干货、第一人称体验、Vlog 卡点，或选「其他」直接描述，也可以给一个参考视频，照着它的节奏剪。每次新建都是一个独立项目，存在 `workspace/projects/` 下。
- **项目菜单**：顶栏「项目」列出做过的所有项目，点一下就切换；也可以复制当前项目。下次打开会回到上次的项目。粗剪中途被打断（关了页面、电脑睡眠）时，点「从中断处继续」，已经做完的转写、画面分析不会重做。
- **左侧 Claude 抽屉**：在页面里直接和 Claude 说要改什么，Claude 改的就是这条时间线。选中某一段，点「问 Claude」，会自动带上这段的信息。
- **时间轴**：拖动、裁剪、剪开，支持双指捏合或 ⌘+滚轮缩放。
- **输出**：「直接出片」直接生成 mp4，不需要剪映；「转剪映草稿」（可选）按时间线原样生成草稿，同名会自动加 _v2，不会覆盖。
- **两种工作方式**（在设置里切换）：
  - **装成桌面 App**：本机直接运行转写、写草稿、出片。
  - **在 Claude App 里分屏**：这些本机操作交给旁边的 Claude Code。

**自己部署一个剪辑台**：在 Claude Code 里说「把 board/index.html 发布成 artifact，capabilities 设为 assets、db、downloads、user（profile）、desktop、sample（images）」。发布后，把文件里的 `ARTIFACT_URL` 改成你自己 artifact 的链接，再发布一次。

## 环境要求

- Apple 芯片（M 系列）的 Mac
- [剪映专业版](https://www.capcut.cn/)：**可选**，只有“转剪映草稿”才需要（已在 11.8 上测试）。没装也能直接出片。
- [Claude Code](https://claude.com/claude-code)（命令行或桌面 App 都可以）
- [Homebrew](https://brew.sh)（用来安装 ffmpeg）

## 安装

在 Claude Code 里输入：

```
/plugin marketplace add Albedovo/jianying-cut-plugin
/plugin install jianying-cut@jianying-cut
```

然后对 Claude 说"帮我配置 jianying-cut 的环境"，它会运行 `setup.sh`，安装 ffmpeg、Python 依赖，并创建曲库目录。首次转写时会自动下载语音识别模型，约 1.6GB。

> 不想用插件的话，也可以把 `skills/jianying-cut` 文件夹直接复制到 `~/.claude/skills/` 下。

## 使用

对 Claude 说：

```
帮我把 ~/Movies/素材/周末露营 剪成视频
```

Claude 会弹出选项卡，选好后就开始处理。做完打开剪映，就能在草稿列表里看到（剪映已经开着的话，回到首页刷新一下）。

之后要修改，直接说编号就行，例如"删掉 12 号""5 号字幕改成 xx""换一首更欢快的歌"。Claude 会生成 v2 草稿，不会覆盖你在剪映里改过的 v1。

## 背景音乐

曲库目录是 `~/Music/剪辑BGM`，有两个来源：

1. **剪映里的音乐**：在剪映中把喜欢的歌拖到时间线上试听一下，Claude 下次运行时会把它从剪映缓存复制到曲库，并直接使用剪映自带的节拍点来卡点。剪映的缓存文件里没有歌名，可以在 `~/Music/剪辑BGM/剪映/names.json` 里补上，例如 `{"7497791277711575081": "夏日旅行 欢快"}`。
2. **自己的音乐**：放进曲库目录即可，建议按情绪分子文件夹（欢快/、治愈/、热血/……），子文件夹名会作为标签。

⚠️ **版权**：剪映曲库里的音乐通常只授权在剪映、抖音内使用。草稿里引用的是缓存副本，会显示为本地音乐。商用或发布到其他平台前，请先确认授权，或者在剪映里换成曲库里的同一首歌（节奏相同，卡点位置不会变）。

## 限制

- 流程是单向的：剪映会加密它自己保存的草稿，所以 Claude 读不到你在剪映里做的修改。建议大的调整交给 Claude，细节最后在剪映里修。
- 草稿引用的是原始素材路径，素材文件不要移动或删除。
- 本工具基于开源库 [pyJianYingDraft](https://github.com/GuanYixuan/pyJianYingDraft)，剪映大版本更新后可能需要跟着升级。

## 文件结构

```
skills/jianying-cut/
  SKILL.md              工作流说明（Claude 读这个文件）
  setup.sh              环境安装
  presets/              风格预设，可复制一份改成自己的风格
  scripts/
    transcribe.py       语音转写（mlx-whisper）
    analyze_visual.py   画面分析和缩略图拼图
    bgm.py              曲库索引、剪映音乐导入、节拍检测
    build_draft.py      根据 cutlist.json 生成剪映草稿
```

**自定义风格**：复制 `presets/` 里的任意一个预设，改名、修改规则，再在 `SKILL.md` 第 0 步的风格选项里加上它。
