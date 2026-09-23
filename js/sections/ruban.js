/**
 * 03 — Le ruban.
 *
 * Deux temps, tous deux lies au defilement, et joues exactement a
 * l'envers quand on remonte :
 *
 *   la traversee   la matiere remplit la pastille du titre, grossit
 *                  jusqu'a couvrir l'ecran, et on passe au travers ;
 *                  le hero attend en place le temps d'etre avale
 *   le ruban       le travail est fixe sur un ruban courbe. Vu de
 *                  dessus :
 *
 *                     loin, de face                 proche, incline
 *                     ─────────────────╮
 *                                       ╲
 *                                        ╲
 *                                         ▓   ← la camera est ici
 *
 *                  Le defilement fait glisser les cartes le long du
 *                  ruban, vers la gauche. Chacune y prend sa place en
 *                  vraie 3D — position, profondeur, rotation — et la
 *                  perspective fait le reste : le haut et le bas des
 *                  cartes dessinent la courbe d'eux-memes.
 *
 * Le defilement reste natif. On le suit avec un leger retard, le
 * temps de quelques images : c'est ce retard qui donne du poids.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';
import { creeEau } from '../lib/eau.js';
import { creeMatiere } from '../lib/matiere.js';

const RETARD = 0.075;      // s, constante de temps du suivi
const PLONGEE = 0.9;       // hauteurs d'ecran pour traverser la capsule
const COURSE = 3;          // hauteurs d'ecran de ruban, une fois dedans
const ZOOM = 4.2;          // de combien la camera s'approche du hero pendant la traversee

const lerp = (a, b, t) => a + (b - a) * t;
const lerpLog = (a, b, t) => a * Math.pow(b / a, t);   // un zoom a vitesse constante

/**
 * Le ruban, pour un ecran donne. Tout est en pixels du plan de l'ecran
 * (z = 0), le centre de l'ecran a l'origine, z vers la camera.
 *
 *   hc   hauteur des cartes
 *   P    distance de la camera
 *   xb   la ou le ruban quitte le plat pour tourner vers la camera
 *   L    longueur du virage, mesuree le long du ruban
 *   tm   cap atteint a la sortie du virage
 */
function geometrie(W, H) {
  // Les valeurs du paysage sont ajustees sur la reference : a hauteur
  // egale au depart, une carte fait 1,05 fois sa taille a mi-ecran,
  // 1,5 fois aux trois quarts, pres de 2 fois au bord droit.
  const portrait = W < H * 0.9;
  const g = portrait
    ? { hc: Math.min(H * 0.25, W * 0.5), P: W * 1.1, fb: 0.08, L: W * 0.95, tm: 0.95 }
    : { hc: Math.min(H * 0.33, W * 0.26), P: W * 0.96, fb: 0.2, L: W * 0.68, tm: 1.01 };
  g.W = W; g.H = H; g.portrait = portrait;
  g.xb = (g.fb - 0.5) * W;
  g.gap = g.hc * 0.075;

  // Le virage : le cap monte en douceur, puis se stabilise. On
  // l'integre une fois, pixel par pixel.
  const n = Math.ceil(g.L);
  g.tx = new Float32Array(n + 1);
  g.tz = new Float32Array(n + 1);
  g.tt = new Float32Array(n + 1);
  let x = g.xb, z = 0;
  for (let i = 0; i <= n; i++) {
    const t = g.tm * smooth(0, 1, i / n);
    g.tx[i] = x; g.tz[i] = z; g.tt[i] = t;
    x += Math.cos(t); z += Math.sin(t);
  }
  g.n = n;
  return g;
}

/** Le point du ruban a l'abscisse u : position, profondeur, cap. */
function sur(g, u, out) {
  if (u <= 0) { out.x = g.xb + u; out.z = 0; out.t = 0; out.k = 0; return out; }
  if (u >= g.n) {
    const d = u - g.n;
    out.x = g.tx[g.n] + d * Math.cos(g.tm);
    out.z = g.tz[g.n] + d * Math.sin(g.tm);
    out.t = g.tm; out.k = 1;
    return out;
  }
  const i = Math.floor(u), f = u - i;
  out.x = lerp(g.tx[i], g.tx[i + 1], f);
  out.z = lerp(g.tz[i], g.tz[i + 1], f);
  out.t = lerp(g.tt[i], g.tt[i + 1], f);
  out.k = u / g.n;
  return out;
}

