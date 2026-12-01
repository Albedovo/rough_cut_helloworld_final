#!/bin/bash
# jianying-cut 环境安装：Apple 芯片 Mac + 剪映专业版
set -e
VENV="$HOME/.local/share/jianying-cut/venv"
ok() { printf "  ✓ %s\n" "$1"; }
fail() { printf "  ✗ %s\n" "$1"; exit 1; }

echo "检查环境…"
[ "$(uname -s)" = "Darwin" ] || fail "只支持 macOS"
[ "$(uname -m)" = "arm64" ] || fail "需要 Apple 芯片（M 系列）的 Mac，语音识别用的是 mlx-whisper"
ok "Apple 芯片 Mac"

DRAFTS="$HOME/Movies/JianyingPro/User Data/Projects/com.lveditor.draft"
if [ -d "$DRAFTS" ]; then ok "剪映草稿目录"; else echo "  ! 没找到剪映草稿目录：请先安装剪映专业版并打开一次"; fi

if ! command -v brew >/dev/null 2>&1; then
  command -v ffmpeg >/dev/null && command -v uv >/dev/null || fail "需要 Homebrew 来安装 ffmpeg 和 uv：https://brew.sh"
fi
command -v ffmpeg >/dev/null 2>&1 || { echo "  安装 ffmpeg…"; brew install ffmpeg; }
ok "ffmpeg"
command -v uv >/dev/null 2>&1 || { echo "  安装 uv…"; brew install uv; }
ok "uv"

if [ ! -x "$VENV/bin/python" ]; then
  echo "  创建 Python 环境…"
  uv venv -q --python 3.11 "$VENV"
fi
echo "  安装依赖（首次约 1–2 分钟）…"
uv pip install -q --python "$VENV/bin/python" \
  "pyJianYingDraft==0.3.1" "mlx-whisper==0.4.3" "librosa==0.11.0" "pillow>=11" "numpy>=2"
"$VENV/bin/python" -c "import pyJianYingDraft, mlx_whisper, librosa, PIL" && ok "Python 依赖"

mkdir -p "$HOME/Music/剪辑BGM"
ok "曲库目录 ~/Music/剪辑BGM（剪映里用过的音乐会自动导入）"
echo "完成。首次转写时会自动下载语音识别模型（约 1.6GB）。"
