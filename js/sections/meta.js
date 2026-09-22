/**
 * 03 — La metamorphose.
 *
 * Le fil du site. Des qu'on commence a descendre, la matiere quitte la
 * capsule du titre — la cage reste, vide — et vient au centre. Puis elle
 * prend trois formes, les trois gestes du metier :
 *
 *   une marque      elle s'arrondit en carre doux, et le logo apparait
 *   une image       elle s'etire en affiche, et l'affiche apparait
 *   une interface   elle se couche en ecran, et l'interface apparait
 *
 * A chaque fois, la forme prend EXACTEMENT la proportion du visuel : on
 * ne rogne rien, c'est la matiere qui s'adapte au travail. Le travail
 * apparait par le centre de la matiere, qui s'eclaircit — il ne se pose
 * pas dessus, il en sort.
 *
 * La matiere est liquide pendant qu'elle change de forme : des gouttes
 * suivent ses bords avec retard et se fondent dans elle. Au repos elle
 * est nette — le filtre de fusion ne tourne que pendant le mouvement.
 *
 * Tout est rembobinable ; rien n'est capture. Sans script ou en
 * mouvement reduit, la section montre les trois gestes poses.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const mix = (a, b, t) => a + (b - a) * t;
const mixF = (A, B, t) => ({
  cx: mix(A.cx, B.cx, t), cy: mix(A.cy, B.cy, t),
  w: mix(A.w, B.w, t), h: mix(A.h, B.h, t), r: mix(A.r, B.r, t),
});

/** Un rectangle a coins ronds. Une seule structure pour toutes les formes :
    la capsule, le carre doux, l'affiche et l'ecran n'en sont que des reglages. */
function trace({ cx, cy, w, h, r }) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = x0 + w, y1 = y0 + h;
  const f = (v) => v.toFixed(1);
  return `M${f(x0 + r)},${f(y0)}H${f(x1 - r)}A${f(r)},${f(r)} 0 0 1 ${f(x1)},${f(y0 + r)}`
    + `V${f(y1 - r)}A${f(r)},${f(r)} 0 0 1 ${f(x1 - r)},${f(y1)}`
    + `H${f(x0 + r)}A${f(r)},${f(r)} 0 0 1 ${f(x0)},${f(y1 - r)}`
    + `V${f(y0 + r)}A${f(r)},${f(r)} 0 0 1 ${f(x0 + r)},${f(y0)}Z`;
}

// Les temps de la scene, sur son avancee de 0 a 1. Chaque visuel a une
// entree, un palier pour le regarder, et une sortie.
const TEMPS = [
  { entre: [0.02, 0.10], sort: [0.28, 0.35] },   // la marque
  { entre: [0.48, 0.56], sort: [0.66, 0.72] },   // l'affiche
  { entre: [0.84, 0.92], sort: null },            // l'interface
];
const MORPH = [[0.34, 0.48], [0.70, 0.84]];       // marque → affiche → interface