/** Abscisse ou le ruban sort de l'ecran par la droite. */
function sortie(g) {
  const p = { x: 0, z: 0, t: 0, k: 0 };
  const pa = { x: 0, z: 0, t: 0, k: 0 }, pb = { x: 0, z: 0, t: 0, k: 0 };   // les deux bords d'une carte
  for (let u = -g.W; u < g.n + 4 * g.W; u += 2) {
    sur(g, u, p);
    const sx = g.W / 2 + p.x * g.P / (g.P - p.z);
    if (sx >= g.W || p.z > g.P * 0.9) return u;
  }
  return g.n;
}

/** Le plus fort grossissement que le ruban atteint a l'ecran. */
function echelleMax(g) {
  const p = { x: 0, z: 0, t: 0, k: 0 };
  const pa = { x: 0, z: 0, t: 0, k: 0 }, pb = { x: 0, z: 0, t: 0, k: 0 };   // les deux bords d'une carte
  let k = 1;
  for (let u = 0; u < g.n + 4 * g.W; u += 2) {
    sur(g, u, p);
    const e = g.P / (g.P - p.z);
    if (g.W / 2 + p.x * e > g.W || p.z > g.P * 0.9) break;
    k = Math.max(k, e);
  }
  return k;
}

/** Les quatre coins de l'ecran sont-ils dans la capsule ? */
function couvre(c, W, H) {
  const r = c.h / 2;
  const x0 = c.x - c.w / 2 + r, x1 = c.x + c.w / 2 - r;   // le segment droit
  for (const [px, py] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    const qx = clamp(px, x0, x1);
    if (Math.hypot(px - qx, py - c.y) > r) return false;
  }
  return true;
}

