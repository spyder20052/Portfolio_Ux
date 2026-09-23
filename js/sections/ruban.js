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
 * La forme est celle d'une face de cube : le travail est pose a plat
 * devant nous, et de chaque cote il **se replie sur une arete
 * verticale** et s'enfonce. L'arete n'est pas vive : elle s'arrondit
 * sur une certaine longueur, comme un pli de papier epais.
 *
 *   ╲                                       ╱
 *    ╲_____________________________________╱      vu de dessus
 *     |            la face                |
 *                     ▓  ← la camera
 *
 *   hc     hauteur des cartes
 *   P      distance de la camera
 *   F      demi-largeur de la face plate
 *   pli    longueur sur laquelle l'arete s'arrondit
 *   tm     angle du repli
 */
function geometrie(W, H) {
  const portrait = W < H * 0.9;
  const g = portrait
    ? { hc: Math.min(H * 0.25, W * 0.5), P: W * 1.5, zone: 0.2, pli: W * 0.34, tm: 0.95 }
    : { hc: Math.min(H * 0.33, W * 0.26), P: W * 1.15, zone: 0.2, pli: W * 0.26, tm: 1.0 };
  g.W = W; g.H = H; g.portrait = portrait;
  g.F = Math.max(W * 0.1, W * (0.5 - g.zone));
  g.gap = g.hc * 0.075;

  // Le pli, integre une fois : le cap descend en douceur de zero a
  // -tm, et le ruban s'enfonce. La moitie gauche en est le miroir.
  const n = Math.ceil(g.pli * 2.2);
  g.tx = new Float32Array(n + 1);
  g.tz = new Float32Array(n + 1);
  g.tt = new Float32Array(n + 1);
  let x = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    const t = -g.tm * smooth(0, 1, Math.min(1, i / g.pli));
    g.tx[i] = x; g.tz[i] = z; g.tt[i] = t;
    x += Math.cos(t); z += Math.sin(t);
  }
  g.n = n;
  return g;
}

/**
 * Le point du ruban a l'abscisse u : position, profondeur, cap.
 * Au-dela de la face, on lit le pli ; a gauche, c'est le meme pli
 * retourne.
 */
function sur(g, u, out) {
  const sens = u < 0 ? -1 : 1;
  const a = Math.abs(u);
  if (a <= g.F) { out.x = u; out.z = 0; out.t = 0; out.k = 0; return out; }
  const d = a - g.F;
  let x, z, t;
  if (d >= g.n) {
    const reste = d - g.n;
    x = g.tx[g.n] + reste * Math.cos(-g.tm);
    z = g.tz[g.n] + reste * Math.sin(-g.tm);
    t = -g.tm;
  } else {
    const i = Math.floor(d), f = d - i;
    x = lerp(g.tx[i], g.tx[i + 1], f);
    z = lerp(g.tz[i], g.tz[i + 1], f);
    t = lerp(g.tt[i], g.tt[i + 1], f);
  }
  out.x = sens * (g.F + x);
  out.z = z;
  out.t = sens * t;
  out.k = Math.min(1, d / g.n);
  return out;
}

/** Abscisse ou le ruban sort de l'ecran par la droite. Au-dela du pli
    il s'enfonce, et sa projection converge : on s'arrete des qu'elle a
    passe le bord. */
function sortie(g) {
  const p = { x: 0, z: 0, t: 0, k: 0 };
  const fin = g.F + g.n + 8 * g.W;
  for (let u = 0; u < fin; u += 3) {
    sur(g, u, p);
    if (g.W / 2 + p.x * g.P / (g.P - p.z) >= g.W) return u;
  }
  return fin;
}

/** La face est le point le plus proche de la camera : une carte n'y est
    jamais plus grande que sa taille. */
