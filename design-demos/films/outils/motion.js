/* motion.js — moteur de motion design déterministe (zéro dépendance).
   Contrat : chaque image est une fonction pure du temps. window.seek(t) peint l'image t.
   Pas de setTimeout, pas de requestAnimationFrame, pas de CSS transition/animation, pas de Math.random.
   Repris du skill motion-design-pro (§ 9.1) ; ajouts : seek asynchrone (images de vidéo décodées avant la capture),
   window.__ready (tout est chargé avant la première image). */
(function (G) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const pow = n => ({ in: p => p ** n, out: p => 1 - (1 - p) ** n, inOut: p => p < .5 ? (2 ** (n - 1)) * p ** n : 1 - ((-2 * p + 2) ** n) / 2 });
  const E = {
    none: p => p,
    power1: pow(2), power2: pow(3), power3: pow(4), power4: pow(5),
    expo: { in: p => p === 0 ? 0 : 2 ** (10 * p - 10), out: p => p === 1 ? 1 : 1 - 2 ** (-10 * p),
            inOut: p => p === 0 ? 0 : p === 1 ? 1 : p < .5 ? 2 ** (20 * p - 10) / 2 : (2 - 2 ** (-20 * p + 10)) / 2 },
    sine: { inOut: p => -(Math.cos(Math.PI * p) - 1) / 2, out: p => Math.sin(p * Math.PI / 2), in: p => 1 - Math.cos(p * Math.PI / 2) },
    back: (s = 1.7) => ({ out: p => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2 }),
    bezier: (x1, y1, x2, y2) => p => {
      let t = p; for (let i = 0; i < 8; i++) { const x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3 - p;
        const dx = 3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(dx) < 1e-6) break; t -= x / dx; }
      t = clamp(t); return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3; }
  };
  function spring(t, { stiffness = 180, damping = 20, mass = 1 } = {}) {
    if (t <= 0) return 0;
    const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
    if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }
  const tw = (t, t0, d, from, to, ease = E.expo.out) => lerp(from, to, ease(clamp((t - t0) / d)));
  const sp = (t, t0, from, to, cfg) => lerp(from, to, spring(t - t0, cfg));
  function keys(t, ks) {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
      const [a, va] = ks[i - 1], [b, vb, e = E.power3.inOut] = ks[i];
      return lerp(va, vb, e((t - a) / (b - a)));
    }
    return ks[ks.length - 1][1];
  }
  function rng(seed = 1) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  const live = (t, amp = 3, period = 1.6, i = 0) => amp * Math.sin((t / period + i * .37) * 2 * Math.PI);
  function set(el, s) {
    if (!el) return;
    const { x = 0, y = 0, z = 0, scale = 1, sx = 1, sy = 1, rot = 0, rx = 0, ry = 0, o = 1, blur = 0, origin } = s;
    el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rot}deg) scale(${scale * sx},${scale * sy})`;
    el.style.opacity = o;
    el.style.filter = blur > .05 ? `blur(${blur}px)` : 'none';
    if (origin) el.style.transformOrigin = origin;
    el.style.visibility = o <= .001 ? 'hidden' : 'inherit';
  }
  function split(el, by = 'word') {
    const txt = el.textContent; el.textContent = '';
    const parts = by === 'char' ? [...txt] : txt.split(/(\s+)/);
    return parts.map(p => { if (/^\s+$/.test(p)) { el.append(p); return null; }
      const s = document.createElement('span'); s.textContent = p; s.style.display = 'inline-block'; el.append(s); return s; }).filter(Boolean);
  }
  const grid = (bpm, offset = 0, perBar = 4) => ({ beat: 60 / bpm, at: (bar, beat = 1) => offset + ((bar - 1) * perBar + (beat - 1)) * 60 / bpm });
  // Moteur : scènes = [{start, end, el, render(tLocal, T)}] ; un render peut rendre une promesse (image à décoder)
  function film({ duration, fps = 30, scenes = [], camera, global, ready }) {
    G.__duration = duration; G.__fps = fps;
    G.__ready = (async () => { if (ready) await ready(); if (document.fonts) await document.fonts.ready; })();
    G.seek = async T => {
      await G.__ready;
      const jobs = [];
      for (const s of scenes) {
        const on = T >= s.start && T < s.end; if (s.el) s.el.style.display = on ? '' : 'none';
        if (on) jobs.push(s.render(T - s.start, T));
      }
      if (camera) jobs.push(camera(T)); if (global) jobs.push(global(T));
      await Promise.all(jobs);
      return true;
    };
  }
  G.M = { E, clamp, lerp, spring, tw, sp, keys, rng, live, set, split, grid, film };
})(window);
