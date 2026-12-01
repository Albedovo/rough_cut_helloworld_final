#!/usr/bin/env python3
"""BGM 曲库：建索引（节奏/能量/时长/标签）和节拍检测。

用法:
  bgm.py index [曲库目录]     先导入剪映缓存里的音乐，再扫描曲库，输出 <曲库>/bgm_index.json 并打印摘要表
  bgm.py beats <音乐文件>     打印节拍时间点 JSON（带缓存）

曲库默认 ~/Music/剪辑BGM，可用环境变量 JIANYING_BGM_DIR 覆盖。
剪映里用过/试听下载过的音乐会自动复制到 <曲库>/剪映/（剪映缓存可能被清理，复制一份更稳），
并使用剪映自带的节拍数据（.beat，含小节强拍）。剪映音乐没有曲名，以 resourceId 命名，可在
<曲库>/剪映/names.json 里写 {"resourceId": "曲名 风格"} 补充。
自己的音乐建议按情绪建子文件夹，如 欢快/ 治愈/ 动感/ 史诗/ 轻松/，子文件夹名和文件名会作为标签。
"""
import hashlib, json, os, sys, time

AUDIO_EXT = {".mp3", ".m4a", ".wav", ".aac", ".flac", ".ogg"}
BGM_DIR = os.path.expanduser(os.environ.get("JIANYING_BGM_DIR", "~/Music/剪辑BGM"))
CACHE = os.path.expanduser("~/.cache/jianying-cut/beats")
JY_CACHE = os.path.expanduser("~/Movies/JianyingPro/User Data/Cache/music")


def import_jianying(folder):
    """把剪映音乐缓存复制进曲库 <folder>/剪映/，返回新导入数量"""
    cfg = os.path.join(JY_CACHE, "downLoadcfg")
    if not os.path.exists(cfg):
        return 0
    import shutil
    items = json.load(open(cfg, encoding="utf-8")).get("list", [])
    dest = os.path.join(folder, "剪映")
    os.makedirs(dest, exist_ok=True)
    beats = {it["resourceId"].split("#")[1]: it["path"] for it in items if it.get("resourceId", "").startswith("beat#")}
    n = 0
    for it in items:
        rid = it.get("resourceId", "")
        if it.get("cacheType") != 4 or not rid.isdigit():
            continue
        src = os.path.join(JY_CACHE, it["path"])
        out = os.path.join(dest, rid + ".m4a")
        if os.path.exists(src) and not os.path.exists(out):
            shutil.copy2(src, out); n += 1
        if rid in beats and os.path.exists(os.path.join(JY_CACHE, beats[rid])):
            shutil.copy2(os.path.join(JY_CACHE, beats[rid]), os.path.join(dest, rid + ".beat.json"))
    return n


def decode(path, sr=22050):
    import subprocess, numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32), sr


def _key(path):
    st = os.stat(path)
    return hashlib.md5(f"{os.path.abspath(path)}|{st.st_size}|{st.st_mtime}".encode()).hexdigest()


def analyze(path):
    """返回 {tempo, beats[], downbeats[], duration, energy, brightness}，结果缓存"""
    os.makedirs(CACHE, exist_ok=True)
    cp = os.path.join(CACHE, _key(path) + ".json")
    if os.path.exists(cp):
        return json.load(open(cp))
    import numpy as np, librosa
    y, sr = decode(path)
    side = os.path.splitext(path)[0] + ".beat.json"
    if os.path.exists(side):  # 剪映自带节拍：time 毫秒，value 1 为小节强拍
        bj = json.load(open(side))
        beats = [round(t / 1000, 3) for t in bj["time"]]
        downbeats = [round(t / 1000, 3) for t, v in zip(bj["time"], bj["value"]) if v == 1]
        tempo = 60 / float(np.median(np.diff(beats))) if len(beats) > 1 else 0
        source = "剪映"
    else:
        tempo, bt = librosa.beat.beat_track(y=y, sr=sr, units="time")
        tempo = float(np.atleast_1d(tempo)[0])
        beats = [round(float(b), 3) for b in bt]
        # 估计强拍：4 拍一小节，选起音能量和最大的相位
        onset = librosa.onset.onset_strength(y=y, sr=sr)
        ot = librosa.times_like(onset, sr=sr)
        strength = np.interp(beats, ot, onset) if beats else []
        phase = int(np.argmax([np.sum(strength[p::4]) for p in range(4)])) if len(beats) >= 8 else 0
        downbeats = beats[phase::4]
        source = "librosa"
    rms = librosa.feature.rms(y=y)[0]
    cent = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    r = {"tempo": round(tempo, 1), "beats": beats, "downbeats": downbeats, "beat_source": source,
         "duration": round(len(y) / sr, 2), "energy": round(float(rms.mean()), 4),
         "brightness": round(float(cent.mean()), 0)}
    json.dump(r, open(cp, "w"))
    return r


def index(folder):
    n = import_jianying(folder)
    if n:
        print(f"从剪映缓存导入 {n} 首", file=sys.stderr)
    names_p = os.path.join(folder, "剪映", "names.json")
    names = json.load(open(names_p, encoding="utf-8")) if os.path.exists(names_p) else {}
    items = []
    for root, _, files in os.walk(folder):
        for f in sorted(files):
            if os.path.splitext(f)[1].lower() not in AUDIO_EXT or f.startswith(".") or f.endswith(".beat.json"):
                continue
            p = os.path.join(root, f)
            print(f"分析: {os.path.relpath(p, folder)}", file=sys.stderr)
            try:
                a = analyze(p)
            except Exception as e:
                print(f"  跳过（{e}）", file=sys.stderr); continue
            tags = [t for t in os.path.relpath(root, folder).split(os.sep) if t != "."]
            stem = os.path.splitext(f)[0]
            items.append({"path": p, "name": names.get(stem, stem), "tags": tags, "tempo": a["tempo"],
                          "beat_source": a.get("beat_source"), "added": time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(p))),
                          "duration": a["duration"], "energy": a["energy"], "brightness": a["brightness"]})
    if items:  # 能量分档，方便 Claude 判断
        es = sorted(x["energy"] for x in items)
        for x in items:
            rank = es.index(x["energy"]) / max(1, len(es) - 1)
            x["energy_level"] = "高" if rank > 0.66 else ("中" if rank > 0.33 else "低")
    json.dump(items, open(os.path.join(folder, "bgm_index.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("| 曲名 | 来源/标签 | BPM | 时长 | 能量 | 加入时间 |\n|---|---|---|---|---|---|")
    for x in items:
        print(f"| {x['name']} | {'/'.join(x['tags'])} | {x['tempo']:.0f} | {int(x['duration']//60)}:{int(x['duration']%60):02d} | {x['energy_level']} | {x['added']} |")
    if not items:
        print(f"曲库为空：请把有版权许可的音乐放进 {folder}（可按情绪建子文件夹）")


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "index":
        d = os.path.expanduser(sys.argv[2]) if len(sys.argv) > 2 else BGM_DIR
        os.makedirs(d, exist_ok=True)
        index(d)
    elif len(sys.argv) == 3 and sys.argv[1] == "beats":
        r = analyze(sys.argv[2])
        print(json.dumps({k: r[k] for k in ("tempo", "duration", "beats", "downbeats")}))
    else:
        print(__doc__); sys.exit(1)
