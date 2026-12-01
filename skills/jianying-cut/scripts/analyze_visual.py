#!/usr/bin/env python3
"""画面分析：切分镜头/片刻，打分，并生成带编号的缩略图拼图，供 Claude 看图挑选。

用法: analyze_visual.py <素材或文件夹> [...] -o <工作目录> [--max-shot 3.0] [--per-sheet 20]

输出:
  scenes.json   [{id, src, start, end, motion, bright, sharp, loud, thumb}]
  scenes.md     编号表格
  sheets/*.jpg  缩略图拼图（每格标注 编号 + 时间 + 文件名），用 Read 工具查看
指标都是 0–1 归一化（在本批素材内）：motion 画面运动量，bright 亮度，sharp 清晰度，loud 现场音量。
"""
import argparse, json, os, subprocess, sys
import numpy as np

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".avi", ".mkv", ".mts", ".insv", ".webm"}
FONT = "/System/Library/Fonts/Hiragino Sans GB.ttc"
AW, AH, AFPS = 160, 90, 4  # 分析用的小尺寸帧


def collect(inputs):
    out = []
    for p in inputs:
        p = os.path.abspath(os.path.expanduser(p))
        if os.path.isdir(p):
            for f in sorted(os.listdir(p)):
                if os.path.splitext(f)[1].lower() in VIDEO_EXT and not f.startswith("."):
                    out.append(os.path.join(p, f))
        else:
            out.append(p)
    return out


def duration(src):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                                capture_output=True, text=True, check=True).stdout.strip())


def gray_frames(src):
    cmd = ["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={AFPS},scale={AW}:{AH},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, AH, AW).astype(np.float32)


def loudness(src, n_frames):
    """每个分析帧对应的音量 (RMS)，无音轨时返回 0"""
    cmd = ["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "8000", "-f", "f32le", "-"]
    r = subprocess.run(cmd, capture_output=True)
    a = np.frombuffer(r.stdout, np.float32)
    if a.size == 0:
        return np.zeros(n_frames)
    hop = 8000 // AFPS
    m = min(n_frames, a.size // hop)
    rms = np.sqrt((a[: m * hop].reshape(m, hop) ** 2).mean(1)) if m else np.zeros(0)
    return np.pad(rms, (0, n_frames - m))


def segment(frames, dur, max_shot, cut_thresh):
    diff = np.r_[0, np.abs(np.diff(frames, axis=0)).mean((1, 2))]
    # 镜头切换：差异远高于局部中位数
    med = np.median(diff[1:]) if len(diff) > 1 else 0
    cuts = [0.0] + [i / AFPS for i in range(1, len(diff)) if diff[i] > max(cut_thresh, med * 4)] + [dur]
    bounds = []
    for s, e in zip(cuts, cuts[1:]):
        if e - s < 0.5 and bounds:
            bounds[-1] = (bounds[-1][0], e); continue
        n = max(1, int(round((e - s) / max_shot)))
        step = (e - s) / n
        bounds += [(s + k * step, s + (k + 1) * step) for k in range(n)]
    return bounds, diff


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--max-shot", type=float, default=3.0, help="长镜头按多少秒切成片刻")
    ap.add_argument("--cut-thresh", type=float, default=30.0)
    ap.add_argument("--per-sheet", type=int, default=20)
    a = ap.parse_args()

    from PIL import Image, ImageDraw, ImageFont

    srcs = collect(a.inputs)
    if not srcs:
        sys.exit("没有找到视频素材")
    os.makedirs(os.path.join(a.out, "thumbs"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "sheets"), exist_ok=True)

    scenes = []
    for src in srcs:
        print(f"分析: {os.path.basename(src)}", file=sys.stderr)
        dur = duration(src)
        fr = gray_frames(src)
        if len(fr) == 0:
            continue
        loud = loudness(src, len(fr))
        bounds, diff = segment(fr, dur, a.max_shot, a.cut_thresh)
        for s, e in bounds:
            i0, i1 = int(s * AFPS), max(int(s * AFPS) + 1, int(e * AFPS))
            seg = fr[i0:i1]
            if len(seg) == 0:
                continue
            lap = np.abs(seg[:, 1:-1, 1:-1] * 4 - seg[:, :-2, 1:-1] - seg[:, 2:, 1:-1] - seg[:, 1:-1, :-2] - seg[:, 1:-1, 2:])
            scenes.append({"src": src, "start": round(s, 2), "end": round(e, 2),
                           "motion": float(diff[i0 + 1:i1].mean()) if i1 - i0 > 1 else 0.0,
                           "bright": float(seg.mean()), "sharp": float(lap.mean()), "loud": float(loud[i0:i1].mean())})

    # 批内归一化
    for k in ("motion", "bright", "sharp", "loud"):
        v = np.array([x[k] for x in scenes])
        lo, hi = np.percentile(v, 2), np.percentile(v, 98)
        for x in scenes:
            x[k] = round(float(np.clip((x[k] - lo) / (hi - lo), 0, 1)) if hi > lo else 0.5, 2)

    # 缩略图（取片刻中点）
    font = ImageFont.truetype(FONT, 18)
    tw = 320
    for i, x in enumerate(scenes, 1):
        x["id"] = i
        th = os.path.join(a.out, "thumbs", f"S{i:03d}.jpg")
        mid = (x["start"] + x["end"]) / 2
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{mid:.2f}", "-i", x["src"], "-frames:v", "1",
                        "-vf", f"scale={tw}:{tw}:force_original_aspect_ratio=decrease", th], check=False)
        x["thumb"] = th

    sheets = []
    for b in range(0, len(scenes), a.per_sheet):
        batch = scenes[b:b + a.per_sheet]
        cols = 5
        rows = (len(batch) + cols - 1) // cols
        cell = (tw, tw + 28)
        sheet = Image.new("RGB", (cols * cell[0], rows * cell[1]), (20, 20, 20))
        d = ImageDraw.Draw(sheet)
        for j, x in enumerate(batch):
            cx, cy = (j % cols) * cell[0], (j // cols) * cell[1]
            try:
                im = Image.open(x["thumb"]); im.thumbnail((tw, tw))
                sheet.paste(im, (cx + (tw - im.width) // 2, cy + 28 + (tw - im.height) // 2))
            except Exception:
                pass
            label = f"S{x['id']}  {x['start']:.1f}-{x['end']:.1f}s  {os.path.basename(x['src'])[:14]}"
            d.text((cx + 6, cy + 4), label, fill=(255, 220, 0), font=font)
        p = os.path.join(a.out, "sheets", f"sheet_{b // a.per_sheet + 1:02d}.jpg")
        sheet.save(p, quality=80)
        sheets.append(p)

    with open(os.path.join(a.out, "scenes.json"), "w", encoding="utf-8") as f:
        json.dump(scenes, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.out, "scenes.md"), "w", encoding="utf-8") as f:
        f.write("| id | 文件 | 时间 | 运动 | 亮度 | 清晰 | 音量 |\n|---|---|---|---|---|---|---|\n")
        for x in scenes:
            f.write(f"| S{x['id']} | {os.path.basename(x['src'])} | {x['start']:.1f}–{x['end']:.1f} | {x['motion']} | {x['bright']} | {x['sharp']} | {x['loud']} |\n")
    print(json.dumps({"files": len(srcs), "scenes": len(scenes), "sheets": sheets}, ensure_ascii=False))


if __name__ == "__main__":
    main()
