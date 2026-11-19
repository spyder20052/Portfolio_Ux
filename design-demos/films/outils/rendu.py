#!/usr/bin/env python3
"""rendu.py — rend une page « window.seek(t) » en MP4, image par image (Chromium headless + ffmpeg).

  python3 rendu.py --in film.html --out out/film.mp4 --w 1920 --h 1080
        [--fps 30] [--sub 4] [--shutter 0.5]   sous-images par image pour le flou de mouvement (1 = aucun), obturateur 180°
        [--from 0 --dur 4]                     un extrait
        [--still 0.5,2,3.5]                    images fixes PNG seulement (contrôle rapide)
        [--jobs 4]                             morceaux rendus en parallèle, puis recollés sans réencodage
        [--crf 16] [--query ratio=16x9]        qualité, paramètres passés à la page

Le temps de chaque sous-image est centré sur l'instant de l'image (fenêtre d'obturation).
"""
import argparse, os, subprocess, sys, tempfile, time, base64
from multiprocessing import Process
from pathlib import Path
from playwright.sync_api import sync_playwright

a = argparse.ArgumentParser()
a.add_argument('--in', dest='inp', default='film.html'); a.add_argument('--out', default='out/film.mp4')
a.add_argument('--w', type=int, default=1920); a.add_argument('--h', type=int, default=1080)
a.add_argument('--fps', type=float, default=0); a.add_argument('--sub', type=int, default=1); a.add_argument('--shutter', type=float, default=.5)
a.add_argument('--from', dest='t0', type=float, default=0); a.add_argument('--dur', type=float, default=0)
a.add_argument('--still', default=''); a.add_argument('--jobs', type=int, default=1); a.add_argument('--crf', default='16')
a.add_argument('--query', default=''); a.add_argument('--fmt', default='jpeg')
A = a.parse_args()
URL = Path(A.inp).resolve().as_uri() + (('?' + A.query) if A.query else '')
OUT = Path(A.out).resolve(); OUT.parent.mkdir(parents=True, exist_ok=True)

def open_page(p):
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--disable-web-security', '--font-render-hinting=none',
                                '--force-color-profile=srgb', '--disable-lcd-text'])
    pg = b.new_page(viewport={'width': A.w, 'height': A.h}, device_scale_factor=1)
    pg.on('console', lambda m: m.type in ('error', 'warning') and print('[page]', m.text, file=sys.stderr))
    pg.on('pageerror', lambda e: print('[page error]', e, file=sys.stderr))
    pg.goto(URL, wait_until='load'); pg.evaluate('window.__ready')
    cdp = pg.context.new_cdp_session(pg)
    return b, pg, cdp

def shot(pg, cdp, t, path=None):
    pg.evaluate('t => window.seek(t)', t)
    if path:
        pg.screenshot(path=path); return None
    fmt = A.fmt
    r = cdp.send('Page.captureScreenshot', {'format': fmt, **({'quality': 96} if fmt == 'jpeg' else {}), 'optimizeForSpeed': True,
                                              'captureBeyondViewport': False})
    return base64.b64decode(r['data'])

def render_chunk(i0, i1, fps, out):
    vf = []
    if A.sub > 1:
        vf = ['-vf', f"tmix=frames={A.sub},select='eq(mod(n\\,{A.sub})\\,{A.sub - 1})',setpts=N/{fps}/TB"]
    ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(fps * A.sub), '-i', '-', *vf,
                           '-r', str(fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', str(A.crf), '-pix_fmt', 'yuv420p',
                           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', out],
                          stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b, pg, cdp = open_page(p)
        for i in range(i0, i1):
            for k in range(A.sub):
                t = A.t0 + i / fps + ((k / A.sub - .5 + .5 / A.sub) * A.shutter / fps if A.sub > 1 else 0)
                ff.stdin.write(shot(pg, cdp, max(0., t)))
        b.close()
    ff.stdin.close(); ff.wait()

if __name__ == '__main__':
    with sync_playwright() as p:
        b, pg, cdp = open_page(p)
        DUR = pg.evaluate('window.__duration'); FPS = A.fps or pg.evaluate('window.__fps') or 30
        if A.still:
            stem = str(OUT.with_suffix(''))
            for t in [float(x) for x in A.still.split(',')]:
                path = f'{stem}_{t:06.2f}.png'; shot(pg, cdp, t, path); print(path)
            b.close(); sys.exit(0)
        b.close()
    dur = A.dur or (DUR - A.t0); N = round(dur * FPS); t_start = time.time()
    jobs = max(1, min(A.jobs, N // 15 or 1))
    bounds = [round(N * j / jobs) for j in range(jobs + 1)]
    with tempfile.TemporaryDirectory(dir=OUT.parent) as d:
        parts = [f'{d}/part{j:02d}.mp4' for j in range(jobs)]
        procs = [Process(target=render_chunk, args=(bounds[j], bounds[j + 1], FPS, parts[j])) for j in range(jobs)]
        [q.start() for q in procs]; [q.join() for q in procs]
        if any(q.exitcode for q in procs): sys.exit('un morceau a échoué')
        lst = f'{d}/list.txt'; Path(lst).write_text(''.join(f"file '{x}'\n" for x in parts))
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', str(OUT)], check=True)
    print(f'{OUT} · {N} images · {A.w}x{A.h} · {FPS} i/s · sous-images {A.sub} · {time.time() - t_start:.0f} s')
