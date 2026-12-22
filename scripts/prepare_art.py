"""Crop and compress the header lotus artwork.

Reads dark-lotus.png and light-lotus.png from the repo root (originals, kept out of git),
trims the empty side margins so the plate matches the header panel, and writes compact WebP
copies to src/art/, which src/build.mjs embeds into the header SVG.

Run: python scripts/prepare_art.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "art"
PANEL_W, PANEL_H = 296, 392  # header panel, in SVG units
SCALE = 2  # stored at 2x for sharp display on high-density screens

OUT.mkdir(parents=True, exist_ok=True)
for theme in ("dark", "light"):
    im = Image.open(ROOT / f"{theme}-lotus.png").convert("RGB")
    w, h = im.size
    crop_w = round(h * PANEL_W / PANEL_H)
    left = (w - crop_w) // 2
    im = im.crop((left, 0, left + crop_w, h)).resize((PANEL_W * SCALE, PANEL_H * SCALE), Image.LANCZOS)
    dest = OUT / f"lotus.{theme}.webp"
    im.save(dest, quality=76, method=6)
    print(f"{dest.name}: {dest.stat().st_size / 1024:.1f} KB, cropped {left}px from each side")
