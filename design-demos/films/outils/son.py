"""son.py — moteur audio des films, en code (numpy + ffmpeg) : instruments, bruitages, DSP, mixage.

Tout est synthétisé : aucune banque de sons, aucun échantillon tiers. Les filtres statiques passent par la FFT
(phase nulle), les filtres qui bougent par une STFT (masque par trame), la réverbération par convolution avec une
réponse impulsionnelle synthétique. Chaque fonction rend un signal float64 (mono : (n,), stéréo : (n, 2)) à 48 kHz.
"""
import json, math, subprocess
import numpy as np

SR = 48000
TAU = 2 * np.pi


# ============================================================ E/S
def lire(path, mono=False):
    """lit n'importe quel fichier audio (ffmpeg) → float64, 48 kHz, stéréo (ou mono)"""
    ch = 1 if mono else 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x if mono else x.reshape(-1, 2)


def ecrire(path, x, bits=24):
    """écrit un WAV (24 bits par défaut) ; x mono ou stéréo"""
    x = np.asarray(x, np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    fmt = {16: 'pcm_s16le', 24: 'pcm_s24le', 32: 'pcm_f32le'}[bits]
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', fmt, str(path)],
                   input=x.astype(np.float32).tobytes(), check=True)


def loudness(path):
    """mesure EBU R128 : intégrée (LUFS) et crête vraie (dBTP)"""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    I = TP = None
    for l in r.splitlines():
        l = l.strip()
        if l.startswith('I:'): I = float(l.split()[1])
        if l.startswith('Peak:'): TP = float(l.split()[1])
    return I, TP


# ============================================================ bases
def n_(s): return int(round(s * SR))
def t_(n): return np.arange(n) / SR
def db(g): return 10 ** (g / 20)
def rng(seed): return np.random.default_rng(seed)
def hz(midi): return 440.0 * 2 ** ((midi - 69) / 12)


def env(n, a=0.002, tau=0.2, hold=0.0):
    """attaque linéaire puis décroissance exponentielle (constante tau), avec un palier facultatif"""
    t = t_(n)
    e = np.minimum(1.0, t / max(a, 1e-5))
    d = np.clip(t - a - hold, 0, None)
    return e * np.exp(-d / max(tau, 1e-5))


def adsr(n, a, d, s, r, gate):
    """enveloppe ADSR : gate = durée tenue (s)"""
    t = t_(n)
    e = np.where(t < a, t / max(a, 1e-5), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-5)))
    rel = np.clip(t - gate, 0, None)
    return e * np.where(t > gate, np.exp(-rel / max(r, 1e-5)), 1.0)


def stereo(x, pan=0.0):
    """mono → stéréo, panoramique à puissance constante (pan −1 gauche … +1 droite) ; pan peut être un tableau"""
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)


def sature(x, drive=1.5):
    return np.tanh(drive * x) / np.tanh(drive)


def somme(*xs):
    """additionne des signaux de longueurs différentes (mono ou stéréo)"""
    st = any(x.ndim == 2 for x in xs); n = max(len(x) for x in xs)
    out = np.zeros((n, 2)) if st else np.zeros(n)
    for x in xs:
        if st and x.ndim == 1: x = stereo(x, 0)
        out[:len(x)] += x
    return out


def normalise(x, pic=1.0):
    m = np.abs(x).max()
    return x * (pic / m) if m > 0 else x


def poser(bus, sig, t0, gain=1.0, pan=None):
    """ajoute sig (mono ou stéréo) dans bus (stéréo) à l'instant t0 (s)"""
    if sig.ndim == 1: sig = stereo(sig, 0.0 if pan is None else pan)
    elif pan is not None: sig = sig * np.array([min(1, 1 - pan), min(1, 1 + pan)])
    i = n_(t0)
    if i < 0: sig = sig[-i:]; i = 0
    m = min(len(sig), len(bus) - i)
    if m > 0: bus[i:i + m] += sig[:m] * gain


# ============================================================ filtres
def fft_filtre(x, gain_f):
    """filtre statique à phase nulle : gain_f(fréquences) → gains"""
    n = len(x); N = 1 << (n - 1).bit_length()
    f = np.fft.rfftfreq(N, 1 / SR); g = gain_f(f)
    if x.ndim == 1: return np.fft.irfft(np.fft.rfft(x, N) * g, N)[:n]
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], N) * g, N)[:n] for c in range(x.shape[1])], 1)


