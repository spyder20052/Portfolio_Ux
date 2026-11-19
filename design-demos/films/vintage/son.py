#!/usr/bin/env python3
"""son.py — la bande-son du film Vintage : voix off, musique ElevenLabs montée sur l'image, bruitages ElevenLabs, mixage.

  python3 son.py                 les quatre formats
  python3 son.py 16x9            un seul format

Musique : « Cotonou Chic » (ElevenLabs Music), afro mélo à 100,0 BPM, premiers temps de mesure tous les 2,4 s depuis 0,
sur un cycle de 4 mesures (la♭, si♭, mi♭, si♭). Dans le film, la mesure démarre à 2,9 s et ne se décale jamais : clic 4,1 ·
plongée 7,1 · Commander 13,1 · encre 14,9 · étapes 22,7 / 23,3 / 23,9 · drop 24,5 · rewind 26,3 · logo 29,3 · clic 31,1.
Le morceau est remonté (MONTAGE) en trois raccords seulement, chacun sur une barre de mesure, à la même place dans le cycle
d'accords, en fondu enchaîné juste avant l'attaque, et caché (un arrêt du morceau, un filtre, le rewind).
Bruitages : sources ElevenLabs Sound Effects (audio/bruitages/<nom>-<variante>.mp3), peu nombreux et bas, sur les gestes
qui comptent ; aucun « pop » d'apparition.
Voix : la prise ElevenLabs découpée dans ses silences, chaque phrase posée juste après l'image qu'elle nomme.

Sorties : audio/stems/<format>/{voix,musique,bruitages}.wav · audio/mix-<format>.wav · out/livraison/vintage_v05_<format>.mp4
"""
import json, subprocess, sys
from pathlib import Path
ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parent / 'outils'))
import numpy as np
import son as S
from son import n_, t_, poser, stereo

T = json.load(open(ICI / 'audio' / 'partition.json'))
DUREE = 32.0; N = n_(DUREE)
VERSION = 'v05'


# ================================================================== VOIX
VOIX_SRC = ICI / 'audio' / 'voix' / 'voix-elevenlabs.mp3'
PLACEMENT = [   # segments de la prise → début voulu dans le film (s) ; les groupes gardent leur respiration naturelle,
    ((0, 1), 0.25),      # et entre deux phrases on laisse au moins la respiration de la prise (0,25-0,3 s), sinon la voix sonne coupée
    ((2,), 2.95),        # Bienvenue sur Vintage.
    ((3, 4), 4.90),      # Des pièces uniques, et vérifiées.
    ((5,), 7.15),        # Tu fouilles…
    ((6,), 8.00),        # … et tu trouves ta pépite.
    ((7,), 12.15),       # À moitié prix.
    ((8,), 13.20),       # Tu commandes sans risque. (juste après le clic sur Commander)
    ((9,), 14.85),       # Ton argent reste chez Vintage…
    ((10,), 16.65),      # … jusqu'à la réception.
    ((11, 12), 17.95),   # Et tout ça tient dans ta poche.
    ((13,), 20.75),      # Tu ne l'utilises plus ?
    ((14,), 22.25),      # Vends-le.
    ((15, 16, 17), 22.95),   # Tu publies, on livre, tu es payé. — d'une traite ; « tu es payé » part avec le drop (24,5)
    ((18,), 26.30),      # Et tu recommences.
    ((19, 20), None),    # Il reste plein de cartons à déballer. — se termine sur le dernier clic
]


def segments(x, seuil=38, fusion=0.09):
    fr = n_(0.01); n = len(x) // fr
    e = 20 * np.log10(np.sqrt((x[:n * fr].reshape(n, fr) ** 2).mean(1)) + 1e-9)
    v = e > e.max() - seuil; segs = []; i = 0
    while i < n:
        if v[i]:
            j = i
            while j < n and v[j]: j += 1
            segs.append([i * .01, j * .01]); i = j
        else: i += 1
    out = [segs[0]]
    for s in segs[1:]:
        if s[0] - out[-1][1] < fusion: out[-1][1] = s[1]
        else: out.append(s)
    return [s for s in out if s[1] - s[0] > 0.05]


