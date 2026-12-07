#!/usr/bin/env python3
"""把「分层剪辑台」的时间线直接渲染成 mp4（和剪辑台里“直接出片”同一套做法）。

用法: render_timeline.py <timeline.json> -o <输出.mp4> [--work 临时目录]

画面层（裁切铺满或留边）+ 文字层（透明 PNG 叠加）+ 声音层（配乐 + 保留原声的画面片段）。
"""
import argparse, json, os, re, subprocess, sys, tempfile

IMAGE_RE = re.compile(r"\.(jpe?g|png|webp|gif|bmp|tiff?|heic|heif)$", re.I)  # photos are looped for their length

FONT = "/System/Library/Fonts/Hiragino Sans GB.ttc"


def r3(x):
    return round(float(x), 3)


def end(it):
    return it["start"] + (it["dur"] if "dur" in it else it["out"] - it["in"])


def text_png(it, W, H, path):
    from PIL import Image, ImageDraw, ImageFont
    size = max(8, int(it.get("size", 64)))
    font = ImageFont.truetype(FONT, size)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    lines, line = [], ""
    for ch in str(it["text"]):
        if d.textlength(line + ch, font=font) > W * 0.86 and line:
            lines.append(line); line = ch
        else:
            line += ch
    if line:
        lines.append(line)
    lh, bh = size * 1.18, len(lines) * size * 1.18
    pos = it.get("pos", "bottom")
    y = H * 0.08 if pos == "top" else (H - bh) / 2 if pos == "center" else H - bh - H * 0.08
    for ln in lines:
        w = d.textlength(ln, font=font)
        d.text(((W - w) / 2, y), ln, font=font, fill=(255, 255, 255, 255),
               stroke_width=max(2, int(size * 0.06)), stroke_fill=(0, 0, 0, 140))
        y += lh
    im.save(path)


def ff(args):
    r = subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg 失败：" + r.stderr.strip()[-600:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--work")
    a = ap.parse_args()
    d = json.load(open(a.timeline, encoding="utf-8"))
    d = d.get("doc", d)
    W, H, fps = int(d.get("width", 1080)), int(d.get("height", 1920)), int(d.get("fps", 30))
    items = d.get("video", []) + d.get("text", []) + d.get("audio", [])
    T = max([end(x) for x in items] + [1])
    work = a.work or tempfile.mkdtemp(prefix="cutboard_")
    os.makedirs(os.path.join(work, "text"), exist_ok=True)
    vid, aud = os.path.join(work, "video.mp4"), os.path.join(work, "audio.wav")

    # 画面层
    args, g, last = ["-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={fps}:d={r3(T)}"], [], "0:v"
    for n, v in enumerate(d.get("video", []), 1):
        if IMAGE_RE.search(v["file"]):
            args += ["-loop", "1", "-framerate", str(fps), "-t", str(r3(v["out"])), "-i", v["file"]]
        else:
            args += ["-i", v["file"]]
        fit = f"force_original_aspect_ratio=increase,crop={W}:{H}" if v.get("fill") else f"force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2"
        g.append(f"[{n}:v]trim=start={r3(v['in'])}:end={r3(v['out'])},setpts=PTS-STARTPTS+{r3(v['start'])}/TB,scale={W}:{H}:{fit},setsar=1[c{n}]")
        g.append(f"[{last}][c{n}]overlay=eof_action=pass[o{n}]"); last = f"o{n}"
    ff(args + (["-filter_complex", ";".join(g), "-map", f"[{last}]"] if g else ["-map", "0:v"]) +
       ["-an", "-r", str(fps), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", vid])

    # 声音层：配乐 + 保留原声的画面片段
    A = list(d.get("audio", [])) + [{"file": v["file"], "in": v["in"], "out": v["out"], "start": v["start"], "gain": v["vol"]}
                                    for v in d.get("video", []) if float(v.get("vol", 0) or 0) > 0 and not IMAGE_RE.search(v["file"])]
    if A:
        args, g = [], []
        for i, x in enumerate(A):
            args += ["-i", x["file"]]
            fade = ""
            if x.get("fadeIn"):
                fade += f",afade=t=in:d={r3(x['fadeIn'])}"
            if x.get("fadeOut"):
                fade += f",afade=t=out:st={r3(x['out'] - x['in'] - x['fadeOut'])}:d={r3(x['fadeOut'])}"
            g.append(f"[{i}:a]atrim=start={r3(x['in'])}:end={r3(x['out'])},asetpts=PTS-STARTPTS{fade},volume={r3(x.get('gain', 1))},adelay={int(x['start'] * 1000)}:all=1[a{i}]")
        g.append("".join(f"[a{i}]" for i in range(len(A))) + (f"amix=inputs={len(A)}:normalize=0:dropout_transition=0," if len(A) > 1 else "") + f"apad,atrim=end={r3(T)}[mix]")
        ff(args + ["-filter_complex", ";".join(g), "-map", "[mix]", "-ac", "2", "-ar", "48000", aud])

    # 文字层 + 合成
    args, g, last = ["-i", vid], [], "0:v"
    for n, x in enumerate([t for t in d.get("text", []) if str(t.get("text", "")).strip()], 1):
        p = os.path.join(work, "text", f"{n}.png"); text_png(x, W, H, p)
        args += ["-loop", "1", "-framerate", str(fps), "-t", str(r3(T)), "-i", p]
        g.append(f"[{last}][{n}:v]overlay=enable='between(t,{r3(x['start'])},{r3(end(x))})'[v{n}]"); last = f"v{n}"
    n_inputs = 1 + len(g)  # 画面 + 每条文字一张 PNG，声音排在它们后面
    if A:
        args += ["-i", aud]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    ff(args + (["-filter_complex", ";".join(g), "-map", f"[{last}]"] if g else ["-map", "0:v"]) +
       (["-map", f"{n_inputs}:a", "-c:a", "aac", "-b:a", "192k"] if A else []) +
       ["-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-t", str(r3(T)), a.out])
    print(json.dumps({"file": os.path.abspath(a.out), "duration": r3(T), "pieces": len(items)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