def lp(fc, o=2): return lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * o))
def hp(fc, o=2): return lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * o))
def bp(fc, q=1.0): return lambda f: 1 / np.sqrt(1 + (q * (np.maximum(f, 1e-3) / fc - fc / np.maximum(f, 1e-3))) ** 2)
def cloche(fc, g, oct=1.0):
    """bosse ou creux (dB) centré sur fc, largeur en octaves"""
    return lambda f: db(g * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / fc) / (oct / 2.355)) ** 2))
def plateau_aigu(fc, g): return lambda f: db(g / (1 + (fc / np.maximum(f, 1)) ** 2))
def plateau_grave(fc, g): return lambda f: db(g / (1 + (np.maximum(f, 1) / fc) ** 2))
def chaine(*fs): return lambda f: np.prod([g(f) for g in fs], axis=0)


def stft_filtre(x, masque, n=2048, hop=512):
    """filtre qui bouge : masque(t_centre (s), fréquences) → gains, appliqué trame par trame (Hann, recouvrement 75 %)"""
    mono = x.ndim == 1
    X = x[:, None] if mono else x
    L = len(X); w = np.hanning(n + 1)[:-1]
    pad = np.zeros((L + 2 * n, X.shape[1])); pad[n:n + L] = X
    out = np.zeros_like(pad); norm = np.zeros(len(pad))
    f = np.fft.rfftfreq(n, 1 / SR)
    for s in range(0, len(pad) - n, hop):
        tc = (s + n / 2 - n) / SR
        g = masque(tc, f)
        for c in range(X.shape[1]):
            seg = pad[s:s + n, c] * w
            out[s:s + n, c] += np.fft.irfft(np.fft.rfft(seg) * g, n) * w
        norm[s:s + n] += w ** 2
    out = out[n:n + L] / np.maximum(norm[n:n + L, None], 1e-6)
    return out[:, 0] if mono else out


def convolue(x, h):
    """convolution par FFT ; x mono ou stéréo, h mono ou stéréo → longueur de x"""
    n = len(x); m = len(h); N = 1 << (n + m - 1).bit_length()
    X = x if x.ndim == 2 else np.stack([x, x], 1)
    Hh = h if h.ndim == 2 else np.stack([h, h], 1)
    return np.stack([np.fft.irfft(np.fft.rfft(X[:, c], N) * np.fft.rfft(Hh[:, c], N), N)[:n] for c in range(2)], 1)


def ri(duree=1.8, predelai=0.018, sombre=4500, largeur=1.0, precoces=True, seed=3):
    """réponse impulsionnelle stéréo : bruit qui décroît (RT60 = duree), aigus amortis plus vite, réflexions précoces"""
    r = rng(seed); n = n_(duree); t = t_(n)
    ir = r.standard_normal((n, 2))
    ir[:, 1] = ir[:, 1] * largeur + ir[:, 0] * (1 - largeur)
    ir *= np.exp(-6.9 * t / duree)[:, None]
    ir = stft_filtre(ir, lambda tc, f: 1 / np.sqrt(1 + (f / (sombre * np.exp(-max(tc, 0) / (duree * .55)) + 600)) ** 2), n=1024, hop=256)
    if precoces:
        for k in range(10):
            i = n_(0.004 + r.random() * 0.06); ir[i] += (r.random((2,)) - .5) * 3 * (1 - k / 12)
    out = np.zeros((n + n_(predelai), 2)); out[n_(predelai):] = ir
    return out / np.sqrt((out ** 2).sum() / 2)


# ============================================================ oscillateurs
def phase(f, n):
    """phase intégrée d'une fréquence (scalaire ou tableau)"""
    f = np.broadcast_to(np.asarray(f, np.float64), (n,))
    return TAU * np.cumsum(f) / SR


def scie(f, n, harm_max=60, fmax=14000, seed=0):
    """dent de scie à bande limitée (additive), phases aléatoires pour la largeur"""
    t = t_(n); r = rng(seed); K = int(min(harm_max, fmax / max(f, 20)))
    k = np.arange(1, K + 1)[None, :]
    return (np.sin(TAU * f * k * t[:, None] + r.random(K)[None, :] * TAU) / k).sum(1) * 0.6


