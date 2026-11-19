"""Ramène chaque bande générée à une vraie grille de pixels, trois couleurs, pieds calés.
Sortie : demo/sprites/<nom>.png (planche à cases égales) + demo/sprites/sprites.json."""
from PIL import Image
import numpy as np, json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)
SRC = os.path.join(RACINE, 'sprites'); OUT = os.path.join(RACINE, 'demo', 'sprites'); os.makedirs(OUT, exist_ok=True)
N = {'a01-repos':4,'a02-clin':3,'a03-pompes':6,'a04-course':8,'a05-marche':6,'a06-saut':7,'a07-gobe':5,
     'a08-leve-tete':4,'a09-demi-tour':4,'a10-surpris':4,'a11-grimpe':6,'a12-assis-ciel':4,'a13-dort':4,
     'a14-signal':6,'a15-chute':5,'a16-queue':4}
PAL = np.array([[255,255,255],[231,180,59],[1,28,75]])  # blanc, or, œil

def masque(a):
    rgb = a[...,:3].astype(int); al = a[...,3]
    lum = rgb.sum(-1)
    m = al > 140
    # bande à fond noir opaque : le noir pur n'est pas le lézard
    m &= ~((lum < 40) & (al > 250) & False)
    return m

def pas_grille(m, guess):
    ex = np.nonzero(m[:,1:] != m[:,:-1])[1] + 1
    ey = np.nonzero(m[1:,:] != m[:-1,:])[0] + 1
    best = None
    for p in np.arange(guess*0.75, guess*1.3, 0.05):
        for axe, e in (('x', ex), ('y', ey)):
            pass
        sc = 0; offs = []
        for e in (ex, ey):
            ph = (e % p) / p
            ang = np.exp(2j*np.pi*ph)
            v = ang.mean(); sc += abs(v); offs.append((np.angle(v)/(2*np.pi)) % 1 * p)
        if best is None or sc > best[0]: best = (sc, p, offs)
    return best[1], best[2]

def traite(nom):
    im = np.array(Image.open(os.path.join(SRC, nom + '.png')).convert('RGBA'))
    m = masque(im)
    navy = (im[...,2] < 110) & (im[...,0] < 70) & (im[...,1] < 90) & m
    ys, xs = np.nonzero(navy)
    # œil = plus petit amas : on prend la taille médiane d'une colonne d'œil
    guess = 12.0
    if len(ys):
        # largeur de l'œil du premier amas
        x0 = xs.min(); sel = xs < x0 + 40
        guess = max(6.0, min(24.0, float(np.ptp(ys[sel]) + 1)))
    p, (ox, oy) = pas_grille(m, guess)
    H, W = m.shape
    gw = int((W - ox) // p); gh = int((H - oy) // p)
    grille = np.zeros((gh, gw, 4), np.uint8)
    for j in range(gh):
        for i in range(gw):
            x0 = int(ox + i*p + p*0.25); x1 = int(ox + (i+1)*p - p*0.25)
            y0 = int(oy + j*p + p*0.25); y1 = int(oy + (j+1)*p - p*0.25)
            blk = im[y0:max(y1,y0+1), x0:max(x1,x0+1)]
            bm = m[y0:max(y1,y0+1), x0:max(x1,x0+1)]
            if bm.mean() < 0.5: continue
            c = blk[bm][:, :3].astype(int).mean(0)
            k = int(np.argmin(((PAL - c)**2).sum(1)))
            grille[j, i, :3] = PAL[k]; grille[j, i, 3] = 255
    # pixels isolés : amas de moins de 4 pixels retirés
    vu = np.zeros((gh, gw), bool); occ = grille[..., 3] > 0
    for j0 in range(gh):
        for i0 in range(gw):
            if not occ[j0, i0] or vu[j0, i0]: continue
            pile = [(j0, i0)]; amas = []; vu[j0, i0] = True
            while pile:
                j, i = pile.pop(); amas.append((j, i))
                for dj in (-1, 0, 1):
                    for di in (-1, 0, 1):
                        y, x = j + dj, i + di
                        if 0 <= y < gh and 0 <= x < gw and occ[y, x] and not vu[y, x]:
                            vu[y, x] = True; pile.append((y, x))
            if len(amas) < 4:
                for j, i in amas: grille[j, i] = 0
    n = N[nom]; cw = gw / n
    cadres = []
    for f in range(n):
        cadres.append(grille[:, int(round(f*cw)):int(round((f+1)*cw))])
    return p, cadres

def ancre(c):
    al = c[..., 3] > 0
    if not al.any(): return None
    ys, xs = np.nonzero(al)
    gold = (c[..., 0] == 231) & al
    gy, gx = np.nonzero(gold)
    return dict(bas=ys.max(), haut=ys.min(), g=xs.min(), d=xs.max(), tete=(gx.max() if len(gx) else xs.max()))

CW, CH, AX, AY = 56, 44, 44, 40   # case : tête à x=44, pieds sur y=40
meta = {}
noms = sys.argv[1:] or list(N)
for nom in noms:
    p, cadres = traite(nom)
    an = [ancre(c) for c in cadres]
    bas = max(a['bas'] for a in an if a)
    tete0 = an[0]['tete']
    planche = np.zeros((CH, CW*len(cadres), 4), np.uint8)
    for f, c in enumerate(cadres):
        h, w = c.shape[:2]
        dx = AX - tete0; dy = AY - bas
        for j in range(h):
            for i in range(w):
                if c[j, i, 3]:
                    X, Y = i + dx, j + dy
                    if 0 <= X < CW and 0 <= Y < CH: planche[Y, f*CW + X] = c[j, i]
    Image.fromarray(planche).save(os.path.join(OUT, nom + '.png'))
    infos = []
    for f in range(len(cadres)):
        c = planche[:, f*CW:(f+1)*CW]
        g = (c[..., 0] == 231) & (c[..., 3] > 0); al = c[..., 3] > 0
        gy, gx = np.nonzero(g); ys, xs = np.nonzero(al)
        infos.append(dict(tg=int(gx.min()), td=int(gx.max()), tx=round(float(gx.mean()), 1), ty=round(float(gy.mean()), 1),
                          g=int(xs.min()), d=int(xs.max()), h=int(ys.min())))
    meta[nom] = dict(images=len(cadres), cadres=infos)
    print(nom, 'pas', round(float(p), 2), 'cadres', [c.shape[1] for c in cadres], 'haut', [a and a['haut'] for a in an])
json.dump(dict(case=[CW, CH], ancre=[AX, AY], animations=meta), open(os.path.join(OUT, 'sprites.json'), 'w'), indent=1)
