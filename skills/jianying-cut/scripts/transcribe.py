#!/usr/bin/env python3
"""转写视频/音频 → transcript.json + transcript.md

用法: transcribe.py <视频> [<视频2> ...] -o <工作目录> [--model large-v3-turbo] [--lang zh] [--max-chars 16]

输出:
  transcript.json  每条字幕: id, src(绝对路径), start, end, text, words[]
  transcript.md    给人和 Claude 看的编号表格（id | 源文件 | 时间码 | 文本）
字幕按停顿和长度切成短句，适合直接作为字幕使用。
"""
import argparse, json, os, re, sys

PUNCT_END = "。！？!?；;"
PUNCT_ALL = "，,。！？!?；;、：:…"


def fmt(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:05.2f}"


def split_lines(words, max_chars, gap_split):
    """把带时间戳的词切成短字幕行"""
    lines, cur = [], []
    def flush():
        if cur:
            text = "".join(w["word"] for w in cur).strip()
            if text:
                lines.append({"start": cur[0]["start"], "end": cur[-1]["end"], "text": text,
                              "words": [{"w": w["word"], "s": round(w["start"], 3), "e": round(w["end"], 3)} for w in cur]})
        cur.clear()
    for i, w in enumerate(words):
        if cur and (w["start"] - cur[-1]["end"] > gap_split):
            flush()
        cur.append(w)
        txt = "".join(x["word"] for x in cur).strip()
        tok = w["word"].strip()
        if tok and tok[-1] in PUNCT_END:
            flush()
        elif len(txt) >= max_chars // 2 and tok and tok[-1] in PUNCT_ALL:
            flush()
        elif len(txt) >= max_chars + 6:
            flush()
    flush()
    return lines


def clean(text):
    # 字幕行尾去掉逗号句号，保留问号叹号；行内逗号换成空格
    text = re.sub(r"[，,。、；;：:]+$", "", text.strip())
    return re.sub(r"\s*[，,、；;]\s*", " ", text).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--model", default="mlx-community/whisper-large-v3-turbo")
    ap.add_argument("--lang", default="zh", help="zh / en / auto（自动识别）")
    ap.add_argument("--max-chars", type=int, default=16)
    ap.add_argument("--each", action="store_true", help="批量：每个素材单独输出到 <工作目录>/<文件名>/")
    ap.add_argument("--gap-split", type=float, default=0.45, help="停顿超过多少秒强制断句")
    a = ap.parse_args()

    import mlx_whisper

    if a.each:
        base = a.out
        for src in a.inputs:
            a.out = os.path.join(base, os.path.splitext(os.path.basename(src))[0])
            run(a, [src])
        return
    run(a, a.inputs)


def run(a, inputs):
    import mlx_whisper
    os.makedirs(a.out, exist_ok=True)
    prompt = "以下是普通话的句子，使用简体中文。" if a.lang == "zh" else None
    all_lines = []
    for src in inputs:
        src = os.path.abspath(src)
        print(f"转写中: {src}", file=sys.stderr)
        r = mlx_whisper.transcribe(src, path_or_hf_repo=a.model, language=None if a.lang == "auto" else a.lang,
                                   word_timestamps=True, initial_prompt=prompt,
                                   condition_on_previous_text=False)
        words = [w for seg in r["segments"] for w in seg.get("words", [])]
        for ln in split_lines(words, a.max_chars, a.gap_split):
            ln["text"] = clean(ln["text"])
            if not ln["text"]:
                continue
            ln["src"] = src
            all_lines.append(ln)

    for i, ln in enumerate(all_lines, 1):
        ln["id"] = i
        ln["start"], ln["end"] = round(ln["start"], 3), round(ln["end"], 3)
    data = [{k: ln[k] for k in ("id", "src", "start", "end", "text", "words")} for ln in all_lines]
    with open(os.path.join(a.out, "transcript.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)

    multi = len(inputs) > 1
    with open(os.path.join(a.out, "transcript.md"), "w", encoding="utf-8") as f:
        f.write("| id | " + ("源 | " if multi else "") + "时间 | 文本 |\n|---|" + ("---|" if multi else "") + "---|---|\n")
        for ln in data:
            srccol = f"{os.path.basename(ln['src'])} | " if multi else ""
            f.write(f"| {ln['id']} | {srccol}{fmt(ln['start'])}–{fmt(ln['end'])} | {ln['text']} |\n")
    print(f"完成: {len(data)} 条 → {a.out}/transcript.json, transcript.md", file=sys.stderr)


if __name__ == "__main__":
    main()