# ============================================================ batterie
def kick(vel=1.0, ton=48.0, longueur=0.42, seed=1):
    n = n_(longueur + .05); t = t_(n)
    f = ton + 135 * np.exp(-t / 0.028) + 38 * np.exp(-t / 0.11)
    corps = np.sin(phase(f, n)) * np.exp(-t / (longueur * .62)) * np.minimum(1, t / 0.0012)
    m = n_(0.010)
    clic = fft_filtre(rng(seed).standard_normal(m), chaine(hp(1800), lp(9000))) * env(m, 0.0002, 0.0025)
    corps[:m] += clic * 0.22
    return sature(corps, 1.8) * vel


def clap(vel=1.0, seed=0):
    r = rng(seed); n = n_(0.4); t = t_(n); x = np.zeros(n)
    for k, o in enumerate([0, .0085, .017, .026]):
        i = n_(o); m = n - i
        x[i:] += r.standard_normal(m) * np.exp(-t[:m] / (0.0055 if k < 3 else 0.12)) * (0.75 if k < 3 else 1)
    x = fft_filtre(x, chaine(bp(1350, .85), hp(450), lp(7000), cloche(3000, 2, 1.2)))
    return normalise(x, vel)


def shaker(vel=0.6, seed=0, long=0.045):
    n = n_(0.11); x = rng(seed).standard_normal(n) * env(n, 0.006, long)
    x = fft_filtre(x, chaine(hp(5200, 3), lp(12500)))
    return normalise(x, vel)


def hat(vel=0.5, ouvert=False, seed=0):
    n = n_(0.35 if ouvert else 0.08); t = t_(n)
    metal = sum(np.sign(np.sin(TAU * f * t + i)) for i, f in enumerate([305, 437, 541, 788, 1013, 1323]))
    x = (rng(seed).standard_normal(n) * 0.7 + metal * 0.12) * env(n, 0.0008, 0.14 if ouvert else 0.018)
    x = fft_filtre(x, chaine(hp(7200, 3), lp(16000)))
    return normalise(x, vel)


def rim(vel=0.6, seed=0):
    n = n_(0.07); t = t_(n)
    x = np.sin(TAU * 1720 * t) * np.exp(-t / 0.010) + 0.55 * np.sin(TAU * 830 * t) * np.exp(-t / 0.016)
    m = n_(0.002); x[:m] += fft_filtre(rng(seed).standard_normal(m), hp(3000)) * 0.25
    return normalise(x, vel)


def conga(f0=220.0, vel=0.6, claque=False, seed=0):
    n = n_(0.45); t = t_(n)
    f = f0 * (1 + 0.07 * np.exp(-t / 0.018))
    ph = phase(f, n)
    x = (np.sin(ph) + 0.18 * np.sin(1.52 * ph) + 0.07 * np.sin(2.31 * ph)) * env(n, 0.0015, 0.16 if not claque else 0.07)
    m = n_(0.02)
    gifle = fft_filtre(rng(seed).standard_normal(m), bp(2400 if claque else 1500, 1.2)) * env(m, 0.0003, 0.006)
    x[:m] += gifle * (0.9 if claque else 0.35)
    return normalise(x, vel)


def log_drum(f0, duree=0.32, vel=0.8, glisse=0.0, seed=0):
    """le log drum de l'amapiano : un sinus boisé, attaque qui tombe de haut, saturé, glissando facultatif (demi-tons)"""
    n = n_(duree + 0.25); t = t_(n)
    f = f0 * (1 + 0.85 * np.exp(-t / 0.016))
    if glisse: f = f * 2 ** (glisse / 12 * np.clip((t - duree * .55) / 0.09, 0, 1))
    ph = phase(f, n)
    x = np.sin(ph) + 0.32 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    e = np.minimum(1, t / 0.0025) * np.exp(-t / (duree * .6 + .05))
    x = sature(x * e * 1.6, 2.2)
    m = n_(0.018); x[:m] += fft_filtre(rng(seed).standard_normal(m), lp(1800)) * env(m, 0.0004, 0.005) * 0.25
    return fft_filtre(x, lp(3200, 2)) * vel


def sub(f, duree, vel=0.7):
    n = n_(duree + .08); t = t_(n)
    return np.sin(phase(f, n)) * adsr(n, 0.006, 0.3, 0.85, 0.05, duree) * vel


