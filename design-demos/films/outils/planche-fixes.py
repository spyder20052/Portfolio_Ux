#!/usr/bin/env python3
"""planche-fixes.py — planche des images fixes d'un rendu (<stem>_<t>.png), étiquetées par leur instant.
  python3 planche-fixes.py out/essai --w 480 --cols 4 [--out planche.jpg]"""
import argparse, glob, re
from PIL import Image, ImageDraw
a = argparse.ArgumentParser(); a.add_argument('stem'); a.add_argument('--w', type=int, default=480); a.add_argument('--cols', type=int, default=4); a.add_argument('--out')
a = a.parse_args()
fs = sorted(glob.glob(a.stem + '_*.png'), key=lambda f: float(re.findall(r'_(\d+\.\d+)\.png$', f)[0]))
ims = [Image.open(f).convert('RGB') for f in fs]; w = a.w; h = int(w * ims[0].height / ims[0].width)
board = Image.new('RGB', (a.cols * (w + 4), ((len(ims) + a.cols - 1) // a.cols) * (h + 4)), (20, 20, 20)); dr = ImageDraw.Draw(board)
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = (i % a.cols) * (w + 4), (i // a.cols) * (h + 4); board.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    lab = re.findall(r'_(\d+\.\d+)\.png$', f)[0]; dr.rectangle((x, y, x + 52, y + 16), fill=(0, 0, 0)); dr.text((x + 4, y + 2), lab, fill=(255, 255, 255))
out = a.out or a.stem + '_planche.jpg'; board.save(out, quality=90); print(out, board.size)
