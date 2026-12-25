#!/usr/bin/env python3
"""サイトで使う文字だけを集めたフォントを、よく使う順に数個のファイルへまとめる。

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python scripts/fonts/build.py

入力は scripts/fonts/chars.json（measure.mjs が数えた文字の順番）と @fontsource の woff2。
出力は src/assets/fonts/*.woff2、src/styles/fonts.css、src/styles/fonts-fallback.css。どれも手で直さない。

字形は @fontsource の分割ファイルから抜き出してつなぐだけなので、見た目は元のフォントと同じ。
IBM Plex は OFL の予約名（Reserved Font Name "Plex"）を持つため、加工したものは別名の Stacklas Sans にしている。
"""
import json
import re
import sys
import tempfile
from pathlib import Path

from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "node_modules/@fontsource"
OUT = ROOT / "src/assets/fonts"
STYLES = ROOT / "src/styles"
FAMILY = "Stacklas Sans"
# 最初のファイルに入れる字数。英数字・かなと、よく使う漢字。ほぼ全ページで読む
FIRST = {400: 700, 500: 400, 700: 450}
# 残りは、よく使う順にこの字数ずつ。まれな字を 1 つ使うだけのページに大きなファイルを読ませない
TAIL = 70


def parse_range(text):
    out = []
    for part in text.split(","):
        a, _, b = part.strip()[2:].partition("-")
        out.append((int(a, 16), int(b or a, 16)))
    return out


def to_range(codes):
    """並んだ番号を U+4e00-4e05 の形にまとめる"""
    out, run = [], []
    for c in [*sorted(codes), None]:
        if run and c != run[-1] + 1 if c is not None else run:
            out.append(f"U+{run[0]:x}" + (f"-{run[-1]:x}" if len(run) > 1 else ""))
            run = []
        run.append(c)
    return ",".join(out)


def subtract(ranges, codes):
    """範囲のうち codes に含まれない部分"""
    out = []
    for a, b in ranges:
        for c in sorted(c for c in codes if a <= c <= b):
            if a < c:
                out.append((a, c - 1))
            a = c + 1
        if a <= b:
            out.append((a, b))
    return ",".join(f"U+{a:x}" + (f"-{b:x}" if b > a else "") for a, b in out)


def faces(package, weight):
    css = (SRC / package / f"{weight}.css").read_text()
    for block in re.findall(r"@font-face \{(.*?)\}", css, re.S):
        yield re.search(r"files/([\w.-]+\.woff2)", block)[1], parse_range(re.search(r"unicode-range: ([^;]+);", block)[1])


def face(family, weight, url, ranges):
    return (f"@font-face{{font-family:'{family}';font-weight:{weight};font-display:swap;"
            f"src:url('{url}') format('woff2');unicode-range:{ranges}}}\n")


def build_chunk(weight, sources, path, tmp):
    parts = []
    for name, codes in sources.items():
        font = TTFont(SRC / "ibm-plex-sans-jp/files" / name)
        font.flavor = None
        options = Options(layout_features=["*"], hinting=True, notdef_outline=True, recalc_timestamp=False)
        sub = Subsetter(options)
        sub.populate(unicodes=codes)
        sub.subset(font)
        parts.append(str(tmp / f"{len(parts)}.ttf"))
        font.save(parts[-1])
    font = Merger().merge(parts) if len(parts) > 1 else TTFont(parts[0])
    style = {400: "Regular", 500: "Medium", 700: "Bold"}[weight]
    license_url = "https://openfontlicense.org"
    original = TTFont(SRC / f"ibm-plex-sans-jp/files/ibm-plex-sans-jp-latin-{weight}-normal.woff2")
    font["name"].names = []
    for name_id, value in {
        0: f"{original['name'].getDebugName(0) or 'Copyright IBM Corp.'} (modified subset)",
        1: FAMILY if weight != 500 else f"{FAMILY} Medium", 2: "Bold" if weight == 700 else "Regular",
        3: f"{FAMILY} {style} {path.stem}", 4: f"{FAMILY} {style}", 5: "Version 1.0", 6: f"StacklasSans-{style}",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1.", 14: license_url,
    }.items():
        font["name"].setName(value, name_id, 3, 1, 0x409)
    font["head"].created = font["head"].modified = original["head"].modified  # 作り直しても同じ内容になるように
    font.recalcTimestamp = False
    font.flavor = "woff2"
    font.save(path)


