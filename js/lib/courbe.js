/**
 * courbe — la geometrie partagee des sections.
 *
 * Le hero fait circuler ses realisations sur des courbes ; la section
 * du travail fait descendre la matiere sur un fil. C'est le meme
 * probleme : parcourir une Bezier a vitesse reguliere, et savoir ou
 * l'on est.
 *
 * Une Bezier ne s'echantillonne pas a vitesse constante : le parametre
 * t avance vite dans les virages et lentement dans les lignes droites.
 * On construit donc une table de longueurs une fois, et on y cherche.
 */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mod = (k, m) => ((k % m) + m) % m;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Rattrapage indepedant de la cadence : tau est le temps de reponse. */
export const ease = (dt, tau) => 1 - Math.exp(-dt / tau);

export function bez(c, t) {
  const m = 1 - t, a = m * m * m, b = 3 * m * m * t, d = 3 * m * t * t, e = t * t * t;
  return { x: a * c[0].x + b * c[1].x + d * c[2].x + e * c[3].x,
           y: a * c[0].y + b * c[1].y + d * c[2].y + e * c[3].y };
}

export function bezD(c, t) {
  const m = 1 - t;
  return { x: 3 * m * m * (c[1].x - c[0].x) + 6 * m * t * (c[2].x - c[1].x) + 3 * t * t * (c[3].x - c[2].x),
           y: 3 * m * m * (c[1].y - c[0].y) + 6 * m * t * (c[2].y - c[1].y) + 3 * t * t * (c[3].y - c[2].y) };
}

export const lerpCtrl = (a, b, t) => a.map((p, i) => ({ x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t }));

/** Echantillonne la courbe a longueur constante pour une vitesse reguliere. */
export function buildPath(ctrl, samples = 220) {
  const pts = [];
  let len = 0, prev = null;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples, p = bez(ctrl, t), d = bezD(ctrl, t);
    if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y);
    pts.push({ x: p.x, y: p.y, a: Math.atan2(d.y, d.x), s: len });
    prev = p;
  }
  const path = { pts, length: len };
  path.aMid = pointAt(path, len / 2).a;
  return path;
}

/** Le point situe a `s` millimetres du depart, et l'angle de la courbe. */
export function pointAt(path, s) {
  const pts = path.pts;
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].s < s) lo = mid; else hi = mid; }
  const A = pts[lo], B = pts[hi], f = clamp((s - A.s) / ((B.s - A.s) || 1), 0, 1);
  return { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, a: A.a + angleDiff(B.a, A.a) * f };
}

/**
 * Une suite de Beziers cubiques qui passe par tous les points donnes,
 * chacune raccordee a la suivante sans casser la pente (Catmull-Rom
 * converti en Bezier). C'est ce qui permet de tracer un fil qui visite
 * des ancres placees n'importe ou sans qu'on voie les jointures.
 *
 * Renvoie une table de longueurs unique, donc parcourable comme une
 * seule courbe, et le `d` d'un `<path>` pret a poser.
 */
export function courbeParPoints(points, samples = 40) {
  if (points.length < 2) return { pts: [], length: 0, d: '' };
  const P = points;
  const pts = [];
  let len = 0, prev = null;
  let d = `M${P[0].x.toFixed(1)},${P[0].y.toFixed(1)}`;

  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    // Tension 1/6 : la courbe reste douce sans boucler sur elle-meme.
    const c = [
      p1,
      { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
      { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
      p2,
    ];
    d += ` C${c[1].x.toFixed(1)},${c[1].y.toFixed(1)} ${c[2].x.toFixed(1)},${c[2].y.toFixed(1)}`
       + ` ${c[3].x.toFixed(1)},${c[3].y.toFixed(1)}`;
    for (let k = i === 0 ? 0 : 1; k <= samples; k++) {
      const t = k / samples, p = bez(c, t), dd = bezD(c, t);
      if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push({ x: p.x, y: p.y, a: Math.atan2(dd.y, dd.x), s: len });
      prev = p;
    }
  }
  return { pts, length: len, d };
}
