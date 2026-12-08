#!/usr/bin/env python3
"""根据 cutlist.json 生成剪映草稿（不渲染视频）

用法: build_draft.py <cutlist.json> [--transcript transcript.json] [--replace] [--draft-root 路径]
                     [--plan-only] [--timeline-out timeline.json]

--plan-only 只计算方案、不写剪映草稿；--timeline-out 输出「分层剪辑台」能打开的时间线（含每段理由 why）。

cutlist.json 格式见 SKILL.md。输出:
  - 剪映草稿文件夹（打开剪映即可看到，可在时间线上继续精修）
  - 工作目录下 subtitles.srt（成片时间轴的字幕）和 edl.md（剪辑清单）
"""
import argparse, json, os, shutil, subprocess, sys
import pyJianYingDraft as jy
from pyJianYingDraft import TrackSpec, TrackType, Timerange

US = 1_000_000


class _NullScript:
    """--plan-only 时代替剪映草稿对象，吞掉所有写操作"""
    def __getattr__(self, name):
        return lambda *a, **k: None
DEFAULT_ROOT = os.path.expanduser("~/Movies/JianyingPro/User Data/Projects/com.lveditor.draft")


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate:stream_side_data=rotation",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    try:
        dur = float(d["format"]["duration"])
    except (KeyError, ValueError):
        dur = 0.0  # a photo has no duration
    info = {"duration": dur}
    for s in d.get("streams", []):
        if s.get("codec_type") == "video" and "width" in s:
            w, h = s["width"], s["height"]
            rot = next((abs(int(sd.get("rotation", 0))) for sd in s.get("side_data_list", []) if "rotation" in sd), 0)
            if rot in (90, 270):
                w, h = h, w
            num, den = map(int, s.get("r_frame_rate", "30/1").split("/"))
            info.update(width=w, height=h, fps=round(num / den) if den else 30)
            break
    return info


def us(t):
    return int(round(t * US))


