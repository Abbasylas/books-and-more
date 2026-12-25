"""Makes the ttf copies the build scripts measure with, from the site's own woff2 files.

EB Garamond and Amiri (both SIL OFL), from the Fontsource packages.
Only needed if the fonts change. The results are committed.
  pip install fonttools brotli && python3 scripts/build-fonts.py
"""
from fontTools.ttLib import TTFont

for name in ("eb-garamond-latin-500", "eb-garamond-latin-600", "amiri-arabic-700"):
    font = TTFont(f"app/fonts/{name}-normal.woff2")
    font.flavor = None
    font.save(f"scripts/fonts/{name}.ttf")