def voix():
    """traite la prise (filtre, présence, de-esser, compression), la découpe et pose chaque phrase sur son image"""
    tmp = ICI / 'audio' / 'voix' / 'voix-traitee.wav'
    chaine = ('highpass=f=85,equalizer=f=250:t=q:w=1.1:g=-2.5,equalizer=f=3600:t=q:w=0.9:g=2.5,'
              'treble=g=1.5:f=11000,deesser=i=0.35,acompressor=threshold=-24dB:ratio=3:attack=4:release=90:makeup=5')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(VOIX_SRC), '-af', chaine, '-ar', str(S.SR), '-ac', '1', '-c:a', 'pcm_f32le', str(tmp)], check=True)
    x = S.lire(tmp, mono=True)
    segs = segments(S.lire(VOIX_SRC, mono=True))
    assert len(segs) == 21, f'{len(segs)} segments au lieu de 21'
    bus = np.zeros(N); places = []
    for ids, t0 in PLACEMENT:
        a, b = segs[ids[0]][0] - 0.03, segs[ids[-1]][1] + 0.07
        bloc = x[n_(a):n_(b)].copy()
        f = n_(0.006); bloc[:f] *= np.linspace(0, 1, f); bloc[-f:] *= np.linspace(1, 0, f)
        if t0 is None: t0 = T['clicFin'] - (b - a) + 0.05
        i = n_(t0 - 0.03); bus[i:i + len(bloc)] += bloc[:N - i]
        places.append((t0, t0 + (b - a) - 0.1))
    return bus, places


# ================================================================== MUSIQUE
MUSIQUE_SRC = ICI / 'audio' / 'musique' / 'cotonou-chic.mp3'
MESURES = json.load(open(ICI / 'audio' / 'musique' / 'cotonou-chic-analyse.json'))['mesures']   # premiers temps du morceau (s)
# Morceau : intro (mesures 0-2), mesure d'avant le groove (3, arrêt sur son 4e temps), groove (4-11), break (12-15), montée (16-19),
# drop (20-24, le groove rejoué), coup final (25). Accords en boucle sur 4 mesures : un saut de la fin de la mesure a au début de
# la mesure b ne s'entend pas si b occupe la place de a+1 dans le cycle et lui ressemble (mesuré : `docs/SON.md`).
# (début dans le film, fin dans le film, instant du morceau lu au début du segment)
MONTAGE = [
    (0.00, 5.30, MESURES[3] - 2.90),   # fin de l'intro ; à 2,9 s la mesure d'avant le groove, dont l'arrêt (4,7 s) cache le raccord
    (5.30, 17.30, MESURES[8]),         # le groove (2e phrase, ≈ la 1re) ; à 14,9 s sa propre transition vers le break, avec l'encre
    (17.30, T['rembobine'], MESURES[17]),   # la montée, sous un filtre qui s'ouvre ; le drop (mesure 20) à 24,5 s sur « tu es payé »
    (26.90, 31.10, MESURES[19]),       # après le rewind, la dernière mesure de la montée revient du fond ; le drop avec le logo (29,3 s)
    (31.10, DUREE, MESURES[25]),       # le dernier clic : le coup final du morceau (un temps plus tôt, même accord)
]
XF = 0.007     # demi-largeur des fondus enchaînés (s), centrés 5 ms avant la barre : les attaques des mesures arrivent 10 à 30 ms après


def coupure(tc):
    """fréquence du passe-bas (Hz) à l'instant tc, None = ouvert ; chaque courbe part d'où la précédente s'arrête"""
    if tc < 2.90: return 1600 * (20000 / 1600) ** ((max(0.0, tc) / 2.90) ** 2.4)         # l'intro s'ouvre vers le groove
    if 16.10 <= tc < 17.30: return 20000 * (2000 / 20000) ** ((tc - 16.10) / 1.20)        # le break, déjà sombre, se ferme : il cache le raccord
    if 17.30 <= tc < 19.70: return 2000 * (3000 / 2000) ** ((tc - 17.30) / 2.40)          # la montée commence sous l'encre
    if 19.70 <= tc < 24.50: return 3000 * (20000 / 3000) ** (((tc - 19.70) / 4.80) ** 2)  # puis s'ouvre jusqu'au drop
    if 26.90 <= tc < 29.30: return 1500 * (20000 / 1500) ** (((tc - 26.90) / 2.40) ** 2.2)  # après le rewind, elle revient du fond
    return None


