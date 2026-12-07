#!/usr/bin/env python3
"""把「分层剪辑台」的时间线（timeline.json）原样转成剪映草稿。

用法: timeline_to_draft.py <timeline.json> [--name 草稿名] [--replace] [--draft-root 路径]

时间线格式（秒）：
  {title, fps, width, height,
   video: [{file, in, out, start, vol?, fill?}],
   text:  [{text, start, dur, pos: top|center|bottom, y?, size(px), bold?}],
   audio: [{file, in, out, start, gain, fadeIn?, fadeOut?}]}
片段按位置原样放置，有重叠的自动分到多条轨道。同名草稿已存在且没加 --replace 时，自动加 _v2、_v3…
"""
import argparse, json, os, re, shutil, sys
import pyJianYingDraft as jy
from pyJianYingDraft import TrackSpec, TrackType, Timerange

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_draft import probe, us, DEFAULT_ROOT  # noqa: E402

IMAGE_RE = re.compile(r"\.(jpe?g|png|webp|gif|bmp|tiff?|heic|heif)$", re.I)  # a photo is an image material, shown for out-in seconds

POS_Y = {"top": 0.72, "center": 0.0, "bottom": -0.75}


def lanes(items, key_end):
    """把有重叠的片段分到多条轨道，返回 [[item...], ...]"""
    out, ends = [], []
    for it in sorted(items, key=lambda x: x["start"]):
        for i, e in enumerate(ends):
            if e <= it["start"] + 1e-4:
                out[i].append(it); ends[i] = key_end(it); break
        else:
            out.append([it]); ends.append(key_end(it))
    return out


def free_name(folder, name, replace):
    if replace or not folder.has_draft(name):
        return name
    base = name.rsplit("_v", 1)[0] if name.rsplit("_v", 1)[-1].isdigit() else name
    n = 2
    while folder.has_draft(f"{base}_v{n}"):
        n += 1
    return f"{base}_v{n}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("--name")
    ap.add_argument("--replace", action="store_true")
    ap.add_argument("--draft-root", default=DEFAULT_ROOT)
    a = ap.parse_args()

    d = json.load(open(a.timeline, encoding="utf-8"))
    d = d.get("doc", d)
    W, H, FPS = int(d.get("width", 1080)), int(d.get("height", 1920)), int(d.get("fps", 30))
    if not os.path.isdir(a.draft_root):
        sys.exit("没找到剪映草稿文件夹：转剪映草稿需要先安装剪映专业版并打开一次。"
                 "不用剪映的话，用 render_timeline.py 直接出片。")
    folder = jy.DraftFolder(a.draft_root)
    name = free_name(folder, a.name or d.get("title") or "剪辑台草稿", a.replace)
    script = folder.create_draft(name, W, H, FPS, allow_replace=True)

    missing, infos, mats = [], {}, {}
    def media(path, kind):
        p = os.path.abspath(os.path.expanduser(path))
        if not os.path.exists(p):
            missing.append(path); return None, None
        if p not in mats:
            infos[p] = probe(p)
            mats[p] = jy.VideoMaterial(p) if kind == "video" else jy.AudioMaterial(p)
        return p, mats[p]

    n_v = n_t = n_a = 0
    for li, lane in enumerate(lanes(d.get("video", []), lambda x: x["start"] + x["out"] - x["in"])):
        tr = script.append_track(TrackSpec(TrackType.video, "主视频" if li == 0 else f"画中画{li}"))
        for it in lane:
            p, mat = media(it["file"], "video")
            if not mat:
                continue
            dur = us(it["out"]) - us(it["in"])
            cs, inf = None, infos[p]
            if it.get("fill", True) and inf.get("width"):
                k = max(W / inf["width"], H / inf["height"]) / min(W / inf["width"], H / inf["height"])
                if k > 1.001:
                    cs = jy.ClipSettings(scale_x=k, scale_y=k)
            if IMAGE_RE.search(p):  # no source range or sound for a photo
                seg = jy.VideoSegment(mat, Timerange(us(it["start"]), dur), clip_settings=cs)
            else:
                seg = jy.VideoSegment(mat, Timerange(us(it["start"]), dur), source_timerange=Timerange(us(it["in"]), dur),
                                      volume=float(it.get("vol", 1.0)), clip_settings=cs)
            script.add_segment(seg, tr)
            n_v += 1

    for li, lane in enumerate(lanes(d.get("text", []), lambda x: x["start"] + x["dur"])):
        tr = script.append_track(TrackSpec(TrackType.text, f"文字{li + 1}"))
        for it in lane:
            if not str(it.get("text", "")).strip():
                continue
            y = it.get("y", POS_Y.get(it.get("pos", "bottom"), -0.75))
            style = jy.TextStyle(size=max(2.0, float(it.get("size", 64)) * 120 / H), bold=bool(it.get("bold", False)),
                                 align=1, auto_wrapping=True, color=(1, 1, 1))
            script.add_segment(jy.TextSegment(it["text"], Timerange(us(it["start"]), us(it["dur"])), style=style,
                                              border=jy.TextBorder(width=40), clip_settings=jy.ClipSettings(transform_y=y)), tr)
            n_t += 1

    for li, lane in enumerate(lanes(d.get("audio", []), lambda x: x["start"] + x["out"] - x["in"])):
        tr = script.append_track(TrackSpec(TrackType.audio, f"音频{li + 1}"))
        for it in lane:
            p, mat = media(it["file"], "audio")
            if not mat:
                continue
            dur = us(it["out"]) - us(it["in"])
            seg = jy.AudioSegment(mat, Timerange(us(it["start"]), dur), source_timerange=Timerange(us(it["in"]), dur),
                                  volume=float(it.get("gain", 1.0)))
            fi, fo = us(it.get("fadeIn", 0) or 0), us(it.get("fadeOut", 0) or 0)
            if fi or fo:
                seg.add_fade(fi, fo)
            script.add_segment(seg, tr)
            n_a += 1

    script.save()
    draft_dir = os.path.join(a.draft_root, name)
    shutil.copy(os.path.join(draft_dir, "draft_content.json"), os.path.join(draft_dir, "draft_info.json"))
    print(json.dumps({"draft": draft_dir, "name": name, "video": n_v, "text": n_t, "audio": n_a,
                      "missing": sorted(set(missing))}, ensure_ascii=False))


if __name__ == "__main__":
    main()
