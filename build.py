#!/usr/bin/env python3
"""Build index.html (the live page) from src/intake.src.html.

Every image is inlined as base64 so the page is a single self-contained file.
Usage, from the repo root:  python3 build.py
Then commit index.html and push; GitHub Pages redeploys in 1 to 2 minutes.
"""
import base64, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
PHOTOS = ROOT / "assets" / "photos"

def data_uri(path):
    mime = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}[path.suffix.lower()]
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()

html = (ROOT / "src" / "intake.src.html").read_text(encoding="utf-8")
html = html.replace("__LOGO_BROWN__", data_uri(ROOT / "assets" / "logo-brown.png"))

# Each __IMG_<key>__ placeholder maps to assets/photos/<key>.webp
def sub(m):
    key = m.group(1)
    f = PHOTOS / f"{key}.webp"
    if not f.exists():
        sys.exit(f"Missing photo for placeholder __IMG_{key}__: expected {f}")
    return data_uri(f)
html = re.sub(r"__IMG_([A-Za-z]+)__", sub, html)

left = re.findall(r"__[A-Z][A-Za-z_]*__", html)
if left:
    sys.exit(f"Unreplaced placeholders: {sorted(set(left))}")

html = html.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', "", 1)
page = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        + html + "\n</html>")
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"Built index.html ({len(page) // 1024} KB)")