def musique():
    src = S.lire(MUSIQUE_SRC)
    out = np.zeros((N, 2))
    x = n_(2 * XF); entree = np.sin(np.linspace(0, np.pi / 2, x))[:, None]; sortie = entree[::-1]   # puissance constante
    for f0, f1, m0 in MONTAGE:
        a = 0.0 if f0 == 0 else f0 - 0.005 - XF
        b = f1 if f1 in (T['rembobine'], DUREE) else f1 - 0.005 + XF
        i0 = n_(a); j0 = n_(m0 + (a - f0)); seg = src[j0:j0 + n_(b) - i0].copy()
        if f0 == 0: e = n_(0.12); seg[:e] *= np.sin(np.linspace(0, np.pi / 2, e))[:, None] ** 2     # la boucle repart en douceur
        else: seg[:x] *= entree
        if f1 == T['rembobine']: e = n_(0.003); seg[-e:] *= np.linspace(1, 0, e)[:, None]          # le disque continue dans le rewind
        elif f1 != DUREE: seg[-x:] *= sortie
        out[i0:i0 + len(seg)] += seg
    i = n_(31.75); out[i:] *= np.linspace(1, 0, N - i)[:, None] ** 1.5      # la queue du coup final s'éteint avec le film
    out = S.stft_filtre(out, lambda tc, f: np.ones_like(f) if coupure(tc) is None else 1 / np.sqrt(1 + (f / coupure(tc)) ** 4), n=2048, hop=512)
    # le rewind : la main freine le disque à l'instant exact où le drop s'arrête, le relance en arrière, il s'arrête avant la reprise
    f0, _, m0 = MONTAGE[2]
    poser(out, S.tourne_disque(src, m0 + T['rembobine'] - f0), T['rembobine'])
    return out


# ================================================================== BRUITAGES
DOSSIER_B = ICI / 'audio' / 'bruitages'
GAIN_BRUITAGES = -3.4       # gain fixe du bus (dB) : les niveaux de chaque bruitage ci-dessous sont absolus, pareils dans les quatre formats
CHOIX = {   # usage → (fichier, variante retenue) ; à changer ici si une autre variante te plaît mieux
    'clic': ('clic', 3), 'tap': ('tap', 2), 'souffle': ('souffle', 1), 'souffle_b': ('souffle', 2),
    'cartes': ('cartes', 2), 'carte': ('cartes', 1), 'tampon': ('tampon', 2), 'feutre': ('feutre', 1), 'feutre_b': ('feutre', 2),
    'nappe': ('nappe', 1), 'nappe_b': ('nappe', 3), 'carton': ('carton', 3), 'deballage': ('deballage', 1),
    'pieces': ('pieces', 2), 'rembobinage': ('rembobinage', 3), 'clavier': ('clavier', 3),
}


def source(usage):
    f, k = CHOIX[usage]
    return S.lire(DOSSIER_B / f'{f}-{k}.mp3')


def pic(x):
    """instant du maximum de l'enveloppe (s)"""
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); w = n_(0.004)
    return int(np.argmax(np.convolve(e, np.ones(w) / w, 'same'))) / S.SR


def coupe(x, a, b, fi=0.002, fo=0.03):
    y = x[n_(max(0, a)):n_(b)].copy(); i, o = n_(fi), min(n_(fo), len(y) // 2)
    y[:i] *= np.linspace(0, 1, i)[:, None]; y[-o:] *= np.linspace(1, 0, o)[:, None]
    return y


def vitesse(x, facteur):
    """varispeed : lit plus vite (facteur > 1, plus court et plus aigu) ou plus lentement"""
    n = int(len(x) / facteur); idx = np.arange(n) * facteur
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)


def a_duree(x, d):
    """ramène un souffle à la durée d'un mouvement de caméra (varispeed, sans artefact)"""
    actif = len(x) / S.SR
    return vitesse(x, actif / d) if abs(actif / d - 1) > 0.02 else x


