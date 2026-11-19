#!/usr/bin/env python3
"""planche.py — planche contact horodatée d'une vidéo (ffmpeg sans drawtext : on étiquette avec PIL).
  python3 planche.py film.mp4 --fps 2 --cols 6 --w 480 [--from 0 --to 10] [--out planche.png]"""
import argparse, subprocess, tempfile, glob, os
from PIL import Image, ImageDraw, ImageFont
a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('--fps', type=float, default=2); a.add_argument('--cols', type=int, default=6)
a.add_argument('--w', type=int, default=480); a.add_argument('--from', dest='t0', type=float, default=0); a.add_argument('--to', dest='t1', type=float, default=None); a.add_argument('--out')
a = a.parse_args()
out = a.out or os.path.splitext(a.video)[0] + '_planche.png'
with tempfile.TemporaryDirectory() as d:
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a.t0)] + (['-to', str(a.t1)] if a.t1 else []) + ['-i', a.video, '-vf', f'fps={a.fps},scale={a.w}:-2', f'{d}/%05d.png']
    subprocess.run(cmd, check=True)
    fs = sorted(glob.glob(f'{d}/*.png')); ims = [Image.open(f).convert('RGB') for f in fs]
    if not ims: raise SystemExit('aucune image')
    w, h = ims[0].size; cols = min(a.cols, len(ims)); rows = (len(ims) + cols - 1) // cols; pad = 4
    board = Image.new('RGB', (cols * (w + pad) - pad, rows * (h + pad) - pad), (30, 30, 30))
    try: font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', max(12, w // 26))
    except Exception: font = ImageFont.load_default()
    for i, im in enumerate(ims):
        x, y = (i % cols) * (w + pad), (i // cols) * (h + pad); board.paste(im, (x, y))
        t = a.t0 + i / a.fps; lab = f'{t:5.2f}s'; dr = ImageDraw.Draw(board)
        bb = dr.textbbox((0, 0), lab, font=font); dr.rectangle((x, y, x + bb[2] + 10, y + bb[3] + 8), fill=(0, 0, 0)); dr.text((x + 5, y + 3), lab, fill=(255, 255, 255), font=font)
    board.save(out); print(out, board.size, len(ims), 'images')