# ============================================================ claviers
def rhodes(f, duree=0.5, vel=0.7, seed=0):
    """piano électrique FM : corps (rapport 1) + lame (rapport 14) qui claque à l'attaque"""
    n = n_(duree + 1.4); t = t_(n)
    I = (0.8 + 2.2 * vel) * np.exp(-t / 0.42)
    It = (0.4 + 1.1 * vel) * np.exp(-t / 0.011)
    mod = np.sin(TAU * f * t) * I + np.sin(TAU * 14.0 * f * t) * It
    x = np.sin(TAU * f * t + mod + rng(seed).random() * TAU)
    a = np.minimum(1, t / 0.0018) * np.exp(-t / (1.6 if f < 300 else 1.05 if f < 600 else 0.7))
    a *= np.where(t > duree, np.exp(-(t - duree) / 0.09), 1)
    return sature(x * a, 1.25) * vel


def rhodes_accord(midis, duree, vel=0.65, ecart=0.35, seed=0, trem=4.6):
    """accord de piano électrique, stéréo (notes réparties), trémolo stéréo"""
    sigs = [rhodes(hz(m), duree, vel * (0.85 + 0.3 * ((i * 37 % 10) / 10)), seed + i) for i, m in enumerate(midis)]
    n = max(len(s) for s in sigs); out = np.zeros((n, 2)); t = t_(n)
    for i, s in enumerate(sigs):
        p = (i / max(1, len(sigs) - 1) - .5) * 2 * ecart
        out[:len(s)] += stereo(s, p)
    out[:, 0] *= 1 + 0.13 * np.sin(TAU * trem * t)
    out[:, 1] *= 1 + 0.13 * np.sin(TAU * trem * t + np.pi)
    return out / len(midis) ** 0.5


def marimba(f, vel=0.7, duree=0.7, seed=0):
    n = n_(duree + .3); t = t_(n)
    x = (np.sin(TAU * f * t) * np.exp(-t / 0.42) + 0.33 * np.sin(TAU * 3.932 * f * t) * np.exp(-t / 0.055)
         + 0.11 * np.sin(TAU * 9.24 * f * t) * np.exp(-t / 0.018))
    x *= np.minimum(1, t / 0.0008)
    m = n_(0.004); x[:m] += fft_filtre(rng(seed).standard_normal(m), bp(3000, 1)) * 0.15
    return x * vel


def nappe(midis, duree, coupure=1400, vel=0.5, attaque=0.35, seed=0):
    """nappe chaude : dents de scie désaccordées, filtrées, en stéréo large"""
    n = n_(duree + .8); out = np.zeros((n, 2)); t = t_(n)
    e = adsr(n, attaque, 0.5, 0.85, 0.5, duree)
    for i, m in enumerate(midis):
        for j, (det, p) in enumerate([(-0.11, -.7), (0.0, 0.0), (0.12, .7)]):
            x = scie(hz(m + det), n, harm_max=40, fmax=6000, seed=seed + i * 7 + j)
            out += stereo(x * e, p) / 3
    out = fft_filtre(out, lp(coupure, 2))
    return out * vel / len(midis) ** 0.5


# ============================================================ effets musicaux
def riser(duree, f0=350, f1=7000, vel=0.5, seed=0):
    """bruit dont la bande monte, et qui s'ouvre en stéréo ; finit au maximum"""
    n = n_(duree); t = t_(n); r = rng(seed)
    x = r.standard_normal((n, 2))
    centre = lambda tc: f0 * (f1 / f0) ** np.clip(tc / duree, 0, 1)
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (1.4 * (np.maximum(f, 1) / centre(tc) - centre(tc) / np.maximum(f, 1))) ** 2), n=1024, hop=256)
    a = (t / duree) ** 2.2
    tonal = np.sin(phase(110 * 2 ** (2 * t / duree), n)) * 0.12
    return (x * a[:, None] + stereo(tonal * a, 0)) * vel


def chute(duree=1.0, vel=0.5, seed=0):
    """l'inverse d'un riser : la bande descend, le son s'éteint"""
    n = n_(duree); t = t_(n)
    x = rng(seed).standard_normal((n, 2))
    centre = lambda tc: 6000 * (250 / 6000) ** np.clip(tc / duree, 0, 1)
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (1.3 * (np.maximum(f, 1) / centre(tc) - centre(tc) / np.maximum(f, 1))) ** 2), n=1024, hop=256)
    return x * ((1 - t / duree) ** 1.6)[:, None] * vel


