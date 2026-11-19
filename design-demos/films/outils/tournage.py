#!/usr/bin/env python3
"""tournage.py — filme un vrai site image par image, sous horloge virtuelle (outils/horloge.js), en suivant un scénario.

  python3 tournage.py --scenario ../curious/rush/scenario.py --appareil ordinateur --out ../curious/rush/ordinateur
        [--fps 30] [--de 0 --a 12]          un extrait (secondes)
        [--images 0.5,4.2,9]                quelques images fixes seulement (contrôle rapide)

Le site joue ses vraies animations (CSS, transitions, Web Animations, WebGL, minuteries) dans un temps virtuel avancé
par pas de 1/60 s ; on ne capture qu'aux instants des images. Le scénario est un module Python qui définit :
  URL                        l'adresse (avec son ancre éventuelle)
  APPAREILS                  {nom: dict(viewport=…, device_scale_factor=…, is_mobile=…, has_touch=…)}
  DUREE                      durée filmée (s)
  ETAPES(appareil)           liste d'actions datées :
      ('montre', t)                         le pointeur apparaît (le film dessine son curseur à partir de là)
      ('cache', t)                          il disparaît
      ('pose', t, cible)                    il est posé d'un coup sur la cible
      ('va', t, cible, duree)               il glisse vers la cible en une courbe (x power3.out, y power2.out)
      ('tourne', t, cible, rayon, tours, duree)   il décrit des cercles autour de la cible (il remue le yaourt)
      ('clic', t, cible)                    appui puis relâche (doigt : une tape) sur la cible ; cible None = là où il est
      ('molette', t, dy, duree)             la molette fait défiler de dy px CSS en douceur (power2.inOut), là où est le pointeur
  SUIVRE                     {nom: sélecteur CSS} : boîtes relevées à chaque image (pour le film)
  AVANT                      (facultatif) du JS exécuté après le chargement, avant le tournage (préchargements…)
  PRECHAUFFE                 (facultatif) (pas, ms virtuelles, ms réelles) : laisse charger un site lourd (un prototype Figma…)
                             en avançant son temps par petits pas pendant que le réseau travaille ; le tournage part de là
  WEBGL_TOUJOURS             (facultatif) True : le WebGL dessine à chaque pas (moteurs qui gardent un état d'une image à l'autre)
Une cible est un sélecteur CSS (centre de l'élément, mesuré au moment où le geste commence),
un sélecteur et un décalage (« sel », dx, dy) en px CSS, ou un point (x, y).
Sorties : <out>/i_00000.jpg…, <out>/journal.json : par image, le pointeur (x, y en px CSS, appui 0-1, visible) et les boîtes suivies.
"""
import argparse, base64, importlib.util, json, math, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent
a = argparse.ArgumentParser()
a.add_argument('--scenario', required=True); a.add_argument('--appareil', required=True); a.add_argument('--out', required=True)
a.add_argument('--fps', type=int, default=30); a.add_argument('--de', type=float, default=0); a.add_argument('--a', type=float, default=None)
a.add_argument('--images', default=''); a.add_argument('--qualite', type=int, default=92)
A = a.parse_args()

spec = importlib.util.spec_from_file_location('scenario', A.scenario); SC = importlib.util.module_from_spec(spec); spec.loader.exec_module(SC)
APP = SC.APPAREILS[A.appareil]; TACTILE = bool(APP.get('has_touch'))
ETAPES = sorted(SC.ETAPES(A.appareil), key=lambda e: e[1]); SUIVRE = getattr(SC, 'SUIVRE', {})
OUT = Path(A.out); OUT.mkdir(parents=True, exist_ok=True)
FIN = A.a if A.a is not None else SC.DUREE
FIXES = sorted(float(x) for x in A.images.split(',') if x)

HORLOGE = (ICI / 'horloge.js').read_text() + ('' if getattr(SC, 'WEBGL_TOUJOURS', False) else """
(() => { const d = WebGLRenderingContext.prototype.drawArrays;     // le WebGL ne dessine qu'aux images capturées
  WebGLRenderingContext.prototype.drawArrays = function (...a) { if (window.__horloge.rendu === false) return; return d.apply(this, a); }; })();
""") + """
window.__boite = sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect();
  return r.width || r.height ? [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10) : null; };
"""
p3 = lambda p: 1 - (1 - p) ** 4      # power3.out
p2 = lambda p: 1 - (1 - p) ** 3      # power2.out
clamp = lambda v: max(0.0, min(1.0, v))


def cible(pg, c):
    if c is None: return None
    if isinstance(c, (tuple, list)) and len(c) == 2 and all(isinstance(v, (int, float)) for v in c): return tuple(map(float, c))
    sel, dx, dy = (c, 0, 0) if isinstance(c, str) else c
    b = pg.evaluate('s => window.__boite(s)', sel)
    if not b: raise SystemExit(f'cible introuvable : {sel}')
    return (b[0] + b[2] / 2 + dx, b[1] + b[3] / 2 + dy)