function echelleMax() { return 1; }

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
  const halos = [...root.querySelectorAll('[data-ruban-halos] i')].map((el) => ({ el, carte: null }));
  const ambiant = root.querySelector('[data-ruban-ambiant]');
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
  let halo0 = 1;   // la taille d'une lumiere au repos, mesuree une fois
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
  for (const c of cartes) c.lumiere = c.teintes.length ? plusColoree(c.teintes) : '#BFC3C7';

  let actif = false;
  let g = null;
  let depart = 0, voyage = 0, plage = 1, plongee = 1, origine = 0;
  let ys = 0, raf = 0, avant = 0, focus = null;
  let sRendu = null, penteRendue = 0;   // ce qui est reellement dessine
  let ouvert = false;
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
      const k = echelleMax();
      const legende = (hc) => 3.6 * Math.max(11, hc * 0.04);   // deux lignes et leur marge
      let hc = g.hc;
      for (let i = 0; i < 4; i++) hc = Math.min(g.hc, (bas - haut) / k - legende(hc));
      g.hc = Math.max(64, hc);
      g.gap = g.hc * 0.075;
      g.cy = haut + (g.hc * k) / 2 + Math.max(0, (bas - haut) - (g.hc + legende(g.hc)) * k) / 2;
    }
    piste.style.setProperty('--hc', `${g.hc.toFixed(1)}px`);
    // La perspective est portee par le monde, la hauteur du ruban par
    // les deux : on les pose sur la section, qui les transmet.
    root.style.setProperty('--ruban-p', `${g.P.toFixed(0)}px`);
    root.style.setProperty('--ruban-cy', `${g.cy.toFixed(1)}px`);
    halo0 = halos[0] ? halos[0].el.getBoundingClientRect().width || 1 : 1;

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
    const gauche = -sortie(g);
    const droite = sortie(g);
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
   * Les lumieres. Chaque travail visible eclaire le mur de sa couleur ;
   * trois suffisent, elles se passent les cartes a mesure que le ruban
   * defile. Une lumiere prend la couleur de sa carte a l'instant ou elle
   * l'adopte — c'est-a-dire au bord de l'ecran, quand personne ne la
   * regarde.
   *
   * Le fond entier prenait la couleur du visuel du centre : le
   * changement sautait aux yeux, et il coutait un repeint plein ecran a
   * chaque carte. La lumiere vient maintenant des travaux eux-memes.
   */
  function eclaire(visibles) {
    for (const h of halos) {
      if (h.carte && !visibles.includes(h.carte)) { h.carte = null; h.el.removeAttribute('data-vive'); }
    }
    for (const c of visibles) {
      if (halos.some((h) => h.carte === c)) continue;
      const libre = halos.find((h) => !h.carte);
      if (!libre) break;
      libre.carte = c;
      libre.el.style.setProperty('--c', c.lumiere);
      libre.el.setAttribute('data-vive', '');
    }
    for (const h of halos) {
      if (!h.carte) continue;
      const c = h.carte;
      const k = (c.largeurEcran * 1.5) / halo0;
      h.el.style.transform = `translate3d(${c.sx.toFixed(1)}px, ${g.cy.toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
    }
  }

  /** La tache d'ambiance prend la couleur du travail qu'on regarde. */
  function habille() {
    if (ambiant && focus) ambiant.style.setProperty('--c', focus.lumiere);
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
    // Rien ne sert de replacer seize cartes si ni le defilement ni la
    // main n'ont bouge : la scene est alors immobile, et la boucle ne
    // fait plus que respirer la matiere du menu.
    const s = depart + voyage * clamp(y / plage, 0, 1);
    // L'inclinaison suit la main meme quand le ruban ne bouge pas : il
    // faut donc replacer les cartes aussi quand c'est elle qui change.
    incline(dt);
    if (sRendu !== null && Math.abs(s - sRendu) < 0.02 && Math.abs(pente.y - penteRendue) < 0.0002) {
      remueMatiere(dt);
      return;
    }
    sRendu = s;
    penteRendue = pente.y;

    const P = g.P;
    const mire = W * 0.42;
    let vise = null, ecart = Infinity;
    const visibles = [];
    for (const c of cartes) {
      // La carte est un panneau plat dont les DEUX bords touchent la
      // courbe — pas un panneau centre dessus. Centre sur l'arc, une
      // carte large enfonce ses bords derriere lui (36 px pour la plus
      // large) et ouvre un trou entre elle et sa voisine : c'est ce qui
      // rendait les ecarts inegaux.
      sur(g, c.c - s - c.w / 2, pa);
      sur(g, c.c - s + c.w / 2, pb);
      // L'inclinaison est une rotation du mur entier : on la fait entrer
      // dans le calcul de chaque carte plutot que de la poser sur un
      // calque. Une scene en `preserve-3d` qu'on incline oblige le
      // navigateur a reprojeter tout le sous-arbre a chaque image.
      const ax = pa.x * pente.cos + pa.z * pente.sin, az = pa.z * pente.cos - pa.x * pente.sin;
      const bx = pb.x * pente.cos + pb.z * pente.sin, bz = pb.z * pente.cos - pb.x * pente.sin;
      const cx = (ax + bx) / 2, cz = (az + bz) / 2;
      const t = Math.atan2(bz - az, bx - ax);
      // Les deux bords, projetes : la carte est-elle a l'ecran ?
      const xl = W / 2 + ax * P / (P - az);
      const xr = W / 2 + bx * P / (P - bz);
      const vu = xl < W + 40 && xr > -40;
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
      c.largeurEcran = Math.abs(xr - xl);
      visibles.push(c);
      if (c.sx > 0 && c.sx < W) {
        const d = Math.abs(c.sx - mire);
        if (d < ecart) { ecart = d; vise = c; }
      }
      // Aucun decalage vertical : deux cartes voisines partagent leurs
      // coins sur la courbe, et le haut comme le bas du ruban forment
      // une ligne continue. Un decalage calcule par carte la cassait en
      // escalier.
      c.el.style.transform =
        `translate3d(${(cx - c.w / 2).toFixed(2)}px, ${(-c.h / 2).toFixed(2)}px, ${cz.toFixed(2)}px) rotateY(${(-t).toFixed(4)}rad) rotateX(${pente.x.toFixed(4)}rad)`;
    }
    regarde(vise);
    eclaire(visibles);
    remueMatiere(dt);
  }

  /**
   * L'inclinaison. La face se penche vers la main, et le defilement la
   * pousse un peu de cote — une surface tenue par le regard, pas une
   * image collee a l'ecran. Deux degres suffisent : au-dela, le texte
   * se met a danser.
   */
  const pente = { x: 0, y: 0, cos: 1, sin: 0 };
  function incline(dt) {
    const dedans = my > 0 && my < g.H && mt > 0;
    const vx = dedans ? clamp((mx / g.W - 0.5) * 2, -1, 1) : 0;
    const vy = dedans ? clamp((my / g.H - 0.5) * 2, -1, 1) : 0;
    const k = ease(dt || 0.016, 0.22);
    pente.x += (vy * -0.028 - pente.x) * k;      // radians
    pente.y += (vx * 0.042 - pente.y) * k;
    pente.cos = Math.cos(pente.y);
    pente.sin = Math.sin(pente.y);
  }

  /* ── Le menu : la matiere se divise ───────────────────────────
   * La barre s'efface des qu'on est dedans. Au clic, la matiere sort de
   * sa capsule en gouttes : elles montent le long du bord, se detachent
   * comme un liquide — le fondu entre elles est un vrai effet de
   * metaball — et chacune pose une option. Rien ne couvre l'ecran.
   * On referme : elles redescendent et la capsule les ravale.
   *
   * Le script change la marque en bouton ; sans lui, la barre reste et
   * la marque n'est qu'un dessin.                                    */
  const OPTIONS = [
    { texte: 'Accueil', href: '#hero' },
    { texte: 'Réalisations', href: '#realisations' },
    { texte: 'Démarrer un projet', href: 'mailto:kspynel@gmail.com' },
    { theme: true },
  ];
  let menu = null, bouton = null, liste = null, gouttes = null, matiere = null, themeBtn = null;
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
    // Les gouttes : des formes pleines, fondues entre elles par un
    // flou tres contraste. Elles n'ont pas de texte — les libelles
    // vivent au-dessus, nets.
    gouttes = document.createElement('div');
    gouttes.className = 'ruban__gouttes';
    gouttes.setAttribute('aria-hidden', 'true');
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
      const g = document.createElement('span');
      g.className = 'ruban__goutte';
      g.style.setProperty('--i', i);
      gouttes.append(g);
    });
    nommeTheme();
    marque.replaceWith(menu);
    menu.append(gouttes, liste, bouton);
    bouton.addEventListener('click', () => ouvre(!ouvert));
  }

  /**
   * Ou chaque goutte doit se poser : a hauteur de son option, contre le
   * bord gauche de la capsule. On mesure la liste plutot que de deviner,
   * pour que le rythme suive la taille reelle du texte.
   */
  function poseLesGouttes() {
    const rb = bouton.getBoundingClientRect();
    const items = [...liste.children];
    items.forEach((li, i) => {
      const g = gouttes.children[i];
      if (!g) return;
      const r = li.getBoundingClientRect();
      // Les gouttes partent du bas de la capsule : c'est de la, et non
      // de son centre, qu'il faut mesurer.
      g.style.setProperty('--x', `${(r.left - rb.left - 15).toFixed(1)}px`);
      g.style.setProperty('--y', `${(r.top + r.height / 2 - rb.bottom).toFixed(1)}px`);
    });
  }

  function ouvre(v) {
    if (!menu || v === ouvert) return;
    ouvert = v;
    menu.toggleAttribute('data-ouvert', v);
    html.toggleAttribute('data-menu-ouvert', v);
    bouton.setAttribute('aria-expanded', String(v));
    bouton.setAttribute('aria-label', v ? 'Fermer le menu' : 'Ouvrir le menu');
    // Le fondu entre les gouttes ne sert que pendant le trajet : une
    // fois posees, on l'eteint — c'est le seul moment cher de la scene.
    if (v) {
      poseLesGouttes();
      // Sans `preventScroll`, donner le focus fait remonter la page :
      // le navigateur veut amener l'option a l'ecran, et le ruban est loin.
      plusTard(() => liste.querySelector('a, button')?.focus({ preventScroll: true }), 380);
    }
    demande();
  }

  const auClavier = (e) => { if (e.key === 'Escape' && ouvert) { ouvre(false); bouton.focus(); } };
  const auClicDehors = (e) => {
    if (ouvert && menu && !menu.contains(e.target)) ouvre(false);
  };

  /**
   * La matiere du menu. Elle vit en permanence, mais elle n'a pas besoin
   * de soixante images par seconde pour deriver : loin de la main, on la
   * remue trois fois moins souvent. Son filtre de fusion est ce qu'il y
   * a de plus cher a redessiner dans la section.
   */
  let matiereT = 0;
  function remueMatiere(dt) {
    if (!matiere || !bouton) return;
    const r = bouton.getBoundingClientRect();
    if (!r.width) return;
    const pres = ouvert || (mx > r.left - 240 && mx < r.right + 240 && my > r.top - 200 && my < r.bottom + 200);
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
    document.addEventListener('keydown', auClavier);
    document.addEventListener('pointerdown', auClicDehors);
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
    document.removeEventListener('keydown', auClavier);
    document.removeEventListener('pointerdown', auClicDehors);
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    if (menu) {
      menu.replaceWith(marque); marque.append(goo);
      menu = null; bouton = null; liste = null; gouttes = null; matiere = null; themeBtn = null; ouvert = false;
      html.removeAttribute('data-menu-ouvert');
    }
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
