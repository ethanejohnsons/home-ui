#!/usr/bin/env python3
"""Checks home-ui.css: text is readable on what it sits on, the demo page shows every part and icon, and versions agree."""
import json, re, sys
from pathlib import Path

here = Path(__file__).parent
css = (here / "home-ui.css").read_text()
bad = []


def tokens(start):
    block = css[css.index("{", css.index(start)) + 1:]
    return dict(re.findall(r"(--[\w-]+):\s*([^;]+);", block[:block.index("}")]))


light = tokens(":root {")
dark = tokens(':root[data-theme="dark"]')


def rgb(v, under=None):
    if v.startswith("#"):
        return [int(v[i:i + 2], 16) for i in (1, 3, 5)]
    r, g, b, a = map(float, re.findall(r"[\d.]+", v))
    return [c * a + u * (1 - a) for c, u in zip((r, g, b), under)]


def contrast(a, b):
    def lum(c):
        c = [x / 255 for x in c]
        c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
        return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + .05) / (lo + .05)


for name, t in ("light", light), ("dark", {**light, **dark}):
    pairs = [(f, b, 4.5) for f in ("--text", "--text-2", "--muted", "--good", "--warn", "--crit") for b in ("--page", "--panel", "--field")]
    pairs += [("--on-ink", "--ink", 4.5), ("--text-2", "--panel-2", 4.5), ("--accent", "--page", 3), ("--accent", "--panel", 3)]
    pairs += [(f"--series-{n}", "--panel", 3) for n in (1, 2, 3, 5, 6) + ((4,) if name == "dark" else ())]
    for fg, bg, least in pairs:
        got = contrast(rgb(t[fg]), rgb(t[bg]))
        if got < least:
            bad.append(f"{name}: {fg} on {bg} is {got:.2f}, needs {least}")
    for level in "good", "warn", "crit":
        got = contrast(rgb(t["--text"]), rgb(t[f"--{level}-bg"], rgb(t["--panel"])))
        if got < 4.5:
            bad.append(f"{name}: --text on --{level}-bg is {got:.2f}")

versions = {f: re.search(r"home-ui (\d+\.\d+\.\d+)", (here / f).read_text())[1] for f in ("home-ui.css", "home-ui-icons.css", "home-ui-theme.js", "home-ui-sort.js")}
if len(set(versions.values())) != 1:
    bad.append(f"versions differ: {versions}")
version = versions["home-ui.css"]
if json.loads((here / "package.json").read_text())["version"] != version:
    bad.append(f"package.json should say {version}")
for v in sorted(set(re.findall(r"\bv(\d+\.\d+\.\d+)", (here / "AGENTS.md").read_text())) - {version}):
    bad.append(f"AGENTS.md says v{v}, and the files say {version}")
if re.search(r"^## (\S+)", (here / "CHANGELOG.md").read_text(), re.M)[1] != version:
    bad.append(f"CHANGELOG.md should start with {version}")

demo = (here / "index.html").read_text()
names = re.findall(r"^\.ui-icon\.([\w-]+)(?:,.*)? \{ --icon", (here / "home-ui-icons.css").read_text(), re.M)
if f'"{" ".join(names)}"' not in demo:
    bad.append(f"the demo page's list of icons should be: {' '.join(names)}")
for part in sorted(set(re.findall(r"\.(ui-[\w-]+)", re.sub(r"/\*.*?\*/", "", css, flags=re.S)))):
    if not re.search(rf"(?<![\w-]){part}(?![\w-])", demo):
        bad.append(f"the demo page doesn't show .{part}")

print("\n".join(bad) or f"home-ui {version}: all good")
sys.exit(bool(bad))
