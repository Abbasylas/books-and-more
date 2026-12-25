"""Copies Zain (SIL OFL) from the Fontsource package: woff2 for the site, ttf for the build scripts.

Only needed if the weights change. The results are committed.
  npm i --prefix /tmp/f @fontsource/zain && pip install fonttools brotli
  python3 scripts/build-fonts.py /tmp/f/node_modules/@fontsource/zain/files
"""
import shutil
import sys
from pathlib import Path

from fontTools.ttLib import TTFont

SRC = Path(sys.argv[1])
for script in ("latin", "arabic"):
    for weight in (400, 700, 900):
        web = Path(f"app/fonts/zain-{script}-{weight}.woff2")
        shutil.copy(SRC / f"zain-{script}-{weight}-normal.woff2", web)
        if weight > 400:
            font = TTFont(web)
            font.flavor = None
            font.save(f"scripts/fonts/zain-{script}-{weight}.ttf")