def cymbale_inverse(duree=0.8, vel=0.5, seed=0):
    n = n_(duree); t = t_(n)
    x = fft_filtre(rng(seed).standard_normal((n, 2)), chaine(hp(4500, 2), lp(15000)))
    return x * ((t / duree) ** 3)[:, None] * vel


def impact(vel=1.0, grave=52, seed=0):
    n = n_(1.4); t = t_(n)
    b = np.sin(phase(grave + 40 * np.exp(-t / 0.05), n)) * np.exp(-t / 0.42)
    m = n_(0.4); bruit = fft_filtre(rng(seed).standard_normal(m), lp(900)) * env(m, 0.001, 0.12)
    b[:m] += bruit * 0.5
    return sature(b, 1.4) * vel


def tourne_disque(musique, t_depart, duree=0.62, frein=0.07, vmax=5.0, tau=0.17):
    """le « rewind » du DJ, lu à vitesse variable depuis t_depart (s) : la main freine le disque (vitesse 1 → 0, sans saut),
    le relance en arrière jusqu'à −vmax, puis il ralentit et s'arrête. Le niveau suit la vitesse, comme une cellule de platine ;
    la partie arrière est lue dans une copie filtrée sous 20 kHz / vmax, pour que les aigus accélérés ne se replient pas."""
    n = n_(duree); t = np.arange(n) / SR
    pousse = np.clip((t - frein) / 0.035, 0, 1)
    v = np.where(t < frein, np.cos(np.pi / 2 * t / frein) ** 2, 0.0) - vmax * pousse * np.exp(-np.maximum(0.0, t - frein - 0.035) / tau)
    pos = t_depart * SR + np.concatenate([[0.0], np.cumsum(v[:-1])])
    a, b = max(0, int(pos.min()) - 8), min(len(musique), int(pos.max()) + 8)
    clair = musique[a:b]; sombre = fft_filtre(clair, lp(20000 / vmax, 4))
    lire_ = lambda x: np.stack([np.interp(pos - a, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    out = np.where((t < frein)[:, None], lire_(clair), lire_(sombre))      # bascule quand le disque est à l'arrêt (niveau nul)
    g = np.minimum(1.0, np.abs(v)) ** 0.5
    g[-n_(0.04):] *= np.linspace(1, 0, n_(0.04))
    return fft_filtre(out * g[:, None], hp(40))


# ============================================================ bruitages d'interface
def clic(vel=0.8, seed=0, relache=0.065):
    """clic de souris : appui (net) puis relâche (plus doux, un peu plus aigu)"""
    def un(g, f, s):
        n = n_(0.03); t = t_(n); r = rng(s)
        x = fft_filtre(r.standard_normal(n), chaine(bp(f, 1.6), hp(900))) * env(n, 0.0002, 0.0035)
        x += np.sin(TAU * 240 * t) * np.exp(-t / 0.006) * 0.25
        return x * g
    n = n_(relache + 0.04); x = np.zeros(n)
    a = un(1.0, 3300, seed); x[:len(a)] += a
    b = un(0.42, 3900, seed + 1); i = n_(relache); x[i:i + len(b)] += b[:n - i]
    return normalise(x, vel)


def tap(vel=0.7, seed=0):
    """toucher d'écran : un « toc » doux et mat"""
    n = n_(0.06); t = t_(n)
    x = np.sin(phase(210 * (1 + .4 * np.exp(-t / .006)), n)) * np.exp(-t / 0.014)
    x += fft_filtre(rng(seed).standard_normal(n), lp(1800)) * env(n, 0.0003, 0.006) * 0.5
    return normalise(x, vel)


def pop(f0=660, vel=0.6, seed=0):
    """apparition d'un élément : « bloop » accordé"""
    n = n_(0.12); t = t_(n)
    f = f0 * (1 + 0.5 * (1 - np.exp(-t / 0.012)))
    x = np.sin(phase(f, n)) * env(n, 0.0015, 0.035)
    m = n_(0.003); x[:m] += rng(seed).standard_normal(m) * 0.15
    return x * vel


def whoosh(duree=0.5, f0=400, f1=3000, vel=0.6, pan0=0.0, pan1=0.0, pic=0.6, seed=0, q=1.1):
    """souffle de mouvement : bande qui glisse (f0 → f1), enveloppe en cloche, panoramique qui voyage"""
    n = n_(duree); t = t_(n); u = t / duree
    x = rng(seed).standard_normal(n)
    centre = lambda tc: f0 * (f1 / f0) ** np.clip(tc / duree, 0, 1)
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (q * (np.maximum(f, 1) / centre(tc) - centre(tc) / np.maximum(f, 1))) ** 2), n=512, hop=128)
    a = np.where(u < pic, (u / pic) ** 1.6, ((1 - u) / (1 - pic)) ** 2.2)
    return stereo(x * a, pan0 + (pan1 - pan0) * u) * vel


def tic_roue(f=1600, vel=0.5, seed=0):
    """cran de la roue du titre : petit souffle puis le cliquet, accordé"""
    n = n_(0.13); t = t_(n); x = np.zeros(n)
    m = n_(0.07); sw = fft_filtre(rng(seed).standard_normal(m), bp(5000, 1.4)) * np.sin(np.pi * t[:m] / 0.07) ** 2 * 0.25
    x[:m] += sw
    i = n_(0.055); k = n - i; tk = t_(k)
    x[i:] += (np.sin(TAU * f * tk) * np.exp(-tk / 0.012) + fft_filtre(rng(seed + 1).standard_normal(k), hp(3000)) * np.exp(-tk / 0.002) * 0.4)
    return normalise(x, vel)


def carte(vel=0.4, seed=0):
    """une carte qui bascule : papier qui claque"""
    n = n_(0.05); x = fft_filtre(rng(seed).standard_normal(n), bp(3200, 0.9)) * env(n, 0.0004, 0.008)
    return normalise(x, vel)


def claque_carte(vel=0.7, seed=0):
    """une carte posée sur la table : corps grave + papier"""
    n = n_(0.16); t = t_(n)
    x = np.sin(phase(150 * (1 + .3 * np.exp(-t / .01)), n)) * np.exp(-t / 0.035) * 0.8
    x += fft_filtre(rng(seed).standard_normal(n), chaine(bp(2600, .7), hp(500))) * env(n, 0.0005, 0.018)
    return normalise(x, vel)


def tampon(vel=0.9, seed=0):
    """le tampon « −49 % » : un coup sec et mat"""
    n = n_(0.35); t = t_(n)
    x = np.sin(phase(95 * (1 + .5 * np.exp(-t / .012)), n)) * np.exp(-t / 0.11)
    x += np.sin(TAU * 265 * t) * np.exp(-t / 0.035) * 0.5
    x += fft_filtre(rng(seed).standard_normal(n), bp(1300, .8)) * env(n, 0.0003, 0.025) * 0.8
    return sature(normalise(x, vel), 1.3)


def feutre(duree=0.3, vel=0.35, seed=0):
    """un trait de feutre (barrer, entourer) : grattement qui accompagne le geste"""
    n = n_(duree); t = t_(n); r = rng(seed)
    gr = np.abs(fft_filtre(r.standard_normal(n), lp(40))) ; gr = gr / gr.max()
    x = fft_filtre(r.standard_normal(n), chaine(bp(3800, 1.6), hp(1500))) * (0.4 + 0.6 * gr)
    return x * np.sin(np.pi * t / duree) ** 0.8 * vel


def tick_num(vel=0.25, f=3600, seed=0):
    n = n_(0.02); t = t_(n)
    return np.sin(TAU * f * (1 + 0.04 * rng(seed).random()) * t) * np.exp(-t / 0.0028) * vel


def like(vel=0.6):
    """le cœur : une bulle et deux notes claires"""
    n = n_(0.6); out = np.zeros(n)
    b = pop(520, 0.7); out[:len(b)] += b
    for k, (m, d) in enumerate([(81, 0.0), (88, 0.07)]):
        s = marimba(hz(m), 0.45, 0.35, seed=k); i = n_(0.02 + d); out[i:i + len(s)] += s[:n - i]
    return normalise(out, vel)


def gonfle(duree=0.6, vel=0.9, clair=False, seed=0):
    """la matière qui gonfle et avale l'écran : une houle qui monte, puis le « vroum » quand elle couvre tout"""
    n = n_(duree + 0.9); t = t_(n); u = np.clip(t / duree, 0, 1)
    r = rng(seed)
    haut = 5200 if clair else 2200
    x = r.standard_normal(n)
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (np.maximum(f, 1) / (180 + (haut - 180) * min(1, max(tc, 0) / duree) ** 1.5)) ** 4), n=1024, hop=256)
    houle = x * (u ** 1.8) * np.where(t < duree, 1, np.exp(-(t - duree) / 0.12))
    g = np.sin(phase(32 + 40 * u ** 1.5 * (1.3 if clair else 1), n)) * (u ** 2) * np.where(t < duree, 1, np.exp(-(t - duree) / 0.35))
    out = houle * 0.55 + g * 0.8
    i = n_(duree - 0.02); b = impact(0.9, 46 if not clair else 58, seed)
    out[i:] += b[:n - i]
    return stereo(normalise(out, vel), 0)


