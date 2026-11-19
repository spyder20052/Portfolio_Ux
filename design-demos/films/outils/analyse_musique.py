#!/usr/bin/env python3
"""analyse_musique.py — tempo, temps, premiers temps de mesure et énergie par mesure d'un morceau (numpy seul).
  python3 analyse_musique.py morceau.mp3 [--bpm-attendu 100]"""
import sys, json, argparse
sys.path.insert(0, __import__('os').path.dirname(__file__))
import numpy as np, son as S

def enveloppe(x, n=2048, hop=480):
    """force d'attaque : flux spectral positif (log), toutes bandes, et bande grave à part"""
    m = x.mean(1) if x.ndim == 2 else x
    w = np.hanning(n); frames = 1 + (len(m) - n) // hop
    idx = np.arange(n)[None, :] + hop * np.arange(frames)[:, None]
    X = np.abs(np.fft.rfft(m[idx] * w, axis=1)); f = np.fft.rfftfreq(n, 1 / S.SR)
    L = np.log1p(100 * X)
    flux = np.maximum(L[1:] - L[:-1], 0)
    tout = np.concatenate([[0], flux.sum(1)])
    grave = np.concatenate([[0], flux[:, (f >= 35) & (f <= 160)].sum(1)])
    aigu = np.concatenate([[0], flux[:, f >= 5000].sum(1)])
    rms = np.sqrt((m[idx] ** 2).mean(1))
    return tout, grave, aigu, rms, hop / S.SR

def tempo(env, dt, lo=70, hi=180, attendu=None):
    e = env - np.convolve(env, np.ones(32) / 32, 'same'); e = np.maximum(e, 0)
    ac = np.correlate(e, e, 'full')[len(e) - 1:]
    lags = np.arange(len(ac)) * dt; bpm = 60 / np.maximum(lags, 1e-9)
    ok = (bpm >= lo) & (bpm <= hi)
    poids = np.exp(-0.5 * (np.log2(bpm / attendu) / 0.4) ** 2) if attendu else 1
    cand = np.where(ok)[0]; i = cand[np.argmax((ac * poids)[cand])]
    # affinage : peigne sur une grille fine de périodes autour du pic
    best = (None, -1)
    for p in np.linspace(lags[i] * 0.97, lags[i] * 1.03, 400):
        s = sum(np.interp(np.arange(0, len(e) * dt - p * 4, p * 4) + k * p, np.arange(len(e)) * dt, e).sum() for k in range(4))
        for ph in np.linspace(0, p, 24, endpoint=False):
            pass
        if s > best[1]: best = (p, s)
    return 60 / best[0], best[0]

def phase(env, dt, periode):
    t = np.arange(len(env)) * dt; best = (0, -1)
    for ph in np.linspace(0, periode, 200, endpoint=False):
        s = np.interp(np.arange(ph, t[-1], periode), t, env).sum()
        if s > best[1]: best = (ph, s)
    return best[0]

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('morceau'); a.add_argument('--bpm-attendu', type=float, default=100); A = a.parse_args()
    x = S.lire(A.morceau)
    tout, grave, aigu, rms, dt = enveloppe(x)
    bpm, per = tempo(tout + 2 * grave, dt, attendu=A.bpm_attendu)
    ph = phase(tout + 2 * grave, dt, per)
    t = np.arange(len(tout)) * dt
    beats = np.arange(ph, len(x) / S.SR, per)
    # premier temps de mesure : la position (modulo 4) où l'attaque grave est la plus forte
    fg = [np.interp(beats[k::4], t, grave).mean() for k in range(4)]
    k0 = int(np.argmax(fg)); mesures = beats[k0::4]
    print(f'tempo {bpm:.2f} BPM · temps {per:.4f} s · premier temps {ph:.3f} s · premier temps de mesure à {mesures[0]:.3f} s (force grave par position : {[round(v, 2) for v in fg]})')
    print(f'durée {len(x) / S.SR:.2f} s · {len(mesures)} mesures')
    rows = []
    for i, m0 in enumerate(mesures):
        m1 = m0 + 4 * per; sel = (t >= m0) & (t < m1)
        if sel.sum() == 0: continue
        r = 20 * np.log10(np.sqrt((rms[sel] ** 2).mean()) + 1e-9)
        rows.append({'mesure': i, 'debut': round(float(m0), 3), 'rms_db': round(float(r), 1), 'grave': round(float(grave[sel].mean()), 1), 'aigu': round(float(aigu[sel].mean()), 1)})
        print(f"m{i:02d} {m0:6.2f}s  niveau {r:6.1f} dB  attaques graves {grave[sel].mean():6.1f}  attaques aiguës {aigu[sel].mean():6.1f}")
    json.dump({'bpm': bpm, 'periode': per, 'phase': ph, 'mesures': [float(m) for m in mesures], 'lignes': rows}, open(A.morceau.rsplit('.', 1)[0] + '-analyse.json', 'w'), indent=1)