with sync_playwright() as p:
    nav = p.chromium.launch(args=['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars'])
    ctx = nav.new_context(locale='fr-FR', color_scheme='light', **APP)
    ctx.add_init_script(HORLOGE)
    pg = ctx.new_page()
    pg.on('console', lambda m: m.type == 'error' and print('[page]', m.text, file=sys.stderr))
    pg.on('pageerror', lambda e: print('[page error]', e, file=sys.stderr))
    pg.goto(SC.URL, wait_until='load', timeout=90000)
    pg.evaluate('document.fonts.ready'); pg.evaluate('Promise.all([...document.images].map(i => i.decode().catch(() => {})))')
    if getattr(SC, 'AVANT', None): pg.evaluate(SC.AVANT)                 # préparation propre au site (préchargements…)
    pg.wait_for_timeout(800)
    DEPART = 0.0                                      # temps virtuel (ms) au début du tournage
    if getattr(SC, 'PRECHAUFFE', None):
        pas, mv, mr = SC.PRECHAUFFE
        for i in range(pas):
            DEPART += mv; pg.evaluate('ms => window.__horloge.avance(ms)', DEPART); pg.wait_for_timeout(mr)
    cdp = ctx.new_cdp_session(pg)

    pos = None; visible = False; appui = 0.0; geste = None; molette = None; defile = 0.0; journal = []; t0r = time.time(); n = 0
    file_ = list(ETAPES)
    for k in range(0, int(round(FIN * 60)) + 1):
        t = k / 60
        # ---- les actions qui commencent à cet instant
        while file_ and file_[0][1] <= t + 1e-9:
            e = file_.pop(0); kind = e[0]
            if kind == 'montre': visible = True
            elif kind == 'cache': visible = False
            elif kind == 'pose': pos = cible(pg, e[2])
            elif kind == 'va': geste = ('va', e[1], pos, cible(pg, e[2]), e[3])
            elif kind == 'tourne': geste = ('tourne', e[1], pos, cible(pg, e[2]), e[3], e[4], e[5])
            elif kind == 'clic':
                q = cible(pg, e[2]) or pos; pos = q
                if TACTILE: pg.touchscreen.tap(*q)
                else: pg.mouse.move(*q); pg.mouse.down(); pg.mouse.up()
                geste = ('appui', e[1])
            elif kind == 'molette': molette = (e[1], e[2], e[3], 0.0)
        # ---- le geste en cours
        if geste:
            if geste[0] == 'va':
                _, ts, a0, b0, d = geste; u = clamp((t - ts) / d)
                pos = (a0[0] + (b0[0] - a0[0]) * p3(u), a0[1] + (b0[1] - a0[1]) * p2(u)) if a0 else b0
                if u >= 1: geste = None
            elif geste[0] == 'tourne':
                _, ts, a0, c0, r, tours, d = geste; u = clamp((t - ts) / d)
                ang = -math.pi / 2 + 2 * math.pi * tours * (u * u * (3 - 2 * u))
                rr = r * math.sin(math.pi * min(1, u * 1.15)) ** 0.5 if u < 1 else 0
                pos = (c0[0] + rr * math.cos(ang), c0[1] + rr * math.sin(ang))
                if u >= 1: geste = None
            elif geste[0] == 'appui':
                u = (t - geste[1]) / 0.22; appui = math.sin(math.pi * clamp(u)) if u < 1 else 0.0
                if u >= 1: geste = None
        if pos and not TACTILE: pg.mouse.move(*pos)
        if molette:
            ts, dy, d, fait = molette; u = clamp((t - ts) / d); e2 = u * u * (3 - 2 * u)
            pas = dy * e2 - fait
            if abs(pas) >= .5: pg.mouse.wheel(0, pas); fait += pas; defile += pas
            molette = None if u >= 1 else (ts, dy, d, fait)
        # ---- le temps du site avance, puis on capture si c'est une image
        f = round(t * A.fps, 6)
        image = abs(f - round(f)) < 1e-6 and t >= A.de - 1e-9 and (not FIXES or any(abs(t - s) < 1 / 120 for s in FIXES))
        pg.evaluate('r => window.__horloge.rendu = r', image)
        pg.evaluate('ms => window.__horloge.avance(ms)', DEPART + t * 1000)
        if image:
            pg.evaluate('window.__horloge.images()')
            idx = round(t * A.fps)
            # la zone et son échelle sont explicites : sans elles, Chrome capture à 1 px par px CSS, quelle que soit la densité
            r = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': A.qualite, 'clip': {'x': 0, 'y': 0, 'width': APP['viewport']['width'],
                         'height': APP['viewport']['height'], 'scale': APP.get('device_scale_factor', 1)}})
            nom = f'i_{idx:05d}.jpg' if not FIXES else f'fixe_{t:06.2f}.jpg'
            (OUT / nom).write_bytes(base64.b64decode(r['data'])); n += 1
            boites = {k2: pg.evaluate('s => window.__boite(s)', s) for k2, s in SUIVRE.items()} if SUIVRE else {}
            journal.append({'i': idx, 't': round(t, 4), 'x': pos and round(pos[0], 2), 'y': pos and round(pos[1], 2), 'appui': round(appui, 3),
                            'visible': bool(visible and pos), 'defile': round(defile, 1), 'boites': boites})
    if not FIXES:
        meta = {'fps': A.fps, 'de': A.de, 'a': FIN, 'viewport': APP['viewport'], 'densite': APP.get('device_scale_factor', 1), 'tactile': TACTILE}
        (OUT / 'journal.json').write_text(json.dumps({'meta': meta, 'images': journal}, ensure_ascii=False))
    print(f'{n} images · {A.appareil} · {time.time() - t0r:.0f} s → {OUT}')
    nav.close()
