"""Passe les calques en Lo-Fi : basse résolution (un pixel de scène ≈ 3 px d'écran), une palette commune
réduite, un tramage ordonné (Bayer 4 × 4) pour les couleurs comme pour la transparence."""
from PIL import Image
import numpy as np, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'demo', 'calques'); OUT = os.path.join(R, 'demo', 'lofi'); os.makedirs(OUT, exist_ok=True)
LARG = 760
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32

def charge(n, w=LARG):
    im = Image.open(os.path.join(SRC, n)).convert('RGBA')
    h = round(im.height * w / im.width)
    return np.array(im.resize((w, h), Image.BOX)).astype(float)

noms = ['ciel', 'collines', 'arbres', 'champ', 'herbe']  # la brume tramée faisait une bande de points : retirée
couches = {n: charge(f'{n}-1920.webp') for n in noms}
lampe = Image.open(os.path.join(SRC, 'lampe-480.webp')).convert('RGBA')
lh = 84; lampe = np.array(lampe.resize((round(lampe.width * lh / lampe.height), lh), Image.BOX)).astype(float)

# palette commune : on échantillonne tous les pixels visibles
ech = np.concatenate([c[c[..., 3] > 128][:, :3] for c in list(couches.values()) + [lampe]])
ech = ech[np.random.default_rng(1).choice(len(ech), min(len(ech), 60000), replace=False)]
def mediane(px, n):
    im = Image.fromarray(px.reshape(-1, 1, 3).astype(np.uint8)).quantize(n, method=Image.Quantize.MEDIANCUT)
    return np.array(im.getpalette()[:n * 3]).reshape(-1, 3).astype(float)
# les bleus d'un côté, les ors de la lampe de l'autre : sinon la médiane noie l'or dans le bleu
chaud = (ech[:, 0] > ech[:, 2] + 10) & (ech[:, 0] > 70)
BLEUS = mediane(ech[~chaud], 22)
pal = np.concatenate([BLEUS, mediane(ech[chaud], 12)])

def trame(a, ecart=26, alpha_trame=True, pal=pal):
    h, w = a.shape[:2]
    seuil = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    rgb = a[..., :3] + (seuil[..., None] - 0.5) * ecart
    d = ((rgb[:, :, None, :] - pal[None, None]) ** 2).sum(-1)
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = pal[d.argmin(-1)]
    al = a[..., 3] / 255
    out[..., 3] = np.where(al > (seuil if alpha_trame else 0.5), 255, 0)
    return out

for n, c in couches.items():
    t = trame(c, ecart=22, pal=BLEUS) if n == 'ciel' else trame(c, ecart=30)  # le ciel reste bleu
    Image.fromarray(t).save(os.path.join(OUT, f'{n}.webp'), lossless=True, quality=100, method=6)
Image.fromarray(trame(lampe, 30)).save(os.path.join(OUT, 'lampe.webp'), lossless=True, quality=100, method=6)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'Ko')
