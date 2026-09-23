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
 *
 * Le fond prend les couleurs du travail qui passe au centre — trois
 * teintes posees en jetons, fondues par la feuille de styles. Rien
 * n'est calcule a chaque image : une nappe d'eau animee a ete essayee
 * le 23/09/2026 et retiree, elle rendait la section injouable.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';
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
 * Le ruban fait une crete : il vient de loin a droite en tournant, se
 * presente **de face et au plus pres** au point de mire, puis repart
 * en tournant de l'autre cote et s'eloigne. Le travail est donc a son
 * plus grand a l'instant ou il est le plus lisible — avant, c'etait
 * l'inverse : la plus grande carte etait celle du bord, la plus
 * inclinee et la plus coupee.
 *
 *                      ▲ la crete, de face
 *          ╲___________/‾‾‾‾‾‾‾‾‾╲___________╱      vu de dessus
 *                      ▓  ← la camera
 *
 *   hc   hauteur des cartes
 *   P    distance de la camera
 *   L    longueur de la crete, mesuree le long du ruban
 *   tm   cap de part et d'autre
 *   zp   profondeur de la crete : de combien elle avance vers nous
 */
function geometrie(W, H) {
  const portrait = W < H * 0.9;
  const g = portrait
    ? { P: W * 1.45, tm: 0.85, L: W * 1.5, zp: 0.14 }
    : { P: W * 1.1, tm: 0.95, L: W * 1.15, zp: 0.18 };
  g.W = W; g.H = H; g.portrait = portrait;
  g.zp *= g.P;
  g.echelle = g.P / (g.P - g.zp);   // le grossissement a la crete

  // La crete, integree une fois : le cap passe de +tm a -tm, donc la
  // profondeur monte puis redescend.
  const n = Math.ceil(g.L);
  g.tx = new Float32Array(n + 1);
  g.tz = new Float32Array(n + 1);
  g.tt = new Float32Array(n + 1);
  let x = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    const t = g.tm * (1 - 2 * smooth(0, 1, i / n));
    g.tx[i] = x; g.tz[i] = z; g.tt[i] = t;
    x += Math.cos(t); z += Math.sin(t);
  }
  g.n = n;
  // Un indice entier : lue a une demi-cellule, la table rend `undefined`
  // et toute la geometrie devient NaN — le ruban disparaissait sur les
  // ecrans ou la crete tombe sur une longueur impaire.
  g.mire = Math.round(n / 2);
  // On cale la crete au point de mire, un peu a gauche du centre, et on
  // la pose a la profondeur voulue.
  const dz = g.zp - g.tz[g.mire];
  for (let i = 0; i <= n; i++) g.tz[i] += dz;
  const viseX = (0.46 - 0.5) * W * (g.P - g.zp) / g.P;
  const dx = viseX - g.tx[g.mire];
  for (let i = 0; i <= n; i++) g.tx[i] += dx;

  g.hc = portrait ? Math.min(H * 0.34, W * 0.62) : Math.min(H * 0.46, W * 0.3);
  g.gap = g.hc * 0.075;
  return g;
}

/**
 * Le point du ruban a l'abscisse u : position, profondeur, cap. Avant
 * et apres la crete, le ruban file tout droit en s'eloignant.
 */
function sur(g, u, out) {
  if (u <= 0) {
    out.x = g.tx[0] + u * Math.cos(g.tm);
    out.z = g.tz[0] + u * Math.sin(g.tm);
    out.t = g.tm; out.k = 0;
    return out;
  }
  if (u >= g.n) {
    const d = u - g.n;
    out.x = g.tx[g.n] + d * Math.cos(-g.tm);
    out.z = g.tz[g.n] + d * Math.sin(-g.tm);
    out.t = -g.tm; out.k = 1;
    return out;
  }
  const i = Math.floor(u), f = u - i;
  out.x = lerp(g.tx[i], g.tx[i + 1], f);
  out.z = lerp(g.tz[i], g.tz[i + 1], f);
  out.t = lerp(g.tt[i], g.tt[i + 1], f);
  out.k = u / g.n;
  return out;
}