def aspiration(duree=0.75, vel=0.8, seed=0):
    """le monde rentre dans le carton : un souffle qui se resserre, de plus en plus vite"""
    n = n_(duree); t = t_(n); u = t / duree
    x = rng(seed).standard_normal((n, 2))
    centre = lambda tc: 5000 * (380 / 5000) ** np.clip(tc / duree, 0, 1) ** 0.7
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (1.2 * (np.maximum(f, 1) / centre(tc) - centre(tc) / np.maximum(f, 1))) ** 2), n=1024, hop=256)
    a = u ** 2.4
    largeur = 1 - u
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2 * largeur
    return np.stack([m + s, m - s], 1) * a[:, None] * vel


def carton(vel=0.9, seed=0):
    """le carton se referme sur le monde : un « poc » grave et cartonné"""
    n = n_(0.5); t = t_(n)
    x = np.sin(phase(78 * (1 + .6 * np.exp(-t / .01)), n)) * np.exp(-t / 0.13)
    x += fft_filtre(rng(seed).standard_normal(n), bp(620, 1.4)) * env(n, 0.0006, 0.06) * 0.9
    x += fft_filtre(rng(seed + 1).standard_normal(n), lp(2500)) * env(n, 0.0003, 0.012) * 0.6
    return sature(normalise(x, vel), 1.2)