export default defineSection('ruban', '[data-ruban]', (root) => {
  const html = document.documentElement;
  const vue = root.querySelector('[data-ruban-vue]');
  const monde = root.querySelector('[data-ruban-monde]');
  const fond = root.querySelector('.ruban__fond');
  const piste = root.querySelector('[data-ruban-piste]');
  const voile = root.querySelector('[data-ruban-voile]');
  const paroi = root.querySelector('[data-ruban-paroi]');
  const textes = [...root.querySelectorAll('[data-ruban-texte]')];
  const hero = document.querySelector('[data-hero]');
  const pill = document.querySelector('[data-pill]');
  const scene = hero?.querySelector('[data-stage]');
  const noyaux = pill ? [...pill.querySelectorAll('[data-goo] circle')] : [];
  const compte = root.querySelector('[data-ruban-compte]');
  const projet = root.querySelector('[data-ruban-projet]');
  const detail = root.querySelector('[data-ruban-detail]');
  const marque = root.querySelector('[data-ruban-marque]');
  const goo = root.querySelector('[data-ruban-goo]');
  const toileEau = root.querySelector('[data-ruban-eau]');
  const toileLumiere = root.querySelector('[data-ruban-lumiere]');
  const cartes = [...piste.querySelectorAll('[data-carte]')].map((el) => ({
    el,
    ar: parseFloat(el.style.getPropertyValue('--ar')) || 1,
    teintes: (el.dataset.teintes || '').split(',').filter(Boolean),
    titre: el.querySelector('b')?.textContent || '',
    detail: el.querySelector('figcaption span')?.textContent || '',
    c: 0, w: 0, h: 0, vu: false, sx: 0, sy: 0, sur: 0, vise: 0,
  }));
  const eau = toileEau && toileLumiere ? creeEau(toileEau, toileLumiere) : null;

  let actif = false;
  let g = null;
  let depart = 0, voyage = 0, plage = 1, plongee = 1, origine = 0;
  let ys = 0, raf = 0, avant = 0, sAvant = null, vitesse = 0, focus = null;
  let survol = null, ouvert = false;
  const minuteurs = new Set();
  const plusTard = (fn, ms) => { const t = setTimeout(() => { minuteurs.delete(t); fn(); }, ms); minuteurs.add(t); return t; };
  const glisse = { x: 0, y: 0 };
  let pill0 = null, zoome = false;   // la pastille, hors zoom ; le hero est-il zoome
  const p = { x: 0, z: 0, t: 0, k: 0 };
  const pa = { x: 0, z: 0, t: 0, k: 0 }, pb = { x: 0, z: 0, t: 0, k: 0 };   // les deux bords d'une carte

  /* ── Mise en page ─────────────────────────────────────────────── */
  // La pastille, mesuree sans le zoom et relativement a la scene du
  // hero : pendant la traversee, la scene est collee en haut de l'ecran,
  // c'est donc la que la pastille se trouve, ou qu'on soit dans la page.
  function situePastille() {
    const tr = scene.style.transform;
    if (tr) scene.style.transform = '';
    const r = pill.getBoundingClientRect(), sr = scene.getBoundingClientRect();
    pill0 = { left: r.left - sr.left, top: r.top - sr.top, width: r.width, height: r.height };
    if (tr) scene.style.transform = tr;
  }

  function mesure() {
    const W = vue.clientWidth || innerWidth;
    const H = innerHeight;
    g = geometrie(W, H);
    // En portrait, le texte du bas occupe toute la largeur : le ruban doit
    // tenir, legendes comprises et au plus fort de son grossissement, dans
    // la bande libre entre l'en-tete et ce texte. On la mesure, comme le
    // hero mesure ses lignes. En paysage, le cote droit est libre : les
    // grandes cartes y passent sans rien couvrir.
    g.cy = H / 2;
    if (g.portrait) {
      const [tete, pied] = textes;
      const haut = tete.offsetTop + tete.offsetHeight + 14;
      const bas = pied.offsetTop - 14;
      const k = echelleMax(g);
      const legende = (hc) => 3.6 * Math.max(11, hc * 0.04);   // deux lignes et leur marge
      let hc = g.hc;
      for (let i = 0; i < 4; i++) hc = Math.min(g.hc, (bas - haut) / k - legende(hc));
      g.hc = Math.max(64, hc);
      g.gap = g.hc * 0.075;
      g.cy = haut + (g.hc * k) / 2 + Math.max(0, (bas - haut) - (g.hc + legende(g.hc)) * k) / 2;
    }
    piste.style.setProperty('--hc', `${g.hc.toFixed(1)}px`);
    piste.style.setProperty('--ruban-p', `${g.P.toFixed(0)}px`);
    piste.style.setProperty('--ruban-cy', `${g.cy.toFixed(1)}px`);

    // Les cartes se suivent, bord a bord, avec un meme ecart.
    let u = 0;
    for (const c of cartes) {
      // Toutes les cartes ont la meme hauteur : c'est la largeur qui
      // suit le format du travail. Rien n'est rogne.
      c.h = g.hc;
      c.w = c.h * c.ar;
      c.c = u + c.w / 2;
      u += c.w + g.gap;
    }
    // Au depart, la premiere carte touche le bord gauche ; a la fin, la
    // derniere vient d'entrer tout a fait par la droite.
    const gauche = -g.fb * g.W + g.W * 0.035;
    const droite = sortie(g);
    const dern = cartes[cartes.length - 1];
    depart = cartes[0].c - cartes[0].w / 2 - gauche;
    voyage = Math.max(0, dern.c + dern.w / 2 - depart - droite + g.gap);

    situePastille();

    if (eau) { eau.mesure(W, H); habille(); }

    plongee = H * PLONGEE;
    html.style.setProperty('--plongee', `${plongee.toFixed(0)}px`);
    root.style.setProperty('--ruban-course', `${(H * COURSE).toFixed(0)}px`);
    // Tout le defilement, du haut du hero a la fin de la section, fait
    // avancer le ruban : il bouge deja pendant qu'on y entre.
    origine = hero.getBoundingClientRect().top + scrollY;
    const fin = root.getBoundingClientRect().top + scrollY + root.offsetHeight - H;
    plage = Math.max(1, fin - origine);
  }

  /** Le sol de l'eau suit le theme ; ses couleurs suivent le travail. */
  function habille() {
    if (!eau) return;
    const sol = getComputedStyle(root).getPropertyValue('--ruban-sol').trim() || '#E3E2DF';
    const cols = (focus?.teintes?.length ? focus.teintes : ['#C9C9C6', '#BFC4C8', '#D2CFC9']);
    const nuit = getComputedStyle(root).getPropertyValue('--ruban-nuit').trim() === '1';
    eau.monde(sol, cols, nuit ? 0.72 : 0.45);
  }

  /**
   * Le nom roule : les lettres en place sortent par le haut, les
   * nouvelles arrivent par le bas, chacune un souffle apres sa voisine.
   */
  function roule(el, texte) {
    if (el.dataset.mot === texte) return;
    el.dataset.mot = texte;
    // Une couche qui sort est retiree tout de suite si une autre arrive :
    // sinon, en defilant vite, elles s'empilent.
    for (const vieille of el.querySelectorAll('.roule[data-dehors]')) vieille.remove();
    const vieux = el.firstElementChild;
    const neuf = document.createElement('span');
    neuf.className = 'roule';
    [...texte].forEach((ch, i) => {
      const l = document.createElement('span');
      l.className = 'roule__l';
      l.style.setProperty('--i', i);
      l.textContent = ch === ' ' ? '\u00a0' : ch;
      neuf.append(l);
    });
    el.append(neuf);
    requestAnimationFrame(() => { neuf.dataset.dedans = ''; });
    if (vieux) {
      vieux.dataset.dehors = '';
      plusTard(() => vieux.remove(), 700);
    }
  }

  /** Le travail dont on parle : celui que la main vise, sinon celui qui
      passe au point de mire — un peu a gauche du centre, la ou le ruban
      est encore de face. */
  function regarde(c) {
    if (c === focus || !c) return;
    focus = c;
    habille();
    if (projet) roule(projet, c.titre);
    if (detail) detail.textContent = c.detail;
    if (compte) compte.innerHTML = `<b>${String(cartes.indexOf(c) + 1).padStart(2, '0')}</b>\u2009/\u2009${cartes.length}`;
  }

  /* ── Une image ────────────────────────────────────────────────── */
  function dessine(y, dt) {
    const W = g.W, H = g.H;

    // La vue : fixee pendant la traversee, collee ensuite. Les deux
    // positions coincident a l'instant de la bascule.
    const arrivee = root.getBoundingClientRect().top;
    vue.toggleAttribute('data-fixe', arrivee > 0);

    const d = clamp(y / plongee, 0, 1);
    vue.toggleAttribute('data-ferme', d <= 0);
    if (d <= 0) {
      html.dataset.plongee = 'dehors';
      if (zoome) { scene.style.removeProperty('transform'); scene.style.removeProperty('opacity'); zoome = false; }
      situePastille();   // elle a pu changer : l'ouverture la dessine, la main l'ouvre
      return;
    }

    /* La traversee ------------------------------------------------
     * Trois temps :
     *   a   la matiere remplit sa cage ;
     *   z   la camera plonge vers la pastille : le hero grandit autour
     *       d'elle, rien n'est mange, les mots s'ecartent en passant ;
     *   c   la capsule prend de l'avance et couvre l'ecran, pendant que
     *       le hero s'efface derriere.                                  */
    // Chaque plongee part de la pastille telle qu'elle est a cet instant :
    // les polices, l'ouverture et la main ont pu la deplacer depuis.
    if (!zoome) situePastille();
    const a = smooth(0, 0.12, d);
    const b = clamp((d - 0.12) / 0.88, 0, 1);
    const z = lerpLog(1, ZOOM, smooth(0, 0.72, b));
    const c = smooth(0.3, 1, b);
    const pr = pill0;
    const pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2;
    const Hf = H * 1.3, Wf = W + H * 1.3;
    const pw = pr.width * z, ph = pr.height * z;
    const cap = {
      x: lerp(pcx, W / 2, c),
      y: lerp(pcy, H / 2, c),
      w: lerpLog(pw, Math.max(pw, Wf), c),
      h: lerpLog(ph, Math.max(ph, Hf), c),
    };
    const dedans = c >= 1 || couvre(cap, W, H);
    html.dataset.plongee = dedans ? 'dedans' : 'bord';

    // Le remplissage part du coeur de la matiere, la ou elle est a cet
    // instant, et gagne la cage avec un bord flou : elle se repand, ce
    // n'est pas une forme qui s'ouvre par-dessus.
    const remplit = b <= 0;
    vue.toggleAttribute('data-remplit', remplit);
    if (remplit) {
      cap.w = pr.width; cap.h = pr.height;
      let mx = 0, my = 0;
      for (const n of noyaux) { const r = n.getBoundingClientRect(); mx += r.left + r.width / 2; my += r.top + r.height / 2; }
      mx = noyaux.length ? mx / noyaux.length - (pcx - pr.width / 2) : pr.width / 2;
      my = noyaux.length ? my / noyaux.length - (pcy - pr.height / 2) : pr.height / 2;
      const r1 = a * 170, r0 = Math.max(0, r1 - 50);
      const m = `radial-gradient(ellipse farthest-side at ${(100 * clamp(mx / pr.width, 0, 1)).toFixed(1)}% ${(100 * clamp(my / pr.height, 0, 1)).toFixed(1)}%, #000 ${r0.toFixed(1)}%, transparent ${r1.toFixed(1)}%)`;
      voile.style.maskImage = m;
      voile.style.webkitMaskImage = m;
    } else if (voile.style.maskImage) {
      voile.style.maskImage = '';
      voile.style.webkitMaskImage = '';
    }

    // Le hero, vu de plus pres. L'origine est le centre de la pastille :
    // c'est vers elle qu'on avance.
    if (!zoome) { scene.style.transformOrigin = `${pcx.toFixed(1)}px ${pcy.toFixed(1)}px`; zoome = true; }
    scene.style.transform = `scale(${z.toFixed(4)})`;
    scene.style.opacity = (1 - smooth(0.34, 0.8, b)).toFixed(3);

    if (dedans) {
      vue.style.clipPath = 'none';
    } else {
      const t = cap.y - cap.h / 2, l = cap.x - cap.w / 2;
      vue.style.clipPath = `inset(${t.toFixed(1)}px ${(W - l - cap.w).toFixed(1)}px ${(H - t - cap.h).toFixed(1)}px ${l.toFixed(1)}px round ${(cap.h / 2).toFixed(1)}px)`;
    }
    for (const el of [voile, paroi]) {
      el.style.width = `${cap.w.toFixed(1)}px`;
      el.style.height = `${cap.h.toFixed(1)}px`;
      el.style.transform = `translate(${(cap.x - cap.w / 2).toFixed(1)}px, ${(cap.y - cap.h / 2).toFixed(1)}px)`;
    }
    // La matiere s'eclaircit une fois la camera tout contre elle : on
    // voit a travers, puis on est dedans.
    voile.style.opacity = (1 - smooth(0.16, 0.5, b)).toFixed(3);
    paroi.style.opacity = (smooth(0, 0.12, b) * (1 - smooth(0.7, 0.95, b))).toFixed(3);
    // Le monde est plus loin que la paroi : il grandit moins vite.
    monde.style.transform = c < 1 ? `scale(${lerp(0.72, 1, smooth(0, 1, b)).toFixed(4)})` : '';
    const lu = smooth(0.62, 0.95, b);
    for (const el of textes) el.style.opacity = lu < 1 ? lu.toFixed(3) : '';

    /* Le ruban ----------------------------------------------------- */
    const s = depart + voyage * clamp(y / plage, 0, 1);
    fond.style.transform = `translate3d(${(-0.14 * W * (voyage ? (s - depart) / voyage : 0)).toFixed(1)}px, 0, 0)`;

    // Le defilement pousse l'eau : quand le ruban file, un courant le suit.
    // Un saut de defilement (une ancre, un clavier) n'est pas un courant.
    const ds = sAvant === null ? 0 : s - sAvant;
    const brut = !dt || Math.abs(ds) > g.W ? 0 : ds / dt;
    vitesse += (brut - vitesse) * ease(dt || 0.016, 0.12);
    sAvant = s;
    if (eau) {
      eau.pousseCourant(clamp(vitesse * 0.55, -1600, 1600));
      eau.pas(dt || 0.016);
    }

    const P = g.P, lift = g.hc * 0.05;
    const mire = W * 0.42;
    let vise = null, ecart = Infinity;
    for (const c of cartes) {
      // La carte est un panneau plat dont les DEUX bords touchent la
      // courbe — pas un panneau centre dessus. Centre sur l'arc, une
      // carte large enfonce ses bords derriere lui (36 px pour la plus
      // large) et ouvre un trou entre elle et sa voisine : c'est ce qui
      // rendait les ecarts inegaux.
      sur(g, c.c - s - c.w / 2, pa);
      sur(g, c.c - s + c.w / 2, pb);
      const cx = (pa.x + pb.x) / 2, cz = (pa.z + pb.z) / 2;
      const t = Math.atan2(pb.z - pa.z, pb.x - pa.x);
      // Les deux bords, projetes : la carte est-elle a l'ecran ?
      const xl = W / 2 + pa.x * P / (P - pa.z);
      const xr = pb.z < P * 0.94 ? W / 2 + pb.x * P / (P - pb.z) : Infinity;
      const vu = pb.z < P * 0.94 && xl < W + 40 && xr > -40;
      if (vu !== c.vu) { c.el.style.visibility = vu ? 'visible' : 'hidden'; c.vu = vu; }
      c.sur += (c.vise - c.sur) * ease(dt || 0.016, 0.16);
      if (!vu) continue;
      // La ou la carte se trouve a l'ecran : l'eau y a une pente, et la
      // carte s'y laisse porter.
      const e = P / (P - cz);
      c.sx = W / 2 + cx * e;
      c.sy = g.cy;
      let dx = 0, dy = 0;
      if (eau) {
        eau.pente(c.sx, c.sy, glisse);
        dx = clamp(glisse.x, -40, 40) * 0.5;
        dy = clamp(glisse.y, -40, 40) * 0.5;
      }
      if (c.sx > 0 && c.sx < W) {
        const d = Math.abs(c.sx - mire);
        if (d < ecart) { ecart = d; vise = c; }
      }
      // La carte visee avance vers la camera, les autres reculent d'un cran.
      const avance = c.sur * P * 0.055 - (survol && c !== survol ? P * 0.012 : 0);
      const yy = -lift * smooth(0, 1, pa.k) - c.sur * c.h * 0.03;
      c.el.style.transform =
        `translate3d(${(cx - c.w / 2 + dx).toFixed(2)}px, ${(yy - c.h / 2 + dy).toFixed(2)}px, ${(cz + avance).toFixed(2)}px) rotateY(${(-t + dx * 0.0016).toFixed(4)}rad)`;
    }
    regarde(survol || vise);
    remueMatiere(dt);
  }

  /* ── Le menu, porte par la matiere ────────────────────────────
   * La barre s'efface des qu'on est dedans : c'est la matiere qui tient
   * les options, et elle se comporte comme celle du titre. Le script la
   * change en bouton ; sans lui, la barre reste et la marque n'est qu'un
   * dessin.                                                          */
  const OPTIONS = [
    { texte: 'kspynel.', href: '#hero' },
    { texte: 'Réalisations', href: '#realisations' },
    { texte: 'Démarrer un projet', href: 'mailto:kspynel@gmail.com' },
    { theme: true },
  ];
  let menu = null, bouton = null, liste = null, matiere = null, themeBtn = null;
  let cageW = 0, cageH = 0;

  function nommeTheme() {
    if (!themeBtn) return;
    const nuit = (html.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    themeBtn.textContent = nuit ? 'Repasser au jour' : 'Passer à la nuit';
  }

  function construitMenu() {
    if (!marque || !goo || menu) return;
    matiere = creeMatiere(goo);
    menu = document.createElement('div');
    menu.className = 'ruban__menu';
    bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'ruban__marque';
    bouton.setAttribute('aria-expanded', 'false');
    bouton.setAttribute('aria-controls', 'ruban-menu');
    bouton.setAttribute('aria-label', 'Ouvrir le menu');
    bouton.append(goo);
    liste = document.createElement('ul');
    liste.className = 'ruban__liste';
    liste.id = 'ruban-menu';
    OPTIONS.forEach((o, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', i);
      const el = document.createElement(o.theme ? 'button' : 'a');
      if (o.theme) {
        el.type = 'button';
        themeBtn = el;
        el.addEventListener('click', () => {
          document.querySelector('.nav [data-theme-toggle]')?.click();
          nommeTheme();
          habille();
        });
      } else {
        el.href = o.href;
        el.textContent = o.texte;
      }
      li.append(el);
      liste.append(li);
    });
    nommeTheme();
    marque.replaceWith(menu);
    menu.append(bouton, liste);
    bouton.addEventListener('click', () => ouvre(!ouvert));
  }

  function ouvre(v) {
    if (!menu || v === ouvert) return;
    ouvert = v;
    menu.toggleAttribute('data-ouvert', v);
    bouton.setAttribute('aria-expanded', String(v));
    bouton.setAttribute('aria-label', v ? 'Fermer le menu' : 'Ouvrir le menu');
    if (v) plusTard(() => liste.querySelector('a, button')?.focus(), 280);
    demande();
  }

  const auClavier = (e) => { if (e.key === 'Escape' && ouvert) { ouvre(false); bouton.focus(); } };
  const auClicDehors = (e) => { if (ouvert && menu && !menu.contains(e.target)) ouvre(false); };

  /** La matiere du menu, une image de plus. */
  function remueMatiere(dt) {
    if (!matiere || !bouton) return;
    const r = bouton.getBoundingClientRect();
    if (!r.width) return;
    if (Math.abs(r.width - cageW) > 0.5 || Math.abs(r.height - cageH) > 0.5) {
      cageW = r.width; cageH = r.height;
      matiere.cage(cageW, cageH);
    }
    const dedans = mx > r.left - 120 && mx < r.right + 120 && my > r.top - 90 && my < r.bottom + 90;
    matiere.pas(dt || 0.016, { x: mx - r.left, y: my - r.top, v: vMain, dedans: dedans && mt > 0 });
  }

  /* ── Le suivi ─────────────────────────────────────────────────── */
  function boucle(now) {
    raf = 0;
    const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 0.016;
    avant = now;
    const cible = scrollY - origine;
    ys += (cible - ys) * ease(dt, RETARD);
    if (Math.abs(cible - ys) < 0.25) ys = cible;
    dessine(ys, dt);
    // L'eau continue de vivre apres le defilement : la boucle ne s'arrete
    // que si la scene est hors d'ecran, ou si plus rien ne bouge.
    const bouge = ys !== cible || (eau && eau.vivante()) || html.dataset.plongee === 'dedans' || html.dataset.plongee === 'bord';
    if (bouge && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };

  // La main dans l'eau : le sillage est proportionnel a sa vitesse, et
  // une main posee sans bouger ne fait pas de vagues.
  let mx = 0, my = 0, mt = 0, vMain = 0;
  const auPointeur = (e) => {
    if (!eau || !actif || html.dataset.plongee === 'dehors' || html.dataset.plongee === undefined) return;
    const now = performance.now();
    const dt = mt ? Math.min(0.1, (now - mt) / 1000) : 0.016;
    const v = Math.hypot(e.clientX - mx, e.clientY - my) / dt;
    vMain += (v - vMain) * 0.4;
    mx = e.clientX; my = e.clientY; mt = now;
    if (v > 40) eau.pousse(e.clientX, e.clientY, Math.min(26, 3 + v * 0.012));
    demande();
  };

  let minuteur = 0;
  const auRedim = () => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (!actif) return; mesure(); dessine(ys, 0.016); }, 120);
  };

  function demarre() {
    if (actif || env.reduced || !pill || !scene) return;
    actif = true;
    root.dataset.scene = '';
    if (eau) root.dataset.eau = '';
    html.dataset.ruban = '';
    mesure();
    ys = scrollY - origine;
    dessine(ys, 0.016);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    addEventListener('pointermove', auPointeur, { passive: true });
    document.addEventListener('visibilitychange', demande);
    document.addEventListener('keydown', auClavier);
    document.addEventListener('pointerdown', auClicDehors);
    construitMenu();
    for (const c of cartes) {
      c.el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        survol = c; c.vise = 1;
        eau?.pousse(e.clientX, e.clientY, 9);
        demande();
      });
      c.el.addEventListener('pointerleave', () => {
        if (survol === c) survol = null;
        c.vise = 0;
        demande();
      });
    }
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    removeEventListener('pointermove', auPointeur);
    document.removeEventListener('visibilitychange', demande);
    document.removeEventListener('keydown', auClavier);
    document.removeEventListener('pointerdown', auClicDehors);
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    if (menu) { menu.replaceWith(marque); marque.append(goo); menu = null; bouton = null; liste = null; matiere = null; themeBtn = null; ouvert = false; }
    delete root.dataset.scene;
    delete root.dataset.eau;
    eau?.calme();
    delete html.dataset.ruban;
    delete html.dataset.plongee;
    html.style.removeProperty('--plongee');
    root.style.removeProperty('--ruban-course');
    for (const el of [vue, monde, fond, voile, paroi, ...textes]) el.removeAttribute('style');
    scene.style.removeProperty('transform'); scene.style.removeProperty('opacity'); scene.style.removeProperty('transform-origin'); zoome = false;
    vue.removeAttribute('data-fixe');
    vue.removeAttribute('data-ferme');
    vue.removeAttribute('data-remplit');
    for (const c of cartes) { c.el.style.removeProperty('transform'); c.el.style.removeProperty('visibility'); c.vu = false; }
    piste.style.removeProperty('--hc');
    piste.style.removeProperty('--ruban-p');
    piste.style.removeProperty('--ruban-cy');
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { off(); arrete(); };
});