/** Les abscisses ou le ruban traverse les deux bords de l'ecran. */
function bords(g) {
  const p = { x: 0, z: 0, t: 0, k: 0 };
  let gauche = -8 * g.W, droite = g.n + 8 * g.W;
  for (let u = g.mire; u > -8 * g.W; u -= 4) {
    sur(g, u, p);
    if (g.W / 2 + p.x * g.P / (g.P - p.z) <= 0) { gauche = u; break; }
  }
  for (let u = g.mire; u < g.n + 8 * g.W; u += 4) {
    sur(g, u, p);
    if (g.W / 2 + p.x * g.P / (g.P - p.z) >= g.W) { droite = u; break; }
  }
  return { gauche, droite };
}

/** Le plus fort grossissement du ruban : c'est la crete. */
function echelleMax(g) { return g.echelle; }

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
  const fond = root.querySelector('[data-ruban-fond]');
  const murs = [...root.querySelectorAll('[data-ruban-mur]')];
  let murActif = 0;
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
  const cartes = [...piste.querySelectorAll('[data-carte]')].map((el) => ({
    el,
    ar: parseFloat(el.style.getPropertyValue('--ar')) || 1,
    teintes: (el.dataset.teintes || '').split(',').filter(Boolean),
    titre: el.querySelector('b')?.textContent || '',
    detail: el.querySelector('figcaption span')?.textContent || '',
    c: 0, w: 0, h: 0, vu: false, sx: 0, largeurEcran: 0,
  }));
  /** De ses trois teintes, celle qui a le plus de couleur : c'est elle
      qu'on retient d'une affiche vue de loin, pas la plus sombre. */
  const plusColoree = (cols) => {
    let best = cols[0], score = -1;
    for (const c of cols) {
      const r = parseInt(c.slice(1, 3), 16) / 255, g2 = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255;
      const max = Math.max(r, g2, b), min = Math.min(r, g2, b), l = (max + min) / 2;
      const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
      const note = sat * (1 - Math.abs(l - 0.55) * 1.2);
      if (note > score) { score = note; best = c; }
    }
    return best;
  };
  for (const c of cartes) {
    c.lumiere = c.teintes.length ? plusColoree(c.teintes) : '#BFC3C7';
    c.mur = c.el.dataset.mur || '';
    // Le mur est charge d'avance : il ne doit jamais arriver apres la
    // carte qu'il accompagne. Seize vignettes pesent sept kilooctets.
    if (c.mur) { const i = new Image(); i.decoding = 'async'; i.src = c.mur; }
  }

  let actif = false;
  let g = null;
  let depart = 0, voyage = 0, plage = 1, plongee = 1, origine = 0;
  let ys = 0, raf = 0, avant = 0, focus = null;
  let sRendu = null;   // la position du ruban reellement dessinee
  const minuteurs = new Set();
  const plusTard = (fn, ms) => { const t = setTimeout(() => { minuteurs.delete(t); fn(); }, ms); minuteurs.add(t); return t; };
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
    // Le ruban doit tenir, au plus fort de son grossissement, dans la
    // bande libre entre l'en-tete et le texte du bas. On la mesure, comme
    // le hero mesure ses lignes : c'est elle qui decide de la taille des
    // cartes, et plus une valeur choisie a l'avance.
    const [tete, pied] = textes;
    const marge = g.portrait ? 14 : 26;
    const haut = tete.offsetTop + tete.offsetHeight + marge;
    const bas = pied.offsetTop - marge;
    const k = echelleMax(g);
    g.hc = Math.max(64, Math.min(g.hc, (bas - haut) / k));
    g.gap = g.hc * 0.075;
    g.cy = haut + Math.max(0, (bas - haut) - g.hc * k) / 2 + (g.hc * k) / 2;
    piste.style.setProperty('--hc', `${g.hc.toFixed(1)}px`);
    // La perspective est portee par le monde, la hauteur du ruban par
    // les deux : on les pose sur la section, qui les transmet.
    root.style.setProperty('--ruban-p', `${g.P.toFixed(0)}px`);
    root.style.setProperty('--ruban-cy', `${g.cy.toFixed(1)}px`);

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
    const { gauche, droite } = bords(g);
    const dern = cartes[cartes.length - 1];
    depart = cartes[0].c - cartes[0].w / 2 - gauche;
    voyage = Math.max(0, dern.c + dern.w / 2 - depart - droite + g.gap);

    situePastille();

    habille();

    plongee = H * PLONGEE;
    html.style.setProperty('--plongee', `${plongee.toFixed(0)}px`);
    root.style.setProperty('--ruban-course', `${(H * COURSE).toFixed(0)}px`);
    // Tout le defilement, du haut du hero a la fin de la section, fait
    // avancer le ruban : il bouge deja pendant qu'on y entre.
    origine = hero.getBoundingClientRect().top + scrollY;
    const fin = root.getBoundingClientRect().top + scrollY + root.offsetHeight - H;
    plage = Math.max(1, fin - origine);
  }

  /**
   * Le mur prend le visuel du travail qu'on regarde. Les deux calques se
   * relaient : celui qui arrive se charge derriere, puis on echange les
   * opacites — un fondu ne coute rien, un changement d'image redessine.
   */
  function habilleLeMur(c) {
    if (!murs.length || !c?.mur) return;
    const entrant = murs[1 - murActif], sortant = murs[murActif];
    const img = entrant.querySelector('img');
    if (img.getAttribute('src') === c.mur) return;
    img.src = c.mur;
    entrant.style.setProperty('--teinte', c.lumiere);
    entrant.setAttribute('data-vif', '');
    sortant.removeAttribute('data-vif');
    murActif = 1 - murActif;
  }

  /** Le mur suit le travail qu'on regarde. */
  function habille() { habilleLeMur(focus); }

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

    // Deux masques, deux moments, un seul calque :
    //   avant   le remplissage part du coeur de la matiere, la ou elle
    //           est a cet instant, et gagne la cage — elle se repand ;
    //   apres   un trou s'ouvre au centre et decouvre le monde. La
    //           matiere ne devient jamais transparente : elle se perce.
    //           A moitie transparente au-dessus d'un mur clair, elle
    //           donnait une bouillie.
    const remplit = b <= 0;
    vue.toggleAttribute('data-remplit', remplit);
    if (remplit) {
      cap.w = pr.width; cap.h = pr.height;
      let mx2 = 0, my2 = 0;
      for (const n of noyaux) { const r = n.getBoundingClientRect(); mx2 += r.left + r.width / 2; my2 += r.top + r.height / 2; }
      mx2 = noyaux.length ? mx2 / noyaux.length - (pcx - pr.width / 2) : pr.width / 2;
      my2 = noyaux.length ? my2 / noyaux.length - (pcy - pr.height / 2) : pr.height / 2;
      const r1 = a * 170, r0 = Math.max(0, r1 - 50);
      const m = `radial-gradient(ellipse farthest-side at ${(100 * clamp(mx2 / pr.width, 0, 1)).toFixed(1)}% ${(100 * clamp(my2 / pr.height, 0, 1)).toFixed(1)}%, #000 ${r0.toFixed(1)}%, transparent ${r1.toFixed(1)}%)`;
      voile.style.maskImage = m;
      voile.style.webkitMaskImage = m;
      voile.style.opacity = '1';
    } else {
      const trou = smooth(0.14, 0.52, b);
      if (trou >= 1) {
        voile.style.opacity = '0';
        if (voile.style.maskImage) { voile.style.maskImage = ''; voile.style.webkitMaskImage = ''; }
      } else {
        const r0 = trou * 132, r1 = r0 + 26;
        const m = `radial-gradient(farthest-side at 50% 50%, transparent ${r0.toFixed(1)}%, #000 ${r1.toFixed(1)}%)`;
        voile.style.maskImage = m;
        voile.style.webkitMaskImage = m;
        voile.style.opacity = '1';
      }
    }

    // Le hero, vu de plus pres. L'origine est le centre de la pastille :
    // c'est vers elle qu'on avance.
    if (!zoome) { scene.style.transformOrigin = `${pcx.toFixed(1)}px ${pcy.toFixed(1)}px`; zoome = true; }
    scene.style.transform = `scale(${z.toFixed(4)})`;
    scene.style.opacity = (1 - smooth(0.34, 0.8, b)).toFixed(3);

    // La capsule decoupe ce qu'on voit du monde : tant qu'elle n'a pas
    // couvert l'ecran, on ne voit le ruban qu'a travers elle.
    if (dedans) {
      vue.style.clipPath = 'none';
    } else {
      const t2 = cap.y - cap.h / 2, l2 = cap.x - cap.w / 2;
      vue.style.clipPath = `inset(${t2.toFixed(1)}px ${(W - l2 - cap.w).toFixed(1)}px ${(H - t2 - cap.h).toFixed(1)}px ${l2.toFixed(1)}px round ${(cap.h / 2).toFixed(1)}px)`;
    }
    for (const el of [voile, paroi]) {
      el.style.width = `${cap.w.toFixed(1)}px`;
      el.style.height = `${cap.h.toFixed(1)}px`;
      el.style.transform = `translate(${(cap.x - cap.w / 2).toFixed(1)}px, ${(cap.y - cap.h / 2).toFixed(1)}px)`;
    }
    paroi.style.opacity = (smooth(0, 0.12, b) * (1 - smooth(0.7, 0.95, b))).toFixed(3);
    // Le monde est plus loin que la paroi : il grandit moins vite.
    monde.style.transform = c < 1 ? `scale(${lerp(0.72, 1, smooth(0, 1, b)).toFixed(4)})` : '';
    const lu = smooth(0.62, 0.95, b);
    for (const el of textes) el.style.opacity = lu < 1 ? lu.toFixed(3) : '';

    /* Le ruban ----------------------------------------------------- */
    // Rien ne sert de replacer seize cartes si ni le defilement ni la
    // main n'ont bouge : la scene est alors immobile, et la boucle ne
    // fait plus que respirer la matiere du menu.
    const s = depart + voyage * clamp(y / plage, 0, 1);
    if (sRendu !== null && Math.abs(s - sRendu) < 0.02) { remueMatiere(dt); return; }
    sRendu = s;

    const P = g.P;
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
      if (vu !== c.vu) {
        c.el.style.visibility = vu ? 'visible' : 'hidden';
        // Hors d'ecran, une carte ne merite pas sa propre couche.
        c.el.style.willChange = vu ? 'transform' : 'auto';
        c.vu = vu;
      }
      if (!vu) continue;
      // La ou la carte se trouve a l'ecran : c'est ce qui designe celle
      // dont on parle en bas.
      const e = P / (P - cz);
      c.sx = W / 2 + cx * e;
      if (c.sx > 0 && c.sx < W) {
        const d = Math.abs(c.sx - mire);
        if (d < ecart) { ecart = d; vise = c; }
      }
      // Aucun decalage vertical : deux cartes voisines partagent leurs
      // coins sur la courbe, et le haut comme le bas du ruban forment
      // une ligne continue. Un decalage calcule par carte la cassait en
      // escalier.
      c.el.style.transform =
        `translate3d(${(cx - c.w / 2).toFixed(2)}px, ${(-c.h / 2).toFixed(2)}px, ${cz.toFixed(2)}px) rotateY(${(-t).toFixed(4)}rad)`;
    }
    regarde(vise);
    // Le mur derive a contresens du ruban : la piece a sa propre
    // profondeur, et le travail ne glisse pas sur un decor colle.
    const derive = (voyage ? (s - depart) / voyage : 0) * W * 0.06;
    for (const m of murs) m.style.transform = `translate3d(${derive.toFixed(1)}px, 0, 0)`;
    remueMatiere(dt);
  }

  /* ── La marque ───────────────────────────────────────────────
   * La forme dans sa cage, comme dans le titre : elle derive, cogne ses
   * parois, vient voir une main lente et fuit une main brusque. Elle ne
   * porte plus le menu — c'est la barre qui revient, avec l'encre du
   * monde ou l'on est.                                                */
  let matiere = null;
  let cageW = 0, cageH = 0;

  function construitMenu() {
    if (!goo || matiere) return;
    matiere = creeMatiere(goo);
  }

  /**
   * La matiere de la marque. Elle vit en permanence, mais elle n'a pas
   * besoin de soixante images par seconde pour deriver : loin de la
   * main, on la remue trois fois moins souvent. Son filtre de fusion est
   * ce qu'il y a de plus cher a redessiner dans la section.
   */
  let matiereT = 0;
  function remueMatiere(dt) {
    if (!matiere || !marque) return;
    const r = marque.getBoundingClientRect();
    if (!r.width) return;
    const pres = mx > r.left - 240 && mx < r.right + 240 && my > r.top - 200 && my < r.bottom + 200;
    matiereT += dt || 0.016;
    if (!pres && matiereT < 0.055) return;
    const pas = matiereT; matiereT = 0;
    dt = pas;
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
    // La boucle ne tourne que pour quelque chose : le defilement qui se
    // pose, ou la matiere du menu qui respire.
    const bouge = ys !== cible || html.dataset.plongee === 'dedans' || html.dataset.plongee === 'bord';
    if (bouge && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };

  // Ou est la main, et a quelle vitesse : la matiere du menu s'en sert
  // pour venir voir ou pour fuir, comme celle du titre.
  let mx = 0, my = 0, mt = 0, vMain = 0;
  const auPointeur = (e) => {
    if (!actif) return;
    const now = performance.now();
    const dt = mt ? Math.min(0.1, (now - mt) / 1000) : 0.016;
    vMain += (Math.hypot(e.clientX - mx, e.clientY - my) / dt - vMain) * 0.4;
    mx = e.clientX; my = e.clientY; mt = now;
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
    html.dataset.ruban = '';
    mesure();
    ys = scrollY - origine;
    dessine(ys, 0.016);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    addEventListener('pointermove', auPointeur, { passive: true });
    document.addEventListener('visibilitychange', demande);
    construitMenu();
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    removeEventListener('pointermove', auPointeur);
    document.removeEventListener('visibilitychange', demande);
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    matiere = null;
    delete root.dataset.scene;
    delete html.dataset.ruban;
    delete html.dataset.plongee;
    html.style.removeProperty('--plongee');
    root.style.removeProperty('--ruban-course');
    for (const el of [vue, monde, fond, voile, paroi, ...textes]) el.removeAttribute('style');
    scene.style.removeProperty('transform'); scene.style.removeProperty('opacity'); scene.style.removeProperty('transform-origin'); zoome = false;
    vue.removeAttribute('data-fixe');
    vue.removeAttribute('data-ferme');
    vue.removeAttribute('data-remplit');
    for (const c of cartes) {
      c.el.style.removeProperty('transform');
      c.el.style.removeProperty('visibility');
      c.el.style.removeProperty('will-change');
      c.vu = false;
    }
    sRendu = null;
    piste.style.removeProperty('--hc');
    piste.style.removeProperty('transform');
    root.style.removeProperty('--ruban-p');
    root.style.removeProperty('--ruban-cy');
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { off(); arrete(); };
});