def plouf(f0=180, vel=0.5, seed=0):
    """une pièce qui tombe dans le carton"""
    n = n_(0.14); t = t_(n)
    x = np.sin(phase(f0 * (1 + .7 * np.exp(-t / .008)), n)) * np.exp(-t / 0.04)
    x += fft_filtre(rng(seed).standard_normal(n), bp(900, 1)) * env(n, 0.0004, 0.01) * 0.4
    return normalise(x, vel)


def bloop(vel=0.6):
    """la mascotte rebondit : un « bwoup » caoutchouc"""
    n = n_(0.35); t = t_(n)
    f = 240 + 420 * (1 - np.exp(-t / 0.03)) + 18 * np.sin(TAU * 16 * t) * np.exp(-t / 0.08)
    x = np.sin(phase(f, n)) * env(n, 0.002, 0.09)
    return normalise(x, vel)


def eclat(vel=0.4, seed=0):
    """étincelle : partiels aigus brefs, larges"""
    n = n_(0.9); out = np.zeros((n, 2)); t = t_(n); r = rng(seed)
    for k, m in enumerate([88, 95, 100, 104]):
        s = np.sin(TAU * hz(m) * (1 + .002 * r.random()) * t) * env(n, 0.001, 0.12 + 0.06 * k) * (0.8 - 0.12 * k)
        out[n_(0.025 * k):] += stereo(s, (k / 3 - .5) * 1.4)[:n - n_(0.025 * k)]
    return out * vel


def logo(vel=0.8, seed=0):
    """le logo en relief se pose : un « plop » brillant et rond, puis une étincelle"""
    n = n_(1.0); t = t_(n)
    x = np.sin(phase(150 * (1 + .9 * np.exp(-t / .02)), n)) * env(n, 0.002, 0.14)
    x += fft_filtre(rng(seed).standard_normal(n), lp(1400)) * env(n, 0.0005, 0.03) * 0.5
    out = stereo(x, 0) * 0.9
    e = eclat(0.35, seed); out[:len(e)] += e[:len(out)]
    return normalise(out, vel)


def touche(vel=0.3, seed=0):
    n = n_(0.04); t = t_(n); r = rng(seed)
    x = fft_filtre(r.standard_normal(n), bp(2600 + 600 * r.random(), 1.5)) * env(n, 0.0002, 0.005)
    x += np.sin(TAU * (280 + 60 * r.random()) * t) * np.exp(-t / 0.008) * 0.3
    return normalise(x, vel)