def bruitages(fmt):
    """deux bus : les bruitages (baissés sous la voix au mixage) et les clics, qui suivent les gestes et ne s'effacent jamais"""
    tel = fmt == '9x16'
    largeur = {'16x9': 1.0, '1x1': 0.55, '4x5': 0.5, '9x16': 0.35}[fmt]
    P = lambda x: float(np.clip((x - 0.5) * 1.3 * largeur, -1, 1))
    fen = 0.67 if fmt == '16x9' else 0.5
    bus, clics = np.zeros((N, 2)), np.zeros((N, 2))
    def place(sig, t, db, pan=0.0):
        poser(bus, sig * S.db(db), t, pan=pan)

    # ---- les sources, préparées une fois
    c = source('clic'); p = pic(c); CLIC = coupe(c, p - 0.006, p + 0.09)
    if tel:   # le doigt sur la vitre : le corps du tap, plus un soupçon de l'aigu du clic pour qu'il passe sur un haut-parleur de téléphone
        tp = source('tap'); q = pic(tp)
        CLIC = S.normalise(S.somme(coupe(tp, q - 0.006, q + 0.09), S.fft_filtre(CLIC, S.hp(3000, 2)) * S.db(-14)), S.db(-5.0))
    # les souffles d'ElevenLabs sont graves : sous 150 Hz ils ne font que brouiller la basse du morceau
    s1 = source('souffle'); SOUFFLE_A = S.fft_filtre(coupe(s1, 0, 0.75, 0.01, 0.2), S.hp(150, 2))
    s2 = source('souffle_b'); SOUFFLE_B = S.fft_filtre(coupe(s2, 0, 0.9, 0.01, 0.25), S.hp(150, 2))
    CARTES = S.normalise(coupe(source('cartes'), 0.30, 0.82, 0.01, 0.05), 0.8)
    cs = source('carte'); p = pic(cs); CARTE = coupe(cs, p - 0.015, p + 0.11)
    tp = source('tampon'); p = pic(tp); TAMPON = coupe(tp, p - 0.02, p + 0.35)
    fe = source('feutre'); p = pic(fe); TRAIT = coupe(fe, p - 0.12, p + 0.10, 0.01, 0.04)
    FEUTRE_B = coupe(source('feutre_b'), 0.0, 0.45, 0.01, 0.08)
    NAPPE = source('nappe'); NAPPE_B = source('nappe_b')
    CARTON = source('carton'); DEBALLAGE = source('deballage')
    PIECES = source('pieces'); REMB = coupe(source('rembobinage'), 0.0, 0.55, 0.005, 0.15)
    CLAVIER = coupe(source('clavier'), 0.08, 0.62, 0.005, 0.06)
    clic = lambda t, x=0.5, db=-4: poser(clics, CLIC * S.db(db), t - (0.006 if not tel else 0.004), pan=P(x))

    # ---- le site, le catalogue, la pépite
    clic(T['clic1'], 0.46)
    place(a_duree(SOUFFLE_B, T['recul'][1] + 0.15), T['recul'][0], -4, P(0.55))
    clic(T['clicPuce'], fen - 0.1)
    place(CARTES, T['clicPuce'] + 0.06, -10, P(fen))
    place(a_duree(SOUFFLE_A, T['plonge'][1]), T['plonge'][0], -7, 0)
    clic(T['clicCoeur'], 0.52)
    clic(T['clicPhoto'], 0.5)
    place(a_duree(SOUFFLE_A, 0.62), T['clicPhoto'] + 0.02, -9, P(fen))
    # ---- le prix : le trait barre l'ancien prix, le tampon pose la remise
    place(a_duree(SOUFFLE_B, T['plongePrix'][1]), T['plongePrix'][0], -10, P(fen))
    place(TRAIT, T['barre'] - 0.02, -9, P(0.55))
    place(TAMPON, T['remise'] - 0.02, 2, P(0.6))
    clic(T['clicCommander'], fen + 0.05, -2)
    for tg in T['garanties']: place(FEUTRE_B, tg, -12, P(fen + 0.05))
    # ---- l'encre avale l'écran (le sommet du souffle tombe quand elle couvre tout), les engagements se posent
    place(NAPPE, T['encre'][0] + T['encre'][1] - 0.06 - pic(NAPPE), -3)
    for k, te in enumerate(T['engagements']): place(CARTE * (0.85 + 0.15 * (k % 2)), te + 0.08, -8, P(0.68 if fmt == '16x9' else 0.55))
    place(a_duree(SOUFFLE_A, T['retour'][1]), T['retour'][0], -10, P(0.8) if fmt == '16x9' else 0)
    place(a_duree(SOUFFLE_B, T['morph'][1]), T['morph'][0], -12, P(fen))
    # ---- le tomate avale l'écran, la vente, l'argent
    place(NAPPE_B, T['tomate'][0] + T['tomate'][1] - 0.06 - pic(NAPPE_B), -3)
    clic(T['clicVendre'], 0.55 if fmt == '16x9' else 0.5, -3)
    place(PIECES, T['paye'][0] - 0.02, -9, P(0.62))
    place(TRAIT, T['trait'] - 0.02, -11, P(0.27 if fmt == '16x9' else 0.5))
    place(REMB, T['rembobine'], -14)
    # ---- le carton rassemble le monde (le rabat claque quand il se referme), l'adresse se tape, le carton s'ouvre
    place(CARTON, T['carton'][0] + T['carton'][1] - pic(CARTON), -5, P(0.31 if fmt == '16x9' else 0.5))
    place(CLAVIER, T['adresse'], -9, P(0.7 if fmt == '16x9' else 0.5))
    clic(T['clicFin'], 0.7 if fmt == '16x9' else 0.5, -2)
    place(DEBALLAGE, T['clicFin'] + 0.02 - pic(DEBALLAGE) * 0.5, -2)
    return bus, clics