def main():
    chars = json.loads((Path(__file__).parent / "chars.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("stacklas-sans-*.woff2"):
        old.unlink()
    note = "/* scripts/fonts/build.py が作るファイル。手で直さない */\n"
    main_css, slices = note, {}
    rank = {ord(c): k for k, c in enumerate(chars["400"]["used"] + chars["400"]["rest"])}
    for weight, first in FIRST.items():
        served = {}  # 文字 → ブラウザが実際に使う分割ファイル（後に書いた @font-face が勝つ）
        for name, ranges in faces("ibm-plex-sans-jp", weight):
            slices.setdefault(name.replace(f"-{weight}-", "-*-"), {})[weight] = (name, ranges)
            cmap = TTFont(SRC / "ibm-plex-sans-jp/files" / name).getBestCmap()
            for a, b in ranges:
                served.update((c, name) for c in cmap if a <= c <= b)
        # 「…」は、はみ出した文を省略するときに、空白と同じファイルに入っている字形が使われる
        base = [c for c in rank if c < 0x7f or 0x3001 <= c <= 0x30ff or c in (0xff08, 0xff09, 0x2026)]
        codes = [ord(c) for k in ("used", "rest") for c in chars[str(weight)][k]]
        # 太字などで使っていない文字は、本文でよく使う順に並べる
        tail = sorted(codes[len(chars[str(weight)]["used"]):], key=lambda c: rank.get(c, len(rank)))
        order = [c for c in dict.fromkeys([*base, *codes[:len(chars[str(weight)]["used"])], *tail]) if c in served]
        groups = [order[:first]] + [order[k:k + TAIL] for k in range(first, len(order), TAIL)]
        covered = set(order)
        for k, codes in enumerate(groups):
            sources = {}
            for c in codes:
                sources.setdefault(served[c], []).append(c)
            path = OUT / f"stacklas-sans-{weight}-{k}.woff2"
            with tempfile.TemporaryDirectory() as tmp:
                build_chunk(weight, sources, path, Path(tmp))
            missing = set(codes) - set(TTFont(path).getBestCmap())
            if missing:
                sys.exit(f"{path.name}: 字形が抜けています {[chr(c) for c in missing]}")
            main_css += face(FAMILY, weight, f"../assets/fonts/{path.name}", to_range(codes))
            print(f"{path.name}: {len(codes)} 字 {path.stat().st_size / 1024:.1f} KB")
        for entry in slices.values():
            if weight in entry:
                name, ranges = entry[weight]
                entry[weight] = (name, subtract(ranges, covered))
    for weight in (400, 500):
        for name, ranges in faces("ibm-plex-mono", weight):
            main_css += face("IBM Plex Mono", weight, f"@fontsource/ibm-plex-mono/files/{name}", subtract(ranges, []))
    # 同じ範囲の 3 つの太さを隣に並べると、圧縮したときに小さくなる
    fallback = note + "/* まとめたファイルに無い文字のための、元の分割フォント */\n"
    for entry in slices.values():
        for weight, (name, ranges) in entry.items():
            if ranges:
                fallback += face("IBM Plex Sans JP", weight, f"@fontsource/ibm-plex-sans-jp/files/{name}", ranges)
    (STYLES / "fonts.css").write_text(main_css)
    (STYLES / "fonts-fallback.css").write_text(fallback)
    (OUT / "OFL.txt").write_text((SRC / "ibm-plex-sans-jp/LICENSE").read_text())


main()