def tissu(duree=1.0, vel=0.25, seed=0):
    """froissement de tissu (les tenues changent)"""
    n = n_(duree); t = t_(n); r = rng(seed)
    bosses = np.zeros(n)
    for k in range(int(duree * 22)):
        c = r.random() * duree; w = 0.02 + r.random() * 0.05
        bosses += np.exp(-0.5 * ((t - c) / w) ** 2) * (0.4 + r.random())
    x = fft_filtre(r.standard_normal(n), chaine(bp(2200, .6), hp(700))) * bosses
    return normalise(x * np.sin(np.pi * t / duree) ** 0.6, vel)


def morphose(duree=0.85, vel=0.45, seed=0):
    """la fenêtre devient téléphone : un glissement vitré qui se resserre, puis un petit cran"""
    n = n_(duree); t = t_(n); u = t / duree
    f = 1900 * (520 / 1900) ** u
    x = (np.sin(phase(f, n)) + 0.5 * np.sin(phase(f * 1.503, n))) * np.sin(np.pi * u) ** 1.5 * 0.35
    w = whoosh(duree, 2500, 700, 0.5, 0.25, -0.05, 0.45, seed)
    out = stereo(x, 0) + w
    c = clic(0.35, seed + 3, 0.04); i = n_(duree - 0.06); out[i:i + len(c)] += stereo(c, 0)[:n - i]
    return out * vel


def chime(vel=0.7):
    """la signature sonore : deux notes, une seule fois dans le film (l'argent arrive)"""
    n = n_(1.6); out = np.zeros((n, 2))
    for k, (m, d, p) in enumerate([(88, 0.0, -0.25), (93, 0.11, 0.25)]):
        s = somme(marimba(hz(m), 0.8, 1.2, seed=k), 0.35 * rhodes(hz(m), 0.6, 0.5, seed=k + 9))
        i = n_(d); out[i:i + len(s)] += stereo(s, p)[:n - i]
    return normalise(out, vel)


def rembobinage(duree=0.5, vel=0.5, seed=0):
    """la bande qui se rembobine : un ronronnement qui monte, avec un battement mécanique"""
    n = n_(duree); t = t_(n); u = t / duree
    f = 260 * (2200 / 260) ** (u ** 0.7)
    x = np.sign(np.sin(phase(f, n))) * 0.25 + np.sin(phase(f * 0.5, n)) * 0.3
    x *= 1 + 0.5 * np.sign(np.sin(TAU * (18 + 40 * u) * t))
    x = fft_filtre(x, chaine(lp(5000), hp(150)))
    return stereo(x * np.sin(np.pi * u) ** 0.7, 0) * vel


def glisse_doigt(vel=0.4, seed=0):
    """un doigt qui lance la page : frottement bref sur la vitre"""
    return whoosh(0.22, 1800, 4200, vel, 0.1, 0.0, 0.35, seed, q=0.8)


def defilement(duree=1.2, vel=0.3, seed=0):
    """la page qui file puis freine (inertie)"""
    n = n_(duree); t = t_(n); u = t / duree
    x = rng(seed).standard_normal(n)
    x = stft_filtre(x, lambda tc, f: 1 / np.sqrt(1 + (1.0 * (np.maximum(f, 1) / (3200 * (700 / 3200) ** min(1, max(tc, 0) / duree)) - (3200 * (700 / 3200) ** min(1, max(tc, 0) / duree)) / np.maximum(f, 1))) ** 2), n=512, hop=128)
    return stereo(x * (1 - u) ** 2.2 * np.minimum(1, t / 0.03), 0) * vel


def deballage(vel=1.0, seed=0):
    """le dernier clic : le carton s'ouvre — souffle large et clair, grave profond, étincelle"""
    a = whoosh(0.75, 600, 7000, 0.8, -0.6, 0.6, 0.35, seed, q=0.7)
    b = whoosh(0.75, 500, 6000, 0.8, 0.6, -0.6, 0.35, seed + 1, q=0.7)
    full = np.zeros((n_(1.6), 2))
    poser(full, somme(a, b), 0.0); poser(full, impact(0.8, 44, seed), 0.0); poser(full, eclat(0.4, seed + 2), 0.08)
    return normalise(full, vel)
