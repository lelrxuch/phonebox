#!/usr/bin/env python3
"""Give every container-unit declaration (cqw/cqh/cqi/cqb/cqmin/cqmax) in the panel CSS a fallback twin.

Safari < 16 (iOS 15) does not know container units, so it drops those declarations and elements sized only with
them (album art, gauge dials, quota rings, the analog clock...) collapse to 0x0. For each such declaration this
inserts, right before it, the same declaration with `58cqh` written as `calc(58 * var(--cqh, 1vh))`.

- Browsers with container units: the original declaration comes later and wins, nothing changes.
- iOS 15: the original is dropped, the twin stays; cq-polyfill.js sets --cqw/--cqh/--cqmin on each container.

Idempotent: a declaration that already has its twin right before it is left alone.
Usage: python3 scripts/ios15-cq-fallback.py android/app/src/main/assets/www/style.css [more.css ...]
"""
import re
import sys

UNIT = re.compile(r"(-?\d*\.?\d+)(cqmin|cqmax|cqw|cqh|cqi|cqb)\b")
VAR = {"cqw": "--cqw, 1vw", "cqi": "--cqw, 1vw", "cqh": "--cqh, 1vh", "cqb": "--cqh, 1vh",
       "cqmin": "--cqmin, 1vmin", "cqmax": "--cqmax, 1vmax"}
# a declaration that starts right after "{" or ";" and contains a container unit
DECL = re.compile(r"(?<=[{;])(\s*)([a-z-]+\s*:[^;{}]*?\d(?:cqmin|cqmax|cqw|cqh|cqi|cqb)\b[^;{}]*?)(?=\s*(?:;|}))")


def twin(decl: str) -> str:
    return UNIT.sub(lambda m: f"calc({m.group(1)} * var({VAR[m.group(2)]}))", decl)


def convert(css: str) -> str:
    out, last = [], 0
    for m in DECL.finditer(css):
        ws, decl = m.group(1), m.group(2)
        t = twin(decl)
        before = css[max(0, m.start() - len(t) - 4):m.start()]
        out.append(css[last:m.start()])
        if t in before:  # already converted
            out.append(ws + decl)
        else:
            out.append(f"{ws}{t};{' ' if ws == '' else ws}{decl}")
        last = m.end()
    out.append(css[last:])
    return "".join(out)


if __name__ == "__main__":
    for path in sys.argv[1:]:
        with open(path, encoding="utf-8") as f:
            src = f.read()
        dst = convert(src)
        with open(path, "w", encoding="utf-8") as f:
            f.write(dst)
        print(f"{path}: {len(DECL.findall(src))} container-unit declarations")