export default defineSection('meta', '[data-meta]', (section) => {
  const html = document.documentElement;
  const hero = document.querySelector('[data-hero]');
  const pill = document.querySelector('[data-pill]');
  const scene = section.querySelector('[data-meta-scene]');
  const svg = section.querySelector('[data-meta-svg]');
  const forme = section.querySelector('[data-meta-forme]');
  const clip = section.querySelector('[data-meta-clip]');
  const deg = section.querySelector('[data-meta-deg]');
  const trou = section.querySelector('[data-meta-trou]');
  const matiere = section.querySelector('[data-meta-matiere]');
  const gouttes = [...section.querySelectorAll('[data-meta-goutte]')];
  const images = [...section.querySelectorAll('[data-meta-image]')];
  const gestes = [...section.querySelectorAll('[data-geste]')];
  if (!hero || !pill || !svg || images.length !== 3) return;

  // En mouvement reduit, pas de scene : les trois gestes restent poses.
  if (env.reduced) return;
  section.setAttribute('data-scene', '');

  const AR = images.map((im) => +im.dataset.ar);
  let W = 0, H = 0, FORMES = [];

  /** Les trois formes d'arrivee, a la proportion exacte de leur visuel. */
  function mesure() {
    W = window.innerWidth; H = window.innerHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const etroit = W < 760;
    const cx = W / 2, cy = H * (etroit ? 0.42 : 0.44);
    // La marque : un carre doux.
    const cote = Math.min(H * 0.42, W * (etroit ? 0.7 : 0.4));
    // L'affiche : haute, bornee par la hauteur de l'ecran.
    const hA = Math.min(H * 0.6, W * 0.86 / AR[1]);
    // L'ecran : large, borne par la largeur.
    const wE = Math.min(W * (etroit ? 0.9 : 0.62), H * 0.5 * AR[2]);
    FORMES = [
      { cx, cy, w: cote * AR[0], h: cote, r: cote * 0.2 },
      { cx, cy, w: hA * AR[1], h: hA, r: 14 },
      { cx, cy, w: wE, h: wE / AR[2], r: 16 },
    ];
  }

  // Chaque goutte suit un point du bord de la forme — les coins et le
  // milieu des cotes — avec du retard. C'est ce retard qui fait liquide.
  const ANCRES = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, -0.5], [0, 0.5]];
  const G = gouttes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, pose: false }));

  let actif = false, sortie = false, demande = 0, last = 0;

  function rend(now) {
    demande = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;

    const rh = hero.getBoundingClientRect();
    const rs = section.getBoundingClientRect();
    // a : la sortie du titre, pendant que le hero s'en va.
    const a = clamp(-rh.top / Math.max(1, rh.height), 0, 1);
    // p : l'avancee de la scene, une fois la section a l'ecran.
    const course = rs.height - H;
    const p = course > 4 ? clamp(-rs.top / course, 0, 1) : 0;

    const doitEtre = a > 0.004 && rs.bottom > 0;
    if (doitEtre !== actif) { actif = doitEtre; scene.toggleAttribute('data-actif', actif); }
    const part = a > 0.01;
    if (part !== sortie) { sortie = part; html.toggleAttribute('data-meta-sortie', part); }
    if (!actif) return;

    // La forme. Elle part de la capsule du titre, la ou elle est a cet
    // instant, et vient se poser au centre en devenant la marque.
    const pr = pill.getBoundingClientRect();
    const F0 = { cx: pr.left + pr.width / 2, cy: pr.top + pr.height / 2, w: pr.width, h: pr.height, r: pr.height / 2 };
    let F = mixF(F0, FORMES[0], smooth(0.06, 0.92, a));
    const m1 = smooth(...MORPH[0], p), m2 = smooth(...MORPH[1], p);
    if (m1 > 0) F = mixF(F, FORMES[1], m1);
    if (m2 > 0) F = mixF(F, FORMES[2], m2);
    const d = trace(F);
    forme.setAttribute('d', d);
    clip.setAttribute('d', d);
    deg.setAttribute('x1', (F.cx - F.w / 2).toFixed(1)); deg.setAttribute('y1', (F.cy - F.h / 2).toFixed(1));
    deg.setAttribute('x2', (F.cx + F.w / 2).toFixed(1)); deg.setAttribute('y2', (F.cy + F.h / 2).toFixed(1));

    // Le travail sort de la matiere : elle s'eclaircit depuis son centre,
    // et le visuel apparait dans le trou.
    let rev = 0;
    images.forEach((im, i) => {
      const T = TEMPS[i];
      const v = smooth(...T.entre, p) * (T.sort ? 1 - smooth(...T.sort, p) : 1);
      rev = Math.max(rev, v);
      im.setAttribute('x', (F.cx - F.w / 2).toFixed(1)); im.setAttribute('y', (F.cy - F.h / 2).toFixed(1));
      im.setAttribute('width', F.w.toFixed(1)); im.setAttribute('height', F.h.toFixed(1));
      im.setAttribute('opacity', smooth(0, 0.7, v).toFixed(3));
      const g = gestes[i];
      g.style.setProperty('--vu', smooth(0.3, 1, v).toFixed(3));
      g.style.setProperty('--bas', `${(F.cy + F.h / 2 + 26).toFixed(0)}px`);
    });
    trou.setAttribute('cx', F.cx.toFixed(1)); trou.setAttribute('cy', F.cy.toFixed(1));
    trou.setAttribute('r', (rev * Math.hypot(F.w, F.h) / 2 / 0.72 * 1.04).toFixed(1));
    matiere.setAttribute('opacity', (1 - smooth(0.82, 1, rev)).toFixed(3));

    // Les gouttes : elles suivent le bord avec un ressort amorti. En
    // mouvement elles trainent et se detachent ; au repos elles rentrent
    // dans la forme et disparaissent.
    let coule = false;
    G.forEach((g, i) => {
      const [u, v] = ANCRES[i];
      const tx = F.cx + u * F.w * 0.86, ty = F.cy + v * F.h * 0.86;
      if (!g.pose) { g.x = tx; g.y = ty; g.pose = true; }
      const k = 90, amort = 13;
      g.vx += ((tx - g.x) * k - g.vx * amort) * dt;
      g.vy += ((ty - g.y) * k - g.vy * amort) * dt;
      g.x += g.vx * dt; g.y += g.vy * dt;
      const retard = Math.hypot(tx - g.x, ty - g.y);
      const r = clamp(retard * 0.42, 0, Math.min(F.w, F.h) * 0.16);
      gouttes[i].setAttribute('cx', g.x.toFixed(1));
      gouttes[i].setAttribute('cy', g.y.toFixed(1));
      gouttes[i].setAttribute('r', r.toFixed(1));
      if (r > 0.8) coule = true;
    });
    matiere.toggleAttribute('data-coule', coule);

    // Tant qu'une goutte n'est pas revenue, on continue : la matiere
    // finit de se poser meme quand on a cesse de defiler.
    if (coule) demande = requestAnimationFrame(rend);
  }

  const onScroll = () => { if (!demande) demande = requestAnimationFrame(rend); };
  const onResize = () => { mesure(); onScroll(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  mesure();
  rend(performance.now());

  const stopEnv = onEnvChange(() => {
    if (!env.reduced) return;
    window.removeEventListener('scroll', onScroll);
    section.removeAttribute('data-scene');
    html.removeAttribute('data-meta-sortie');
  });

  return () => {
    cancelAnimationFrame(demande); stopEnv?.();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    html.removeAttribute('data-meta-sortie');
  };
});
