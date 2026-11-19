#!/usr/bin/env python3
"""planche-stills.py <dossier> <motif> <sortie> [largeur=480] [colonnes=6] : planche des images fixes, étiquetées par leur temps."""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
d, motif, out = sys.argv[1], sys.argv[2], sys.argv[3]; w = int(sys.argv[4]) if len(sys.argv) > 4 else 480; cols = int(sys.argv[5]) if len(sys.argv) > 5 else 6
fs = sorted(glob.glob(f'{d}/{motif}'), key=lambda f: float(f.rsplit('_', 1)[-1][:-4]))
ims = [Image.open(f).convert('RGB') for f in fs]; ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
b = Image.new('RGB', (cols * (w + 6) - 6, rows * (h + 6) - 6), '#1a1a1a'); dr = ImageDraw.Draw(b)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', max(14, w // 22))
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 6); b.paste(im, (x, y)); lab = f.rsplit('_', 1)[-1][:-4].lstrip('0') or '0'
    bb = dr.textbbox((0, 0), lab, font=font); dr.rectangle((x, y, x + bb[2] + 12, y + bb[3] + 10), fill='black'); dr.text((x + 6, y + 4), lab, fill='white', font=font)
b.save(out); print(out, b.size)
