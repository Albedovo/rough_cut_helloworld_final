---
name: jianying-cut
description: 把视频素材粗剪成剪映草稿（不直接渲染成片），用户再到剪映里精修。内置三种风格：口播干货、第一人称体验、vlog 卡点（自动选剪映或本地 BGM 并按节拍剪），支持批量。当用户说"剪视频""粗剪""做个口播/vlog/卡点视频""生成剪映草稿""去气口""批量出视频"时使用。
---

# 剪映粗剪工作流

原则：**不渲染成片**。Claude 只产出剪映草稿，用户在剪映时间线上拖动、改字幕、调音乐，最后在剪映里导出。

## 路径

- `PY=~/.local/share/jianying-cut/venv/bin/python`
- `SK=<本 skill 所在目录>`（加载本 skill 时显示的 base directory）。脚本在 `$SK/scripts/`，风格预设在 `$SK/presets/`。
- 如果 `$PY` 不存在，先运行 `bash $SK/setup.sh`（会安装 ffmpeg、uv 和 Python 依赖）。

## 第 0 步：用选项卡收集需求（不要让用户打字描述）

用 **AskUserQuestion** 一次问完（用户已经说清楚的项就跳过）：

1. **风格**：口播干货 / 第一人称体验 / Vlog 卡点
2. **画幅**：竖屏 9:16（推荐）/ 横屏 16:9 / 跟随素材
3. **出稿方式**：直接出草稿（推荐）/ 先给我看剪辑方案

如果用户没给素材路径，用普通文字问一句"素材在哪个文件或文件夹？"。

选了 **Vlog 卡点** 时，再用 AskUserQuestion 问一轮：
- **主题**：旅行 / 美食 / 日常生活 / 运动户外（用户可以选 Other 自由填写）
- **音乐情绪**：按主题自动选（推荐）/ 欢快 / 治愈 / 热血

然后**读对应的预设文件** `$SK/presets/<风格>.md`，按里面的规则执行。画幅对应 `canvas`：竖屏 `{"width":1080,"height":1920,"fps":30}`，横屏 `{"width":1920,"height":1080,"fps":30}`，跟随素材则不写 `canvas`。

## 批量规则

- **口播干货**：一个视频文件出一条成片。给的是文件夹时，处理里面所有视频，转写用 `transcribe.py <所有文件> -o 工作目录 --each`。
- **第一人称 / Vlog**：一个文件夹出一条成片。如果给的文件夹里有多个子文件夹（且各自都有视频），就每个子文件夹出一条。
- 工作目录统一建在素材旁边：`<素材目录>/_claude_work/<项目名>/`。
- 草稿命名：`<项目名>_<风格>_v1`。
- 选了"直接出草稿"时，全部做完再统一汇报，中途不打断用户；选了"先看方案"时，所有方案一次性列出，等用户确认后再一起生成。
- 转写、分析耗时较长（每 10 分钟素材约 1 分钟），用后台运行。

## 脚本

| 脚本 | 作用 |
|---|---|
| `$PY $SK/scripts/transcribe.py <文件...> -o <目录> [--each]` | 语音转写 → `transcript.json`、`transcript.md`（带编号的短句字幕） |
| `$PY $SK/scripts/analyze_visual.py <文件或文件夹...> -o <目录> [--max-shot 3]` | 切分片刻、打分 → `scenes.json`、`scenes.md`、`sheets/*.jpg`（缩略图拼图，**用 Read 工具看图**） |
| `$PY $SK/scripts/bgm.py index` | 导入剪映里用过的音乐，扫描 `~/Music/剪辑BGM`，输出曲库表格（BPM、能量、时长） |
| `$PY $SK/scripts/build_draft.py <cutlist.json> [--replace]` | 生成剪映草稿，并输出 `edl.md`、`subtitles.srt` |

## cutlist.json 字段

```json
{
  "draft_name": "项目名_风格_v1",
  "canvas": {"width": 1080, "height": 1920, "fps": 30},
  "fill": true,
  "clips": [
    {"lines": [1, 3], "note": "开场"},
    {"scene": "S12", "beats": 4, "in": 3.2},
    {"src": "/绝对路径/x.mp4", "in": 2.0, "out": 5.5, "volume": 0.6}
  ],
  "tighten": {"enabled": true, "gap": 0.4, "pad": 0.1},
  "clip_volume": 1.0,
  "beat_sync": {"every": 2, "start": "downbeat"},
  "max_duration": 75,
  "subtitles": true,
  "subtitle_overrides": {"2": "改正后的字幕"},
  "drop_subtitles": [9],
  "subtitle_style": {"size": 6, "y": -0.75, "color": [1,1,1], "border": true, "bold": false},
  "texts": [{"text": "标题", "start": 0, "end": 3, "y": 0.6, "size": 10}],
  "music": [{"src": "/绝对路径/bgm.m4a", "start": 0, "end": null, "volume": 0.25, "fade_in": 1, "fade_out": 2}]
}
```

- `clips` 按成片顺序排列。片段有三种写法：`lines`（转写编号区间，同一源文件）、`scene`（画面分析编号）、`src/in/out`（秒）。
- `tighten` 用逐词时间戳去掉停顿，单个 clip 可以写 `"tighten": false` 关闭。
- `beat_sync`：按 `music[0]` 的节拍重新分配每个片段的时长（默认每段 `every` 拍，单段可用 `beats` 覆盖），音乐从第一个强拍开始。优先使用剪映自带的节拍数据。
- `fill`：素材比例和画布不一致时放大铺满（不留黑边）。
- `clip_volume` 设置原声音量，0 为静音；单个片段可以用 `volume` 覆盖。
- 字幕会自动从转写结果映射到成片时间；`subtitle_overrides` 改字，`drop_subtitles` 删除条目。
- `music.end` 为 null 表示到成片结尾；音乐不够长时自动循环（卡点模式除外）。

## 交付

汇报内容：每个草稿的名字、时长、片段数、字幕数、所用 BGM、`warnings`（如有）。并提醒用户：
- 打开剪映即可在草稿列表里看到（剪映已打开的话，返回首页或重启一下）
- 草稿引用的是原素材路径，不要移动或删除素材
- 之后的修改可以直接说编号，比如"删 12 号""5 号字幕改成 xx""换一首更欢快的"。Claude 会生成 v2，不会覆盖 v1

## 注意

- 已在 Mac 剪映 11.8 上验证，可以正常打开本流程生成的草稿。
- 剪映会加密它自己保存的草稿，**Claude 读不到用户在剪映里改过的内容**，所以流程是单向的：Claude → 剪映。迭代时递增版本号，只有用户明确要求覆盖时才加 `--replace`。
- 不要修改或删除用户自己的其他草稿。
- 要删除草稿时，让用户在剪映首页的草稿上右键删除。剪映运行时直接删文件夹，剪映会把草稿重新写回来。
- 剪映曲库里的音乐授权通常只限在剪映、抖音内使用。Claude 引用的是缓存副本，草稿里会显示为本地音乐。提醒用户：如果要商用或发到其他平台，先确认版权。
