"""Builds index.html (English) and es/index.html (Spanish) from src/page.html.

Text is written once as [[English||Spanish]]. Run from anywhere:
    python3 src/build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
page = (ROOT / "src/page.html").read_text(encoding="utf-8")
LANGS = [("index.html", 0, {"root": "", "home": "./", "other": "es/"}),
         ("es/index.html", 1, {"root": "../", "home": "./", "other": "../"})]

for out, i, urls in LANGS:
    html = re.sub(r"\[\[(.*?)\|\|(.*?)\]\]", lambda m: m.group(i + 1), page, flags=re.S)
    for key, val in urls.items():
        html = html.replace("{{%s}}" % key, val)
    assert not re.search(r"\[\[|\|\||\{\{", html), f"unresolved token in {out}"
    (ROOT / out).parent.mkdir(exist_ok=True)
    (ROOT / out).write_text(html, encoding="utf-8")
    print("wrote", out)
