/**
 * 02 — Hero.
 *
 * Deux chaines de realisations circulent sans fin sur deux courbes :
 *   - en haut a droite, elles descendent du haut et se fondent dans le coin droit ;
 *   - en bas a gauche, elles partent du bord gauche et se fondent en bas.
 *
 * Le trace n'est pas code en dur. Chaque courbe est ajustee a l'espace
 * reellement libre autour du texte, de la barre et du bouton pause, pour
 * qu'aucune carte ne passe jamais sur ce qu'il faut lire.
 *
 * Toutes les interactions, dans l'ordre ou le visiteur les rencontre :
 *   entree        les cartes arrivent lancees puis se calment ; la phrase se pose mot par mot
 *   curseur       les cartes enflent au passage de la main, la plus proche donne son nom.
 *                 Le flux ne s'arrete jamais : c'est l'arret qui rendait la scene inerte
 *   defilement    la scene avance : la phrase s'eloigne, les chaines accelerent et grandissent
 *   pastille      elle s'ouvre et ecarte vraiment les mots de sa ligne ; l'image suit le curseur
 *   toucher       la carte touchee enfle et se nomme pendant quelques secondes
 *   pause         arrete tout, choix retenu d'une visite a l'autre
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, mod, smooth, angleDiff, ease, bez, bezD, lerpCtrl, buildPath, pointAt } from '../lib/courbe.js';

const ROOT = '/assets/projects/';

/** Les realisations de chaque chaine. Titres et natures reprennent les fiches projet. */
const WORKS = {
  top: [
    { src: 'snaki/gallery-01',         title: 'Snaki',             kind: 'Identité visuelle' },
    { src: 'visual-3/gallery-01',      title: 'Campagnes BDE',     kind: 'Affiche' },
    { src: 'shooting-1/hero',          title: 'In Haircare',       kind: 'Direction artistique' },
    { src: 'lab/gallery-01',           title: 'Design Lab',        kind: 'Affiche' },
    { src: 'zitawi/hero',              title: 'Zitawi',            kind: 'Branding' },
    { src: 'visual-2/gallery-01',      title: 'Vintage Social',    kind: 'Contenu de marque' },
    { src: 'future-studio/gallery-02', title: 'Future Studio',     kind: 'Identité visuelle' },
  ],
  bottom: [
    { src: 'experiments-1/gallery-01', title: 'Halloween BDE',     kind: 'Affiche' },
    { src: 'snaki/gallery-02',         title: 'Snaki',             kind: 'Packaging' },
    { src: 'branding-1/gallery-01',    title: 'ArbitraChain',      kind: 'Logotype' },
    { src: 'shooting-1/gallery-02',    title: 'In Haircare',       kind: 'Campagne' },
    { src: 'visual-3/gallery-02',      title: 'Campagnes BDE',     kind: 'Affiche' },
    { src: 'zitawi/gallery-01',        title: 'Zitawi',            kind: 'Édition' },
    { src: 'divers-1/gallery-01',      title: 'Diversity Concept', kind: 'Design graphique' },
    { src: 'branding-2/gallery-01',    title: 'Ilôt Foncier',      kind: 'Branding' },
  ],
};
const url = (w) => `${ROOT}${w.src}-small.webp`;

/* ── Geometrie : voir js/lib/courbe.js, partage avec la section 03 ─*/

/**
 * La forme d'une courbe, decrite depuis le coin haut droit : u compte
 * vers la gauche, v vers le bas. Elle entre par le haut en biais,
 * s'arrondit, et sort par la droite un peu plus bas. La courbe du bas
 * est la meme forme tournee d'un demi-tour et parcourue a l'envers :
 * elle entre par la gauche et sort par le bas.
 */
function shape(corner, A, B, W, H, D) {
  const local = [
    { u: A * 1.08, v: -D },
    { u: A * 0.8,  v: B * 0.4 },
    { u: A * 0.36, v: B * 0.95 },
    { u: -D,       v: B * 1.1 },
  ];
  if (corner === 'top') return local.map((p) => ({ x: W - p.u, y: p.v }));
  // La courbe du bas est remontee : posee au ras du bord, elle donnait
  // l'impression que les cartes tombaient de la page.
  const lift = H * 0.08;
  return local.slice().reverse().map((p) => ({ x: p.u, y: H - p.v - lift }));
}

/**
 * La forme d'arrivee de la scene : une bande qui traverse tout l'ecran.
 * Les deux bandes ondulent en sens contraire et se croisent au milieu,
 * la ou etait la phrase. Meme sens de parcours que la courbe de coin,
 * pour que le passage de l'une a l'autre ne retourne jamais le flux.
 */
function band(corner, W, H, ouvre = 0) {
  // Un arc, pas une ligne : les deux bandes se creusent en sens
  // contraire et forment une lentille. Avec la rotation des cartes le
  // long de la courbe, on lit un cylindre vu de l'interieur.
  //
  // `ouvre` ecarte les deux arcs et les aplatit : c'est ce qui degage
  // le couloir du milieu quand le mot de la fin parait. Sans lui, la
  // lentille se referme exactement la ou il faut lire.
  const y = (corner === 'top' ? 0.33 : 0.69) + (corner === 'top' ? -0.07 : 0.07) * ouvre;
  const creux = (corner === 'top' ? 0.1 : -0.1) * (1 - ouvre * 0.72);
  return [
    { x: -0.3 * W, y: (y - creux) * H },
    { x:  0.2 * W, y: (y + creux * 1.15) * H },
    { x:  0.8 * W, y: (y + creux * 1.15) * H },
    { x:  1.3 * W, y: (y - creux) * H },
  ];
}



/** La courbe evite-t-elle tout ce qui doit rester lisible ? */
function clears(ctrl, obstacles) {
  for (let i = 0; i <= 90; i++) {
    const p = bez(ctrl, i / 90);
    for (const r of obstacles) if (p.x > r.l && p.x < r.r && p.y > r.t && p.y < r.b) return false;
  }
  return true;
}