# ================================================================== MIXAGE
def lufs_tableau(x):
    tmp = ICI / 'audio' / '_mesure.wav'; S.ecrire(tmp, x); I, TP = S.loudness(tmp); tmp.unlink(); return I


def duck(places, profondeur=-8.0, avant=0.07, apres=0.25, doux=None, pont=0.5):
    """courbe d'effacement sous la voix ; doux : profondeur dans les passages calmes (accroche, monde encre) ;
    entre deux phrases séparées de moins de `pont` secondes, la musique reste baissée (sinon elle pompe entre les mots)"""
    g = np.zeros(N); tt = t_(N)
    for k, (a, b) in enumerate(places):
        if k + 1 < len(places) and places[k + 1][0] - b < pont: b = places[k + 1][0]
        m = np.clip(np.minimum((tt - (a - avant)) / avant, ((b + apres) - tt) / apres), 0, 1)
        if doux is not None and (a < 2.9 or 14.4 <= a < 19.8): m = m * doux / profondeur
        g = np.maximum(g, m)
    return S.db(profondeur * g)


def master(x, sortie):
    """bus final : légère colle, −14 LUFS, crête vraie ≤ −1,5 dBTP (loudnorm en deux passes, puis limiteur)"""
    brut = ICI / 'audio' / '_brut.wav'; S.ecrire(brut, x, 32)
    pre = 'highpass=f=25,acompressor=threshold=-18dB:ratio=2:attack=12:release=160:makeup=1'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(brut), '-af', pre + ',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(brut), '-af', pre + ',' + ln + ',alimiter=limit=0.80:level=disabled',
                    '-ar', str(S.SR), '-c:a', 'pcm_s24le', str(sortie)], check=True)
    brut.unlink()
    return S.loudness(sortie)


def rendre(fmt, V, places, M):
    d = ICI / 'audio' / 'stems' / fmt; d.mkdir(parents=True, exist_ok=True)
    B, C = bruitages(fmt)
    vs = stereo(V, 0) * S.db(-16 - lufs_tableau(V))                                       # voix à −16 LUFS
    act = np.clip(-20 * np.log10(duck(places, -1.0)), 0, 1)
    encoche = lambda tc, f: S.cloche(2600, -5.0 * act[min(N - 1, max(0, n_(tc)))], 1.6)(f) * S.cloche(1100, -1.5 * act[min(N - 1, max(0, n_(tc)))], 1.2)(f)
    ms = S.stft_filtre(M * S.db(-17.0 - lufs_tableau(M)), encoche, n=2048, hop=512) * duck(places, -10.0, doux=-5.0)[:, None]
    bs = (B * duck(places, -3.0)[:, None] + C) * S.db(GAIN_BRUITAGES)                    # bruitages : bas, en retrait sous la voix ; les clics restent
    for nom, x in (('voix', vs), ('musique', ms), ('bruitages', bs)): S.ecrire(d / f'{nom}.wav', x)
    sortie = ICI / 'audio' / f'mix-{fmt}.wav'; I, TP = master(vs + ms + bs, sortie)
    video = ICI / 'out' / 'livraison' / f'vintage_v02_{fmt}_30fps.mp4'
    out = ICI / 'out' / 'livraison' / f'vintage_{VERSION}_{fmt}.mp4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(video), '-i', str(sortie), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', str(out)], check=True)
    print(f'{fmt} : {I:.1f} LUFS · crête {TP:.1f} dBTP → {out.name}')


if __name__ == '__main__':
    formats = sys.argv[1:] or ['16x9', '9x16', '1x1', '4x5']
    V, places = voix()
    M = musique()
    S.ecrire(ICI / 'audio' / 'musique-montee.wav', M)
    for f in formats: rendre(f, V, places, M)