def speech_spans(lines, src, t0, t1, gap, pad):
    """在 [t0,t1] 内按词时间戳找出说话区间，合并间隔<=gap 的词，两端加 pad"""
    words = [w for ln in lines if ln["src"] == src for w in ln.get("words", [])
             if w["e"] > t0 and w["s"] < t1]
    if not words:
        return [(t0, t1)]
    spans = []
    for w in sorted(words, key=lambda w: w["s"]):
        s, e = max(w["s"], t0), min(w["e"], t1)
        if spans and s - spans[-1][1] <= gap:
            spans[-1][1] = max(spans[-1][1], e)
        else:
            spans.append([s, e])
    out = []
    for s, e in spans:
        s, e = max(t0, s - pad), min(t1, e + pad)
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def srt_time(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cutlist")
    ap.add_argument("--transcript")
    ap.add_argument("--replace", action="store_true", help="覆盖同名草稿")
    ap.add_argument("--draft-root", default=DEFAULT_ROOT)
    ap.add_argument("--plan-only", action="store_true", help="只出方案，不写剪映草稿")
    ap.add_argument("--timeline-out", help="输出剪辑台时间线 JSON 的路径")
    a = ap.parse_args()

    workdir = os.path.dirname(os.path.abspath(a.cutlist))
    cl = json.load(open(a.cutlist, encoding="utf-8"))
    tpath = a.transcript or os.path.join(workdir, "transcript.json")
    lines = json.load(open(tpath, encoding="utf-8")) if os.path.exists(tpath) else []
    by_id = {ln["id"]: ln for ln in lines}

    tighten = cl.get("tighten", {})
    gap, pad = tighten.get("gap", 0.5), tighten.get("pad", 0.12)

    spath = os.path.join(workdir, "scenes.json")
    scenes = {x["id"]: x for x in json.load(open(spath, encoding="utf-8"))} if os.path.exists(spath) else {}
    base_vol = cl.get("clip_volume", 1.0)

    # 1) 展开片段 → pieces: dict(src, s, e, note, vol, beats)
    pieces, warnings = [], []
    for c in cl["clips"]:
        vol = c.get("volume", base_vol)
        if "scene" in c:
            sc = scenes[int(str(c["scene"]).lstrip("Ss"))]
            src, t0, t1 = sc["src"], c.get("in", sc["start"]), c.get("out", sc["end"])
        elif "lines" in c:
            ids = c["lines"]
            first, last = by_id[ids[0]], by_id[ids[-1]]
            if first["src"] != last["src"]:
                sys.exit(f"片段 {ids} 跨了不同源文件，请拆开")
            src, t0, t1 = first["src"], first["start"] - c.get("pad_in", pad), last["end"] + c.get("pad_out", pad)
        else:
            src, t0, t1 = os.path.abspath(os.path.expanduser(c["src"])), c["in"], c["out"]
        t0 = max(0.0, t0)
        if t1 - t0 <= 0.05:
            warnings.append(f"片段 {json.dumps(c, ensure_ascii=False)} 的入点不在出点之前，已跳过")
            continue
        do_tight = c.get("tighten", tighten.get("enabled", False))
        spans = speech_spans(lines, src, t0, t1, gap, pad) if (do_tight and lines) else [(t0, t1)]
        for s_, e_ in spans:
            if e_ - s_ > 0.05:
                pieces.append({"src": src, "s": s_, "e": e_, "note": c.get("why") or c.get("note", ""), "vol": vol, "beats": c.get("beats")})
    if not pieces:
        sys.exit("cutlist 里没有片段")

    infos = {}
    for p_ in pieces:
        if p_["src"] not in infos:
            if not os.path.exists(p_["src"]):
                sys.exit(f"找不到素材: {p_['src']}")
            infos[p_["src"]] = probe(p_["src"])
        p_["e"] = min(p_["e"], infos[p_["src"]]["duration"])

    # 1b) 卡点：按音乐节拍重新分配每个片段的时长
    bs = cl.get("beat_sync")
    if bs:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import bgm
        m0 = cl["music"][bs.get("music", 0)]
        ana = bgm.analyze(os.path.abspath(os.path.expanduser(m0["src"])))
        beats = ana["beats"]
        first_beat = ana["downbeats"][0] if (bs.get("start", "downbeat") == "downbeat" and ana["downbeats"]) else (beats[0] if beats else 0)
        first_beat = m0.get("source_in", first_beat)
        grid = [0.0] + [b - first_beat for b in beats if b > first_beat + 0.05]
        every, maxd = bs.get("every", 2), cl.get("max_duration")
        k, synced = 0, []
        for p_ in pieces:
            n = p_["beats"] or every
            avail = p_["e"] - p_["s"]
            while n > 1 and k + n < len(grid) and grid[k + n] - grid[k] > avail:
                n -= 1
            if k + n >= len(grid):
                warnings.append("音乐节拍用完了，后面的片段没放进去"); break
            if maxd and grid[k + n] > maxd + 0.01:
                break
            dur_us = us(grid[k + n]) - us(grid[k])
            if dur_us > us(avail):
                warnings.append(f"{os.path.basename(p_['src'])} {p_['s']:.1f}s 素材不够一拍，该处会轻微错拍")
                dur_us = us(avail)
            p_["dur_us"] = dur_us
            synced.append(p_)
            k += n
        pieces = synced
        m0.setdefault("source_in", first_beat)
        m0.setdefault("start", 0)

    first = infos[pieces[0]["src"]]
    cv = cl.get("canvas", {})
    W, H, FPS = cv.get("width", first.get("width", 1920)), cv.get("height", first.get("height", 1080)), cv.get("fps", first.get("fps", 30))

    # 2) 建草稿
    name = cl.get("draft_name", "Claude粗剪")
    if a.plan_only:
        script = _NullScript()
    else:
        if not os.path.isdir(a.draft_root):
            sys.exit("没找到剪映草稿文件夹：写剪映草稿需要先安装剪映专业版并打开一次。"
                     "不用剪映的话，加 --plan-only --timeline-out 出时间线，再用 render_timeline.py 直接出片。")
        folder = jy.DraftFolder(a.draft_root)
        if folder.has_draft(name) and not a.replace:
            sys.exit(f"草稿「{name}」已存在。加 --replace 覆盖，或改 draft_name")
        script = folder.create_draft(name, W, H, FPS, allow_replace=True)
    board = {"version": 1, "title": name, "fps": FPS, "width": W, "height": H, "video": [], "text": [], "audio": []}
    px = lambda size: round(size * H / 120)  # 剪映字号 → 画布像素（近似）
    posof = lambda y: "bottom" if y < -0.3 else ("top" if y > 0.3 else "center")
    vtrack = script.append_track(TrackSpec(TrackType.video, "主视频"))

    mats = {src: (None if a.plan_only else jy.VideoMaterial(src)) for src in infos}
    placed, t = [], 0
    for p_ in pieces:
        src, s = p_["src"], p_["s"]
        dur = p_.get("dur_us") or (us(p_["e"]) - us(s))
        cs = None
        inf = infos[src]
        if cl.get("fill", False) and inf.get("width"):
            k = max(W / inf["width"], H / inf["height"]) / min(W / inf["width"], H / inf["height"])
            k *= float(cl.get("zoom", 1.0))  # 放大裁边（如去水印）
            if k > 1.001:
                cs = jy.ClipSettings(scale_x=k, scale_y=k)
        if not a.plan_only:
            script.add_segment(jy.VideoSegment(mats[src], Timerange(t, dur), source_timerange=Timerange(us(s), dur),
                                               volume=p_["vol"], clip_settings=cs), vtrack)
        placed.append((src, s, s + dur / US, t / US, p_["note"]))
        board["video"].append({"id": f"v{len(placed)}", "label": f"{len(placed)}. {os.path.basename(src)}", "file": src,
                               "in": round(s, 3), "out": round(s + dur / US, 3), "start": round(t / US, 3),
                               "why": p_["note"], "vol": p_["vol"], "fill": bool(cl.get("fill", False))})
        t += dur
    total = t / US

    # 3) 字幕：把原素材时间映射到成片时间
    overrides = {str(k): v for k, v in cl.get("subtitle_overrides", {}).items()}
    drop = set(cl.get("drop_subtitles", []))
    subs = []
    if cl.get("subtitles", True) and lines:
        for ln in lines:
            if ln["id"] in drop:
                continue
            spans = []
            for src, s, e, tl, _ in placed:
                if src == ln["src"] and ln["end"] > s and ln["start"] < e:
                    spans.append((tl + max(ln["start"], s) - s, tl + min(ln["end"], e) - s))
            if not spans:
                continue
            spans.sort()
            text = overrides.get(str(ln["id"]), ln["text"])
            if text:
                subs.append({"id": ln["id"], "start": spans[0][0], "end": spans[-1][1], "text": text})
        subs.sort(key=lambda x: x["start"])
        for i in range(len(subs) - 1):  # 不重叠，并补上短间隙让字幕不闪
            nxt = subs[i + 1]["start"]
            if subs[i]["end"] > nxt or nxt - subs[i]["end"] < 0.3:
                subs[i]["end"] = nxt
        subs = [x for x in subs if x["end"] - x["start"] > 0.05]

    st = cl.get("subtitle_style", {})
    if subs:
        ttrack = script.append_track(TrackSpec(TrackType.text, "字幕"))
        style = jy.TextStyle(size=st.get("size", 6.0), color=tuple(st.get("color", [1, 1, 1])), align=1,
                             bold=st.get("bold", False), auto_wrapping=True)
        border = jy.TextBorder(color=tuple(st.get("border_color", [0, 0, 0])), width=st.get("border_width", 40)) if st.get("border", True) else None
        clip = jy.ClipSettings(transform_y=st.get("y", -0.75))
        last_end = 0
        for x in subs:
            s0, e0 = max(us(x["start"]), last_end), us(x["end"])
            if e0 - s0 < 30000:
                continue
            script.add_segment(jy.TextSegment(x["text"], Timerange(s0, e0 - s0), style=style, border=border, clip_settings=clip), ttrack)
            board["text"].append({"id": f"s{x['id']}", "text": x["text"], "start": round(s0 / US, 3), "dur": round((e0 - s0) / US, 3),
                                  "pos": posof(st.get("y", -0.75)), "y": st.get("y", -0.75), "size": px(st.get("size", 6.0)),
                                  "kind": "subtitle", "bold": st.get("bold", False), "why": f"转写第 {x['id']} 句"})
            last_end = e0

    # 4) 额外文字（标题等）
    for i, tx in enumerate(cl.get("texts", [])):
        board["text"].append({"id": f"t{i+1}", "text": tx["text"], "start": tx["start"], "dur": round(tx["end"] - tx["start"], 3),
                              "pos": posof(tx.get("y", 0.6)), "y": tx.get("y", 0.6), "size": px(tx.get("size", 10)),
                              "kind": "title", "bold": True, "why": tx.get("why", "标题")})
        tr = script.append_track(TrackSpec(TrackType.text, f"文字{i+1}"))
        script.add_segment(jy.TextSegment(tx["text"], Timerange(us(tx["start"]), us(tx["end"]) - us(tx["start"])),
                                          style=jy.TextStyle(size=tx.get("size", 10), bold=True, align=1, color=tuple(tx.get("color", [1, 1, 1]))),
                                          border=jy.TextBorder(width=40),
                                          clip_settings=jy.ClipSettings(transform_y=tx.get("y", 0.6))), tr)

    # 5) 配乐（不够长就循环）
    for i, m in enumerate(cl.get("music", [])):
        mpath = os.path.abspath(os.path.expanduser(m["src"]))
        mdur = probe(mpath)["duration"]
        start, end = m.get("start", 0), min(m.get("end") or total, total)
        src_in = m.get("source_in", 0)
        atrack = script.append_track(TrackSpec(TrackType.audio, m.get("name", f"配乐{i+1}")))
        amat = None if a.plan_only else jy.AudioMaterial(mpath)
        pos, segs = start, []
        while end - pos > 0.1:
            length = min(end - pos, mdur - src_in)
            seg = None if a.plan_only else jy.AudioSegment(amat, Timerange(us(pos), us(length)), source_timerange=Timerange(us(src_in), us(length)),
                                                            volume=m.get("volume", 0.3))
            segs.append(seg)
            board["audio"].append({"id": f"a{i+1}_{len(segs)}", "label": m.get("name") or os.path.basename(mpath), "file": mpath,
                                   "in": round(src_in, 3), "out": round(src_in + length, 3), "start": round(pos, 3),
                                   "gain": m.get("volume", 0.3), "why": m.get("why", "配乐")})
            pos += length; src_in = 0
        mine = [x for x in board["audio"] if x["id"].startswith(f"a{i+1}_")]
        if mine:
            mine[0]["fadeIn"] = m.get("fade_in", 0); mine[-1]["fadeOut"] = m.get("fade_out", 0)
        if segs and not a.plan_only:
            fi, fo = us(m.get("fade_in", 0)), us(m.get("fade_out", 0))
            if len(segs) == 1:
                if fi or fo: segs[0].add_fade(fi, fo)
            else:
                if fi: segs[0].add_fade(fi, 0)
                if fo: segs[-1].add_fade(0, fo)
            for seg in segs:
                script.add_segment(seg, atrack)

    draft_dir = None
    if not a.plan_only:
        script.save()
        draft_dir = os.path.join(a.draft_root, name)
        # Mac 版剪映读 draft_info.json，Windows 版读 draft_content.json，两份都写
        shutil.copy(os.path.join(draft_dir, "draft_content.json"), os.path.join(draft_dir, "draft_info.json"))
    if a.timeline_out:
        with open(a.timeline_out, "w", encoding="utf-8") as f:
            json.dump(board, f, ensure_ascii=False, indent=1)

    # 6) 输出 srt 和剪辑清单
    with open(os.path.join(workdir, "subtitles.srt"), "w", encoding="utf-8") as f:
        for i, x in enumerate(subs, 1):
            f.write(f"{i}\n{srt_time(x['start'])} --> {srt_time(x['end'])}\n{x['text']}\n\n")
    with open(os.path.join(workdir, "edl.md"), "w", encoding="utf-8") as f:
        f.write(f"# {name}\n\n成片时长 {total:.1f}s，{len(placed)} 个片段，{len(subs)} 条字幕\n\n| # | 成片位置 | 源文件 | 源时间 | 备注 |\n|---|---|---|---|---|\n")
        for i, (src, s, e, tl, note) in enumerate(placed, 1):
            f.write(f"| {i} | {tl:.2f}s | {os.path.basename(src)} | {s:.2f}–{e:.2f} | {note} |\n")

    print(json.dumps({"draft": draft_dir, "duration": round(total, 2), "clips": len(placed), "subtitles": len(subs),
                      "canvas": [W, H, FPS], "warnings": sorted(set(warnings))}, ensure_ascii=False))


if __name__ == "__main__":
    main()