/** Longueur de courbe reellement a l'ecran. */
function visibleLength(ctrl, W, H) {
  let len = 0, prev = null;
  for (let i = 0; i <= 90; i++) {
    const p = bez(ctrl, i / 90);
    const inside = p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;
    if (prev && inside) len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
}

/**
 * Cherche la plus grande courbe qui laisse le texte libre. On part de
 * la taille voulue et on reduit, en essayant plusieurs proportions.
 */
function fit(corner, W, H, D, obstacles, minVisible) {
  const landscape = W >= H;
  const A0 = landscape ? W * 0.64 : W * 0.95;
  const B0 = landscape ? H * 0.4 : H * 0.2;
  // Proportions essayees, de la forme voulue vers les formes plus
  // plates ou plus creusees. Le calcul ne tourne qu'au redimensionnement.
  const aspects = [1, 0.85, 1.18, 0.7, 1.4, 0.56, 1.7, 0.44, 2.1, 0.34];
  for (let lam = 1; lam >= 0.24; lam -= 0.03) {
    for (const k of aspects) {
      const ctrl = shape(corner, A0 * lam, B0 * lam * k, W, H, D);
      if (clears(ctrl, obstacles) && visibleLength(ctrl, W, H) >= minVisible) return ctrl;
    }
  }
  return null;
}

/* ── Section ───────────────────────────────────────────────────── */
export default defineSection('hero', '[data-hero]', (hero) => {
  const html = document.documentElement;
  const stage = hero.querySelector('[data-stage]');
  const layer = stage.querySelector('[data-chains]');
  const content = stage.querySelector('[data-hero-content]');
  const title = stage.querySelector('[data-hero-title]');
  const lead = stage.querySelector('.hero__lead');
  const cta = stage.querySelector('[data-hero-cta]');
  const pill = stage.querySelector('[data-pill]');
  const pillBox = stage.querySelector('[data-pill-box]');
  const goo = pill.querySelector('[data-goo]');        // le groupe des noyaux
  const gooSvg = pill.querySelector('[data-goo-svg]'); // le dessin qui les porte
  const burst = pill.querySelector('[data-burst]');
  const escape = stage.querySelector('[data-escape]');
  const pauseBtn = stage.querySelector('[data-pause]');
  const list = stage.querySelector('[data-chains-list]');
  const outro = stage.querySelector('[data-outro]');
  const evasion = stage.querySelector('[data-evasion]');
  const evasionTrace = stage.querySelector('[data-evasion-trace]');
  const evasionCoeur = stage.querySelector('[data-evasion-coeur]');
  // La premiere image de la sequence mesure 45 unites de large dans un
  // repere de 1000 : c'est ce qui donne l'echelle du calque, pour que la
  // matiere sorte exactement de sa cage et pas d'a cote.
  const EV_DEPART = 45;
  let evImage = -1, evAncre = null, evLargeur = 0, evMontre = false;

  // La sequence pese 35 ko compresses : elle ne doit pas retenir le
  // premier affichage. On la charge a part, des que la page est au
  // repos ou des qu'on entre dans la scene — bien avant la rupture, qui
  // demande de descendre de plus d'un ecran. Si elle n'est pas encore la,
  // la sortie retombe sur l'ancienne nappe instantanee : rien ne casse.
  let EVASION = null, COEUR = null, evCharge = null;
  const chargeEvasion = () => {
    evCharge ??= import('../data/evasion.js')
      .then((m) => { EVASION = m.EVASION; COEUR = m.COEUR; })
      .catch(() => { evCharge = null; });
    return evCharge;
  };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(chargeEvasion, { timeout: 3000 });

  // Pour les lecteurs d'ecran : les chaines sont decoratives, leur
  // contenu est donne une fois, en clair.
  const names = [...new Set([...WORKS.top, ...WORKS.bottom].map((w) => w.title))];
  list.textContent = `Réalisations présentées : ${names.join(', ')}.`;

  // Les images sont chargees d'avance : un changement de visuel ne doit
  // jamais laisser une carte vide.
  [...WORKS.top, ...WORKS.bottom].forEach((w) => { const i = new Image(); i.decoding = 'async'; i.src = url(w); });

  const state = {
    phase: 0,          // distance parcourue, sans borne, dans les deux sens
    boost: 0,          // vitesse ajoutee par le defilement, en px/s
    hold: 1,           // 1 : circule ; 0 : en pause
    stretch: 0,        // intensite de l'etirement de vitesse
    scene: 0,          // avancee de la scene, de 0 a 1
    paused: false,
    pillOpen: false,
    near: null,        // la carte la plus proche du curseur
    tap: null,         // la carte touchee au doigt
    tapUntil: 0,
    px: 0, py: 0,      // le curseur, en coordonnees de la fenetre
    pv: 0,             // sa vitesse, en pixels par seconde
    pointer: false,
  };

  let W = 0, H = 0, base = 40;
  const chains = [
    { name: 'top', works: WORKS.top, offset: 0, pool: [], path: null, cw: 120, ch: 150 },
    { name: 'bottom', works: WORKS.bottom, offset: 0, pool: [], path: null, cw: 120, ch: 150 },
  ];
  // Si une chaine ne trouve pas sa place, elle reessaie avec des cartes
  // plus petites avant de renoncer (ecrans courts).
  const SIZES = [1, 0.82, 0.68];

  /* ── Mise en place ─────────────────────────────────────────────── */
  /** Tout est mesure dans le repere de la scene, en coordonnees fenetre. */
  const rel = (el, sr) => {
    const r = el.getBoundingClientRect();
    return { l: r.left - sr.left, r: r.right - sr.left, t: r.top - sr.top, b: r.bottom - sr.top };
  };
  const grow = (r, m) => ({ l: r.l - m, r: r.r + m, t: r.t - m, b: r.b + m });
  /**
   * Les lignes de texte telles qu'elles sont ecrites. Un titre centre
   * est bien plus etroit que sa boite : mesurer la boite ferait fuir les
   * courbes pour rien.
   */
  const lineRects = (el, sr) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = [];
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const cy = (r.top + r.bottom) / 2;
      const line = lines.find((l) => Math.abs(l.cy - cy) < r.height * 0.5);
      if (!line) lines.push({ cy, l: r.left, r: r.right, t: r.top, b: r.bottom });
      else {
        line.l = Math.min(line.l, r.left); line.r = Math.max(line.r, r.right);
        line.t = Math.min(line.t, r.top);  line.b = Math.max(line.b, r.bottom);
      }
    }
    return lines.map((l) => ({ l: l.l - sr.left, r: l.r - sr.left, t: l.t - sr.top, b: l.b - sr.top }));
  };
  const shown = (el) => el && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';

  function makeCard(chain) {
    const el = document.createElement('div');
    el.className = 'chain__card';
    el.innerHTML = '<div class="chain__face"><img alt="" draggable="false" decoding="async">'
      + '<span class="chain__name"><b></b><i></i></span></div>';
    layer.appendChild(el);
    return { el, img: el.querySelector('img'), nameEl: el.querySelector('b'), kindEl: el.querySelector('i'),
             k: null, visible: false, x: 0, y: 0, sc: 1, u: 0, m: 0, work: null };
  }

  /**
   * Ou chaque morceau de texte part quand la pastille s'ouvre. Une onde :
   * direction radiale depuis le centre de la pastille, force d'autant
   * plus grande qu'on en est proche, et depart d'autant plus tot.
   */
  let words = [];
  function markScatter(sr, pr, open) {
    const cx = (pr.l + pr.r) / 2, cy = (pr.t + pr.b) / 2;
    // L'onde se mesure sur la pastille OUVERTE, pas au repos : sinon
    // elle est plus courte que ce qu'il faut degager et la forme
    // recouvre encore les mots qu'elle vient de pousser.
    // Large exprès : la pastille grandit de deux fois et demie en meme
    // temps, donc elle reprend la place liberee. Pour que l'ecartement
    // se voie, il faut projeter les mots bien au-dela du strict
    // necessaire.
    const reach = ((pr.r - pr.l) * open / 2) * 1.42;
    const items = [];
    for (const el of [...words, lead, cta]) {
      const r = rel(el, sr);
      const vx = (r.l + r.r) / 2 - cx, vy = (r.t + r.b) / 2 - cy;
      const d = Math.hypot(vx, vy) || 1;
      items.push({ el, ux: vx / d, uy: vy / d, d });
    }
    const near = Math.min(...items.map((i) => i.d));
    for (const it of items) {
      const force = reach * (reach / (it.d + reach));
      it.el.style.setProperty('--ex', `${(it.ux * force).toFixed(1)}px`);
      it.el.style.setProperty('--ey', `${(it.uy * force * 0.85).toFixed(1)}px`);
      it.el.style.setProperty('--er', `${(it.ux * 8).toFixed(1)}deg`);
      it.el.style.setProperty('--pd', ((it.d - near) / reach).toFixed(2));
    }
  }

  function layout() {
    const sr = stage.getBoundingClientRect();
    W = sr.width;
    H = sr.height;
    const cw0 = clamp(W * 0.088, 64, 138);
    base = cw0 * 0.33;

    // L'ouverture de la pastille est decrite en CSS ; le script la lit
    // pour savoir de combien la phrase doit s'ecarter.
    const pr = rel(pill, sr);
    const open = parseFloat(getComputedStyle(stage).getPropertyValue('--pill-s')) || 1;
    const pushPx = ((pr.r - pr.l) * (open - 1)) / 2;
    markScatter(sr, pr, open);

    const lines = [...lineRects(title, sr), ...lineRects(lead, sr)];
    // La ligne de la pastille s'ouvre : on reserve des maintenant la
    // place qu'elle prendra, sinon une carte s'y trouverait au survol.
    const pcy = (pr.t + pr.b) / 2, pgrow = ((pr.b - pr.t) * (open - 1)) / 2;
    for (const L of lines) {
      if (pcy > L.t - 2 && pcy < L.b + 2) { L.l -= pushPx; L.r += pushPx; L.t -= pgrow; L.b += pgrow; }
    }

    const text = [...lines, rel(cta, sr)];
    const chrome = ['.nav__brand', '[data-theme-toggle]', '.nav__cta']   // .nav__cta : visible seulement hors du hero
      .map((s) => document.querySelector(s))
      .filter(shown)
      .map((el) => rel(el, sr));
    if (shown(pauseBtn)) chrome.push(rel(pauseBtn, sr));

    for (const chain of chains) {
      let ctrl = null, cw = cw0;
      for (const f of SIZES) {
        cw = Math.round(cw0 * f);
        // Marge de securite : la demi-diagonale d'une carte, plus un souffle.
        const D = Math.hypot(cw, cw * 1.25) / 2 + 12;
        const obstacles = [...text.map((r) => grow(r, D)), ...chrome.map((r) => grow(r, D * 0.8))];
        ctrl = fit(chain.name, W, H, D, obstacles, cw * 1.32 * 2.2);
        if (ctrl) break;
      }
      chain.cw = cw;
      chain.ch = cw * 1.25;
      // L'ecart entre deux cartes ne depend plus de la longueur de la
      // courbe : il est fixe. La courbe s'allonge pendant la scene, et
      // c'est le nombre de cartes a l'ecran qui augmente, pas leur ecart.
      const gapTarget = cw * 1.32;
      chain.gap = gapTarget;
      chain.offset = chain.name === 'bottom' ? gapTarget * 0.5 : 0;
      // Si aucune courbe ne convient a cette taille, on garde celle
      // d'avant : une chaine qui disparait d'un coup est pire qu'une
      // chaine mal placee. C'est ce qui la faisait manquer au retour sur
      // l'onglet, quand un redimensionnement passager fait echouer la
      // recherche.
      if (!ctrl && chain.near) ctrl = chain.near;
      chain.near = ctrl;
      chain.far = ctrl ? band(chain.name, W, H) : null;
      chain.ouvert = ctrl ? band(chain.name, W, H, 1) : null;
      chain.pathNear = ctrl ? buildPath(ctrl) : null;
      chain.path = chain.pathNear;
      chain.q = 0;
      chain.fin = 0;
      // Le pool est dimensionne pour la plus longue des deux formes,
      // avec une carte d'avance : la chaine n'a jamais de trou quand une
      // carte sort et qu'une autre entre.
      const longest = ctrl ? Math.max(chain.pathNear.length,
        buildPath(chain.far, 60).length, buildPath(chain.ouvert, 60).length) : 0;
      const want = ctrl ? Math.ceil(longest / gapTarget) + 2 : 0;
      while (chain.pool.length < want) chain.pool.push(makeCard(chain));
      while (chain.pool.length > want) chain.pool.pop().el.remove();
      chain.pool.forEach((c) => {
        c.k = null;
        c.el.style.setProperty('--cw', `${cw}px`);
        // Sous cette taille, une carte ne peut pas porter de nom lisible.
        c.el.classList.toggle('chain__card--plain', cw < 84);
      });
    }
  }

  /* ── Rendu d'une chaine ────────────────────────────────────────── */
  let best = null;
  function place(chain, P, stretch, dt) {
    const { path, pool, works } = chain;
    if (!path) return;
    // En bande, les cartes prennent leurs distances : serrees, elles se
    // chevauchent une fois tournees.
    const gap = chain.gap * (1 + chain.q * 0.34);
    const L = path.length;
    const kMax = Math.floor(P / gap);
    const kMin = Math.ceil((P - L) / gap);
    for (const c of pool) c.live = false;
    // Le rayon de l'aimant : un peu plus d'une carte. Au-dela, rien.
    const R2 = 2 * (chain.cw * 1.0) ** 2;

    for (let k = kMin; k <= kMax; k++) {
      const card = pool[mod(k, pool.length)];
      if (card.live) continue;
      const s = P - k * gap;
      const work = works[mod(k, works.length)];
      if (card.k !== k) {
        card.k = k;
        card.work = work;
        card.img.src = url(work);
        card.nameEl.textContent = work.title;
        card.kindEl.textContent = work.kind;
      }
      card.live = true;

      const u = s / L;
      const pt = pointAt(path, s);
      // Profondeur : legere a l'entree, pleine au milieu, puis la carte
      // se retracte et s'efface a la sortie. C'est la disparition douce.
      const prof = u < 0.3 ? 0.9 + (u / 0.3) * 0.1 : u > 0.7 ? 1 - smooth(0.7, 1, u) * 0.48 : 1;
      const op = 1 - smooth(0.74, 0.97, u);

      // L'aimant : la carte enfle quand la main passe pres d'elle, et
      // se repose des qu'elle s'eloigne. Le flux, lui, ne s'arrete pas.
      //
      // Il n'existe que dans le hero au repos. Des que la scene se met
      // en marche, les cartes cessent de repondre au curseur : la fin
      // est un tableau, pas un terrain de jeu.
      let target = 0;
      if (chain.q > 0.04) target = 0;
      else if (state.tap === card) target = 1;
      else if (state.pointer && !env.reduced && op > 0.3) {
        const dx = pt.x - state.px, dy = pt.y - state.py;
        target = Math.exp(-(dx * dx + dy * dy) / R2);
        if (target < 0.02) target = 0;
      }
      card.m += (target - card.m) * ease(dt, 0.11);
      if (card.m > (best?.m ?? 0.42)) best = card;

      const sc = prof * (1 + card.m * 0.13);
      // La carte suit a moitie la courbe : elle s'incline sans chavirer.
      const r = angleDiff(pt.a, path.aMid) * 0.5;
      // Vitesse : etirement le long de la trajectoire.
      const sx = 1 + stretch * 0.11, sy = 1 - stretch * 0.045;

      // En bande, les cartes se tournent selon leur place sur l'arc :
      // celles des bords nous font face de biais. C'est ce qui donne le
      // relief du carrousel, sans aucune image de plus.
      const surArc = clamp((pt.x - W / 2) / (W / 2), -1, 1);
      const ry = chain.q > 0.001 ? (-chain.q * surArc * 20).toFixed(2) : 0;
      // Et de la profondeur : celles du milieu sont plus pres de nous.
      const relief = 1 + chain.q * 0.16 * (1 - Math.abs(surArc));
      card.x = pt.x; card.y = pt.y; card.sc = sc; card.u = u;
      card.el.style.transform =
        `translate3d(${pt.x.toFixed(1)}px,${pt.y.toFixed(1)}px,0) perspective(1100px) ` +
        `rotateY(${ry}deg) scale(${(sc * relief).toFixed(3)}) ` +
        `rotate(${pt.a.toFixed(4)}rad) scale(${sx.toFixed(3)},${sy.toFixed(3)}) ` +
        `rotate(${(r - pt.a).toFixed(4)}rad) translate(-50%,-50%)`;
      card.el.style.opacity = op.toFixed(3);
      const z = card.m > 0.02 ? String(2 + Math.round(card.m * 20)) : '';
      if (card.el.style.zIndex !== z) card.el.style.zIndex = z;
      if (!card.visible) { card.el.style.visibility = 'visible'; card.visible = true; }
    }
    for (const c of pool) {
      if (!c.live && c.visible) { c.el.style.visibility = 'hidden'; c.visible = false; c.m = 0; }
    }
  }

  /** La carte la plus proche du curseur porte son nom. Une seule. */
  function setNear(card) {
    if (state.near === card) return;
    state.near?.el.classList.remove('is-near');
    state.near = card;
    if (card) card.el.classList.add('is-near');
  }

  /* ── La matiere du titre ───────────────────────────────────────
   * Quatre noyaux qui se fondent les uns dans les autres, dans le
   * repere du trace (120 x 58). Ils rebondissent sur les parois : c'est
   * ce choc, rendu a la pastille, qui donne l'enfermement. La matiere
   * n'est donc pas une image mais une petite simulation — sinon rien ne
   * pourrait bousculer quoi que ce soit.
   */
  // Le dessin fait neuf fois la capsule ; la cage, elle, est le petit
  // rectangle du milieu. C'est ce qui permet a la matiere de sortir sans
  // qu'on voie jamais le rectangle du dessin.
  const VB = { w: 1080, h: 522 };
  const CAGE = { x0: VB.w / 2 - 60, x1: VB.w / 2 + 60, y0: VB.h / 2 - 29, y1: VB.h / 2 + 29 };
  const CROISIERE = 19;
  const blobs = [...goo.querySelectorAll('circle')].map((el, i) => {
    const a = (i / 4) * Math.PI * 2;
    return {
      el, r0: +el.getAttribute('r'), r: +el.getAttribute('r') * 0.86,
      x: VB.w / 2 + Math.cos(a) * 12, y: VB.h / 2 + Math.sin(a) * 7,
      vx: Math.cos(a * 2.3 + 1) * 19 + 5, vy: Math.sin(a * 1.7) * 17 + 4,
      dx: Math.cos(a + 0.6), dy: Math.sin(a + 0.6) * 0.7,   // sa direction de fuite
    };
  });
  // Les noyaux ne sont pas quatre billes : ce sont les maillons d'une
  // seule masse. Chaque paire voisine est tenue a une distance ou les
  // deux disques se recouvrent encore — la matiere peut donc s'etirer
  // jusqu'a remplir la capsule, mais jamais se couper en morceaux.
  // Sans ces liens, la cohesion seule cedait : la vitesse de croisiere
  // relance les noyaux a chaque image, ils depassaient le centre et
  // finissaient aux deux bouts de la cage, separes.
  const LIENS = blobs.slice(1).map((b, i) => ({
    a: blobs[i], b, max: (blobs[i].r + b.r) * 0.74,
  }));

  /** On ramene les maillons a portee les uns des autres. */
  function relie() {
    for (let k = 0; k < 3; k++) {
      for (const l of LIENS) {
        const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= l.max) continue;
        const c = (d - l.max) / 2, ux = dx / d, uy = dy / d;
        l.a.x += ux * c; l.a.y += uy * c;
        l.b.x -= ux * c; l.b.y -= uy * c;
      }
    }
  }

  // Ce que la pastille encaisse : une poussee et une deformation, qui
  // s'amortissent toutes seules.
  const shove = { x: 0, y: 0, bulge: 0 };

  function stir(dt, agit) {   // agit est reassigne quand la main approche
    // Une fois la paroi cedee, la matiere a disparu dans l'eclair ; en
    // pause, elle s'arrete net.
    if (escaped || state.hold < 0.02) return;
    /* Elle sent la main. Approchee doucement, elle vient voir : elle se
     * colle a la paroi du cote du curseur. Approchee brusquement, elle
     * detale a l'oppose. C'est la seule chose du site qui ait un
     * caractere — et c'est ce qui donne envie de rester dessus. */
    if (state.pointer && !env.reduced) {
      const pr = pill.getBoundingClientRect();
      const dcx = state.px - (pr.left + pr.width / 2);
      const dcy = state.py - (pr.top + pr.height / 2);
      const proche = 1 - clamp(Math.hypot(dcx, dcy) / (pr.width * 1.7), 0, 1);
      if (proche > 0.01) {
        // Le curseur, ramene dans le repere du dessin.
        const cxv = CAGE.x0 + ((state.px - pr.left) / pr.width) * (CAGE.x1 - CAGE.x0);
        const cyv = CAGE.y0 + ((state.py - pr.top) / pr.height) * (CAGE.y1 - CAGE.y0);
        const peur = smooth(340, 1000, state.pv);
        const sens = 1 - 2 * peur;                 // + : elle vient ; − : elle fuit
        const force = proche * (44 + peur * 250);
        for (const b of blobs) {
          const dx = cxv - b.x, dy = cyv - b.y, d = Math.hypot(dx, dy) || 1;
          b.vx += (dx / d) * sens * force * dt;
          b.vy += (dy / d) * sens * force * dt;
        }
        // Et elle s'anime : une presence la reveille.
        agit = Math.max(agit, proche * 0.3 + peur * proche * 0.5);
      }
    }
    const speed = (1 + agit * 8) * state.hold;
    // Le centre de la matiere : chaque noyau y est rappele, sinon ce
    // sont quatre billes qui se promenent au lieu d'une seule masse.
    let mx = 0, my = 0;
    for (const b of blobs) { mx += b.x; my += b.y; }
    mx /= blobs.length; my /= blobs.length;
    for (const b of blobs) {
      // Cohesion anisotrope : serree en hauteur, lache en largeur — la
      // matiere epouse la capsule au lieu de faire une boule.
      b.vx += (mx - b.x) * 0.8 * dt;
      b.vy += (my - b.y) * 3.4 * dt;
      // Et un rappel du groupe vers le centre, sinon il finit epingle
      // contre une paroi.
      b.vx += (VB.w / 2 - mx) * 1.6 * dt;
      b.vy += (VB.h / 2 - my) * 1.6 * dt;
      b.x += b.vx * speed * dt;
      b.y += b.vy * speed * dt;
      // Un peu de desordre, sinon les trajectoires deviennent regulieres.
      b.vx += (Math.random() - 0.5) * 6 * dt * (1 + agit * 4);
      b.vy += (Math.random() - 0.5) * 5 * dt * (1 + agit * 4);
      // La vitesse revient toujours a sa croisiere : sans ce rappel, la
      // matiere garde l'elan de la lutte et s'agite encore une fois
      // revenue au calme.
      const vit = Math.hypot(b.vx, b.vy) || 1;
      const cible = CROISIERE * (1 + agit * 2.6);
      const k = 1 + (cible / vit - 1) * Math.min(1, dt * 1.6);
      b.vx *= k; b.vy *= k;
    }

    // La masse se recolle, puis seulement apres on regarde les parois :
    // un maillon rappele ne doit jamais se retrouver hors de la cage.
    relie();

    for (const b of blobs) {
      for (const [axe, min, max] of [['x', CAGE.x0, CAGE.x1], ['y', CAGE.y0, CAGE.y1]]) {
        const v = axe === 'x' ? 'vx' : 'vy';
        if (b[axe] < min + b.r || b[axe] > max - b.r) {
          const sens = b[axe] < min + b.r ? 1 : -1;
          b[axe] = sens > 0 ? min + b.r : max - b.r;
          b[v] = Math.abs(b[v]) * sens;
          // Le choc passe a la paroi : la pastille est poussee dans le
          // sens du coup, et se deforme un peu.
          const force = Math.min(1, Math.abs(b[v]) * speed / 55);
          const px = axe === 'x' ? -sens * force * (3.4 + agit * 5) : 0;
          const py = axe === 'y' ? -sens * force * (2.4 + agit * 3.4) : 0;
          shove.x += px; shove.y += py;
          shove.bulge = Math.min(1, shove.bulge + force * (0.9 + agit * 1.2));
        }
      }
      b.el.setAttribute('cx', b.x.toFixed(2));
      b.el.setAttribute('cy', b.y.toFixed(2));
    }
    shove.x *= Math.exp(-dt / 0.1);
    shove.y *= Math.exp(-dt / 0.1);
    shove.bulge *= Math.exp(-dt / 0.13);
    pill.style.setProperty('--kx', `${shove.x.toFixed(2)}px`);
    pill.style.setProperty('--ky', `${shove.y.toFixed(2)}px`);
    pill.style.setProperty('--bulge', shove.bulge.toFixed(3));
  }

  /* ── Pause ─────────────────────────────────────────────────────── */
  let holdTarget = 1;
  const PAUSE_KEY = 'kspynel:chains-paused';
  function setPaused(p) {
    state.paused = p;
    if (p) state.boost = 0;
    holdTarget = p ? 0 : 1;
    pauseBtn.toggleAttribute('data-paused', p);
    pauseBtn.setAttribute('aria-label', p
      ? 'Reprendre les animations de la page'
      : 'Mettre en pause les animations de la page');
    try { localStorage.setItem(PAUSE_KEY, p ? '1' : '0'); } catch {}
    wake();
  }

  /* ── Vitesse au defilement ─────────────────────────────────────── */
  const maxBoost = () => base * 34;
  function impulse(dy) {
    if (state.paused || env.reduced || !dy) return;
    const d = clamp(dy, -160, 160);
    state.boost = clamp(state.boost + d * 9, -maxBoost(), maxBoost());
  }
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    impulse(y - lastY);
    lastY = y;
    wake();                 // la scene avance meme en pause
  };
  // Quand la page ne peut plus defiler (en bas de la scene, ou trop
  // courte), la molette et le doigt donnent quand meme l'elan.
  const blocked = (dy) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    return max <= 1 || (y <= 0 && dy < 0) || (y >= max - 1 && dy > 0);
  };
  const onWheel = (e) => {
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (blocked(dy)) { impulse(dy); wake(); }
  };
  let touchY = null;
  const onTouchStart = (e) => { touchY = e.touches[0]?.clientY ?? null; };
  const onTouchMove = (e) => {
    const y = e.touches[0]?.clientY;
    if (touchY == null || y == null) return;
    const dy = (touchY - y) * 1.6;
    touchY = y;
    if (blocked(dy)) { impulse(dy); wake(); }
  };

  /* ── Le curseur ────────────────────────────────────────────────── */
  let lastMove = 0;
  const onPointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const now = performance.now();
    const dt = lastMove ? Math.max(0.008, (now - lastMove) / 1000) : 0.016;
    lastMove = now;
    // La vitesse de la main, lissee : c'est elle qui dit a la matiere
    // s'il faut s'approcher ou fuir.
    const vx = (e.clientX - state.px) / dt, vy = (e.clientY - state.py) / dt;
    state.pv += (Math.hypot(vx, vy) - state.pv) * 0.4;
    state.px = e.clientX; state.py = e.clientY;
    state.pointer = true;
    wake();
  };
  const onPointerLeave = () => { state.pointer = false; wake(); };
  // Au doigt : la carte touchee enfle et se nomme, puis tout repart.
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return;
    const sr = stage.getBoundingClientRect();
    let found = null, dist = Infinity;
    for (const chain of chains) {
      for (const c of chain.pool) {
        if (!c.live) continue;
        const d = Math.hypot(c.x + sr.left - e.clientX, c.y + sr.top - e.clientY);
        if (d < dist && d < chain.cw) { dist = d; found = c; }
      }
    }
    state.tap = found;
    state.tapUntil = found ? performance.now() + 2800 : 0;
    if (!found) setNear(null);
    wake();
  };

  /* ── Boucle ────────────────────────────────────────────────────── */
  let raf = 0, last = 0, running = false, onScreen = true, isReady = false;
  let ctaGone = false, sceneOn = false, escaped = false, lastAgit = -1, flash = null;
  let tremor = 0, shaking = false;

  let shakeNow = 0;

  /** Tout se referme : la matiere n'est jamais sortie. */
  function reenferme() { escaped = false; html.removeAttribute('data-fond'); }

  /**
   * La paroi cede. On ne montre pas l'explosion : on la fait sentir.
   * La scene tremble de plus en plus fort avant, un eclair emporte le
   * detail, et la couleur est partout apres. Le souvenir qu'on en garde
   * est plus fort que ce qu'on aurait pu dessiner.
   */
  function breakOut(sr) {
    escaped = true;
    // Le sol a change : la barre n'a plus la meme encre. C'est le seul
    // moment du site ou la page n'est ni creme ni nuit.
    html.dataset.fond = 'couleur';
    const r = pill.getBoundingClientRect();
    const ex = `${((r.left + r.width / 2 - sr.left) / sr.width * 100).toFixed(1)}%`;
    const ey = `${((r.top + r.height / 2 - sr.top) / sr.height * 100).toFixed(1)}%`;
    escape.style.setProperty('--ex', ex);
    escape.style.setProperty('--ey', ey);
    if (!flash) {
      flash = document.createElement('div');
      flash.className = 'flash';
      stage.appendChild(flash);
    }
    flash.style.setProperty('--ex', ex);
    flash.style.setProperty('--ey', ey);
    // Un seul eclair, bref, jamais repete : une lumiere, pas un
    // clignotement.
    // Il ne cache plus la sortie, il la ponctue : on voit la matiere
    // passer, la lumiere ne fait que marquer l'instant ou ca cede.
    flash.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.12 }, { opacity: 0.34, offset: 0.26 }, { opacity: 0 }],
      { duration: 460, easing: 'ease-out' });
    shakeNow = 1;
  }

  function render(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;

    // Deux lectures de geometrie par image, avant toute ecriture.
    // La scene est collee en haut : c'est la section, derriere elle,
    // qui recule. C'est donc elle qui mesure l'avancee.
    const sr = stage.getBoundingClientRect();
    const range = hero.offsetHeight - stage.offsetHeight;
    const p = range > 4 ? clamp(-hero.getBoundingClientRect().top / range, 0, 1) : 0;
    state.scene = p;

    if (state.tap && now > state.tapUntil) { state.tap = null; setNear(null); }

    // La scene, en quatre temps :
    //   0 -> 44 %   la lutte monte, la phrase s'eloigne
    //   38 -> 52 %  toute la scene se met a trembler, de plus en plus fort
    //   52 %        l'eclair : la paroi a cede, on ne voit pas comment
    //   52 -> 64 %  la couleur est partout
    const agit = env.reduced ? 0 : smooth(0.04, 0.5, p);
    if (!env.reduced && (p > 0 || sceneOn || escaped)) {
      sceneOn = p > 0;
      const fade = 1 - smooth(0.2, 0.46, p);
      // La rupture n'est plus le debut de la sortie : elle en est le
      // quart, l'instant ou la paroi cede. Avant, on voit la matiere se
      // tasser contre elle.
      const rupture = smooth(0.528, 0.538, p);

      // Elle monte, culmine a la fente, et retombe : une secousse qui
      // dure est une panne, pas un evenement.
      tremor = smooth(0.36, 0.532, p) * (1 - smooth(0.532, 0.60, p));

      content.style.setProperty('--out', (1 - fade).toFixed(3));
      content.style.transform = `translate3d(0,${(-p * 6).toFixed(2)}vh,0) scale(${(1 - p * 0.04).toFixed(3)})`;
      cta.style.visibility = fade < 0.02 ? 'hidden' : '';
      // L'ensemble s'incline legerement : deux arcs droits font une
      // grille, deux arcs penches font une scene.
      const q2 = smooth(0.3, 0.78, p);
      layer.style.transform = `scale(${(1 + q2 * 0.3).toFixed(3)}) rotate(${(-q2 * 2).toFixed(2)}deg)`;
      // La conclusion parait, puis la couleur se repose : sans cela, le
      // passage a la section suivante est une coupure franche du orange
      // au papier. C'est le hero qui rend le sol, pas la section d'apres.
      const repos = 1 - smooth(0.9, 1, p);
      outro.style.setProperty('--fin', (smooth(0.66, 0.82, p) * repos).toFixed(3));
      if (escaped && repos > 0.5) html.dataset.fond = 'couleur';
      else if (repos <= 0.5) html.removeAttribute('data-fond');
      // L'action du hero n'est plus lisible : celle de la barre reprend.
      const gone = fade < 0.5;
      if (gone !== ctaGone) { ctaGone = gone; html.toggleAttribute('data-cta-gone', gone); }

      if (rupture > 0.001 && !escaped) breakOut(sr);
      else if (rupture <= 0.001 && escaped) reenferme();

      // Tant que la cage a une largeur, on note ou elle est et ce
      // qu'elle mesure : c'est de la que la matiere sortira, et une
      // fois effacee on ne pourra plus le mesurer. Sans condition sur
      // l'avancee : qui arrive au milieu de la scene — un lien, un
      // rafraichissement qui garde la position — n'aurait jamais rien
      // vu sortir.
      const pr2 = pill.getBoundingClientRect();
      if (pr2.width > 4 && Math.abs(pr2.width - evLargeur) > 0.5) {
        evLargeur = pr2.width;
        evAncre = {
          x: (pr2.left + pr2.width / 2 - sr.left) / sr.width * 100,
          y: (pr2.top + pr2.height / 2 - sr.top) / sr.height * 100,
          taille: pr2.width / EV_DEPART * 1000,
        };
      }

      // ── La sortie, image par image ───────────────────────────────
      // Soixante-douze dessins, pas un fondu. Le defilement choisit
      // l'image : on peut donc la remonter aussi bien que la descendre.
      const evT = clamp((p - 0.495) / 0.155, 0, 1);
      if (p > 0.02) chargeEvasion();
      const montre = p > 0.487 && p < 0.74 && !!evAncre && !!EVASION;
      if (montre !== evMontre) {
        evMontre = montre;
        evasion.toggleAttribute('data-en-cours', montre);
        // On rend l'opacite a la feuille de styles : sans ca, la
        // derniere valeur posee en ligne gagne et le calque reste a
        // l'ecran pour toujours.
        if (!montre) { evasion.style.opacity = ''; evImage = -1; }
      }
      if (montre) {
        evasion.style.setProperty('--ex', `${evAncre.x.toFixed(2)}%`);
        evasion.style.setProperty('--ey', `${evAncre.y.toFixed(2)}%`);
        evasion.style.setProperty('--taille', `${evAncre.taille.toFixed(0)}px`);
        const i = Math.min(EVASION.length - 1, Math.round(evT * (EVASION.length - 1)));
        if (i !== evImage) {
          evImage = i;
          evasionTrace.setAttribute('d', EVASION[i]);
          evasionCoeur.setAttribute('d', COEUR[i] || '');
        }
        // Elle s'efface dans la couleur qu'elle vient d'etendre : les
        // deux ont le meme degrade, on ne voit pas le relais.
        evasion.style.opacity = (1 - smooth(0.668, 0.716, p)).toFixed(3);
      }

      // La cage part au moment ou la matiere commence a forcer : on ne
      // doit pas voir deux formes au meme endroit.
      const reste = 1 - smooth(0.482, 0.502, p);
      pill.style.opacity = reste.toFixed(3);
      // Invisible ne suffit pas : tant qu'elle est la, son filtre est
      // calcule a chaque image. On la retire vraiment.
      pill.style.visibility = reste < 0.01 ? 'hidden' : '';
      // La couleur ne rampe pas sur l'ecran : elle est deja partout, et
      // elle parait dans l'eclair. On ne doit pas voir de front avancer.
      // Le fond plein ne prend le relais qu'une fois la sequence
      // arrivee au plein : avant, c'est elle qui fait la couleur.
      escape.style.setProperty('--esc',
        ((EVASION ? smooth(0.632, 0.688, p) : smooth(0.524, 0.529, p)) * repos).toFixed(3));
      escape.style.setProperty('--er', escaped ? '170%' : '0%');
    }

    // Le tremblement : il monte avec la lutte, et la rupture lui donne
    // un dernier coup. C'est lui qui raconte l'explosion, pas le dessin.
    if (!env.reduced) {
      shakeNow *= Math.exp(-dt / 0.19);
      const amp = tremor * 15 + shakeNow * 16;
      if (amp > 0.05) {
        stage.style.setProperty('--shake-x', `${((Math.random() - 0.5) * amp).toFixed(2)}px`);
        stage.style.setProperty('--shake-y', `${((Math.random() - 0.5) * amp * 0.72).toFixed(2)}px`);
        shaking = true;
      } else if (shaking) {
        shaking = false;
        stage.style.setProperty('--shake-x', '0px');
        stage.style.setProperty('--shake-y', '0px');
      }
    }

    if (!env.reduced) {
      if (Math.abs(agit - lastAgit) > 0.004) {
        pill.style.setProperty('--agit', agit.toFixed(3));
        lastAgit = agit;
      }
      stir(dt, agit);
    }

    state.hold += (holdTarget - state.hold) * ease(dt, 0.16);
    state.boost *= Math.exp(-dt / 0.45);
    // Plus la scene avance, plus le flux est rapide.
    const drive = 1 + p * 1.5;
    const v = env.reduced ? 0 : (base * drive + state.boost) * state.hold;
    state.phase += v * dt;
    const over = Math.abs(state.boost) + base * (drive - 1);
    const intensity = clamp(over / (base * 16), 0, 1) * state.hold;
    state.stretch += (intensity - state.stretch) * ease(dt, 0.09);

    // Le curseur, ramene dans le repere de la scene a chaque image :
    // la scene glisse sous lui pendant le defilement.
    const sx = state.px - sr.left, sy = state.py - sr.top;
    const wasPx = state.px, wasPy = state.py;
    state.px = sx; state.py = sy;
    // La scene deforme les courbes : des deux coins vers deux bandes
    // qui traversent l'ecran. Le trace n'est refait que s'il change.
    // Les bandes sont formees bien avant la fin : sinon les cartes
    // restent en transit et le milieu reste vide trop longtemps.
    const q = env.reduced ? 0 : smooth(0.48, 0.78, p);
    // Le travail s'ecarte pour laisser passer la conclusion : les deux
    // arcs s'ouvrent juste avant qu'elle ne paraisse.
    const ouvre = env.reduced ? 0 : smooth(0.6, 0.78, p);
    for (const chain of chains) {
      if (!chain.near) continue;
      if (Math.abs(q - chain.q) < 0.0015 && Math.abs(ouvre - chain.fin) < 0.0015) continue;
      chain.q = q; chain.fin = ouvre;
      const arrivee = ouvre > 0 ? lerpCtrl(chain.far, chain.ouvert, ouvre) : chain.far;
      chain.path = q <= 0 ? chain.pathNear : buildPath(lerpCtrl(chain.near, arrivee, q));
    }

    best = null;
    for (const chain of chains) place(chain, state.phase + chain.offset, state.stretch, dt);
    state.px = wasPx; state.py = wasPy;

    // La carte touchee prime sur celle que le curseur designe.
    setNear(state.tap || best);
  }

  function loop(now) {
    render(now);
    // La boucle s'endort d'elle-meme quand plus rien ne bouge.
    const still = !state.pointer && !state.tap && state.hold < 0.002
      && Math.abs(state.boost) < 1 && state.stretch < 0.002;
    raf = still ? 0 : requestAnimationFrame(loop);
    running = raf !== 0;
  }
  function wake() {
    if (!isReady || running || env.reduced || !onScreen || document.hidden) return;
    last = 0;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function sleep() {
    cancelAnimationFrame(raf);
    raf = 0;
    running = false;
  }

  /* ── Branchements ──────────────────────────────────────────────── */
  pauseBtn.addEventListener('click', () => setPaused(!state.paused));

  // La pastille ouverte : les mots s'ecartent, l'image suit le curseur.
  const openPill = () => {
    state.pillOpen = true;
    content.classList.add('is-open');
  };
  const closePill = () => {
    state.pillOpen = false;
    content.classList.remove('is-open');
    pillBox.style.removeProperty('--dx');
    pillBox.style.removeProperty('--dy');
  };
  pill.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') openPill(); });
  // Au doigt, le pointeur est detruit a la fin du geste et declenche
  // un pointerleave : il ne doit pas refermer ce que l'appui vient d'ouvrir.
  pill.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') closePill(); });
  pill.addEventListener('pointermove', (e) => {
    if (!state.pillOpen || env.reduced) return;
    const r = pill.getBoundingClientRect();
    const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
    const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
    pillBox.style.setProperty('--dx', `${(-dx * 5).toFixed(1)}px`);
    pillBox.style.setProperty('--dy', `${(-dy * 4).toFixed(1)}px`);
  });
  // Au doigt, la pastille s'ouvre le temps d'un regard.
  let pillTimer = 0;
  pill.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    e.stopPropagation();
    openPill();
    clearTimeout(pillTimer);
    pillTimer = setTimeout(closePill, 2600);
  });

  /* ── Le bouton ─────────────────────────────────────────────────── */
  // Le remplissage part de la ou le curseur est entre, et le bouton se
  // penche vers la main. Le clavier a le meme etat, sans l'aimant.
  const ctaAim = (e) => {
    const r = cta.getBoundingClientRect();
    cta.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    cta.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    if (env.reduced || e.pointerType === 'touch') return;
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    cta.style.setProperty('--tx', `${(clamp(dx, -1, 1) * 5).toFixed(1)}px`);
    cta.style.setProperty('--ty', `${(clamp(dy, -1, 1) * 3).toFixed(1)}px`);
  };
  const ctaRest = () => { cta.style.setProperty('--tx', '0px'); cta.style.setProperty('--ty', '0px'); };
  cta.addEventListener('pointerenter', ctaAim);
  cta.addEventListener('pointermove', ctaAim);
  cta.addEventListener('pointerleave', ctaRest);
  // Un courrier qui s'ouvre dans une autre application ne se voit pas
  // toujours : le bouton le dit lui-meme, puis revient.
  let sentTimer = 0;
  cta.addEventListener('click', () => {
    cta.setAttribute('data-sent', '');
    clearTimeout(sentTimer);
    sentTimer = setTimeout(() => { cta.removeAttribute('data-sent'); ctaRest(); }, 2600);
  });

  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('pointerdown', onPointerDown);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });

  // Hors de l'ecran ou onglet cache : rien ne tourne pour rien.
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? wake() : sleep(); });
  io.observe(hero);
  const onVisibility = () => {
    if (document.hidden) { sleep(); return; }
    // De retour sur l'onglet : on refait la mise en page. Un
    // redimensionnement passager pendant l'absence peut avoir laisse une
    // chaine sans trace.
    onResize();
    wake();
  };
  document.addEventListener('visibilitychange', onVisibility);

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); render(performance.now()); wake(); }, 120);
  };
  window.addEventListener('resize', onResize);

  const offEnv = onEnvChange(() => {
    if (env.reduced) { sleep(); state.boost = 0; state.stretch = 0; render(performance.now()); }
    else wake();
  });

  /* ── Entree ────────────────────────────────────────────────────── */
  function splitWords(h1) {
    let i = 0;
    const walk = (parent) => {
      [...parent.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'word';
            w.textContent = part;
            w.style.setProperty('--i', i++);
            frag.appendChild(w);
          });
          node.replaceWith(frag);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // La pastille n'est pas un mot : elle a sa propre entree, et
          // c'est autour d'elle que les autres s'ecartent.
          if (node === pill) { node.style.setProperty('--i', i++); return; }
          // Le groupe insecable garde ses enfants : « forme » doit
          // pouvoir s'ecarter sans emmener la pastille avec lui.
          if (node.classList.contains('nowrap')) { walk(node); return; }
          node.classList.add('word');
          node.style.setProperty('--i', i++);
        }
      });
    };
    walk(h1);
    words = [...h1.querySelectorAll('.word')];
  }

  splitWords(title);

  let savedPause = false;
  try { savedPause = localStorage.getItem(PAUSE_KEY) === '1'; } catch {}

  // « hold » : la cinematique d'ouverture est en cours, la phrase attend
  // son signal. « pending » : pas de cinematique, elle entre tout de
  // suite — elle n'attend pas les polices, seules les chaines le font.
  const attend = html.dataset.intro === 'hold';
  const intro = attend || html.dataset.intro === 'pending';
  function joueEntree() {
    html.dataset.intro = 'play';
    setTimeout(() => { html.dataset.intro = 'done'; }, 2000);
    if (!savedPause && !env.reduced) { state.boost = base * 26; wake(); }
  }
  if (attend) window.addEventListener('kspynel:intro', joueEntree, { once: true });
  else if (intro) joueEntree();

  const start = () => {
    isReady = true;
    layout();
    layer.classList.add('is-ready');
    setPaused(savedPause);
    state.hold = holdTarget;
    if (env.reduced) {
      // Immobile : les cartes sont posees une fois, a mi-parcours.
      state.phase = chains[0].gap * 0.35;
      render(performance.now());
      return;
    }
    // Les cartes arrivent lancees puis se calment : l'entree de la
    // chaine utilise le meme ressort que le defilement.
    if (intro && !attend && !savedPause) state.boost = base * 26;
    render(performance.now());
    wake();
  };

  // Le trace depend de la taille reelle du texte : on charge d'abord les
  // polices, sinon la mesure se ferait sur la police de secours.
  const fonts = document.fonts
    ? Promise.all([
        document.fonts.load('400 1em "Instrument Serif"'),
        document.fonts.load('italic 400 1em "Instrument Serif"'),
        document.fonts.load('300 1em "Switzer"'),
      ])
    : Promise.resolve();
  let started = false;
  const go = () => { if (!started) { started = true; requestAnimationFrame(start); } };
  fonts.then(go, go);
  setTimeout(go, 900);   // les polices tardent : on n'attend pas plus
  // Si une police arrive apres coup, le texte change de taille : on
  // refait le trace.
  const onFontsDone = () => { if (started) onResize(); };
  document.fonts?.addEventListener?.('loadingdone', onFontsDone);

  return () => {
    sleep();
    io.disconnect();
    offEnv();
    clearTimeout(resizeTimer);
    clearTimeout(pillTimer);
    clearTimeout(sentTimer);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerleave', onPointerLeave);
    stage.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    document.fonts?.removeEventListener?.('loadingdone', onFontsDone);
    html.removeAttribute('data-cta-gone');
    html.removeAttribute('data-fond');
    layer.replaceChildren();
  };
});
