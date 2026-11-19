"""Nettoie les calques générés (franges du détourage), les met tous au même cadre, exporte en WebP."""
from PIL import Image, ImageFilter
import numpy as np, os
ICI = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(ICI)
SRC = os.path.join(R, 'calques'); OUT = os.path.join(R, 'demo', 'calques'); os.makedirs(OUT, exist_ok=True)
W, H = 1914, 822

def charge(n, taille=(W, H)):
    im = Image.open(os.path.join(SRC, n + '.png')).convert('RGBA')
    return np.array(im.resize(taille, Image.LANCZOS)).astype(float) if taille else np.array(im).astype(float)

def flou(a, r):
    """flou prémultiplié : pas de liseré sombre ni coloré"""
    al = a[..., 3:4] / 255
    pm = np.concatenate([a[..., :3] * al, al * 255], -1).clip(0, 255).astype(np.uint8)
    b = np.array(Image.fromarray(pm).filter(ImageFilter.GaussianBlur(r))).astype(float)
    al2 = b[..., 3:4] / 255
    rgb = np.where(al2 > 0.003, b[..., :3] / np.maximum(al2, 0.003), 0)
    return np.concatenate([rgb.clip(0, 255), b[..., 3:4]], -1)

def monte(a, px):
    """remonte un calque de px lignes (sur 822) : la ligne de sol se cale juste derrière le haut du champ"""
    b = np.zeros_like(a); b[:-px] = a[px:]; b[-px:] = a[-1:]
    return b

def sans_vert(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (g > r + 25) & (g > b * 0.75)
    a[..., 1] = np.where(m, b * 0.62, g)
    return a

def sans_bleu_pur(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (b > 170) & (r < 45) & (g < 90)
    a[..., 0] = np.where(m, b * 0.16, r); a[..., 1] = np.where(m, b * 0.42, g); a[..., 2] = np.where(m, b * 0.72, b)
    return a

def ecrit(n, a, alpha=True, q=80):
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if not alpha: im = im.convert('RGB')
    for w in (1920, 1280):
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, f'{n}-{w}.webp'), quality=q, method=6)

# le ciel et ses étoiles en une seule image opaque : bien plus léger qu'un calque d'étoiles transparent
c = charge('01-ciel'); e = sans_vert(charge('02-etoiles'))
ea = e[..., 3:4] / 255 * 0.92
c[..., :3] = c[..., :3] * (1 - ea) + e[..., :3] * ea; c[..., 3] = 255
ecrit('ciel', c, alpha=False, q=74)
# champ : haut de l'herbe vers la ligne 555 ; collines : crête vers 470 ; arbres : pied vers 548
ecrit('collines', monte(sans_bleu_pur(sans_vert(charge('03-collines-loin'))), 58))
ecrit('arbres', monte(sans_bleu_pur(sans_vert(charge('04-arbres'))), 50))
ecrit('champ', sans_bleu_pur(sans_vert(charge('05-champ'))))
ecrit('herbe', flou(sans_bleu_pur(sans_vert(charge('07-herbe-avant'))), 2.2))
# brume : une couleur unie et un alpha très doux, le liseré du détourage disparaît
b = charge('08-brume'); al = b[..., 3]
coul = b[al > 200][:, :3].mean(0)
lum = b[..., :3].mean(-1, keepdims=True) / max(1, b[al > 200][:, :3].mean())
b[..., :3] = (coul * (0.85 + 0.3 * lum)).clip(0, 255)
b[..., 3] = al * 0.75
ecrit('brume', flou(b, 14))
# lampe : le reste de magenta autour et dans le verre
l = charge('06-lampe', None)
r, g, bb, a = l[..., 0], l[..., 1], l[..., 2], l[..., 3]
mag = (r > g + 50) & (bb > g + 20)
l[..., 3] = np.where(mag, 0, a)
rouge = (r > 140) & (g < r * 0.5) & (bb < r * 0.5) & ~mag
l[..., 1] = np.where(rouge, r * 0.62, g); l[..., 2] = np.where(rouge, r * 0.22, bb)
im = Image.fromarray(l.clip(0, 255).astype(np.uint8))
bbox = im.getbbox(); im = im.crop(bbox)
for w in (480, 320):
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(OUT, f'lampe-{w}.webp'), quality=84, method=6)
print('lampe', im.size)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'Ko')
