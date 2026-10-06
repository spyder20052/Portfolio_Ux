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
import { scrollTo } from '../lib/scroll.js';

const RETARD = 0.075;      // s, constante de temps du suivi
const PLONGEE = 0.9;       // hauteurs d'ecran pour traverser la capsule
const COURSE = 3;
const QUEUE = 1;       // hauteurs d'ecran de plus a la fin : le ruban continue de filer, ses textes s'effacent, pendant que la ronde se forme par-dessus          // hauteurs d'ecran de ruban, une fois dedans
const ZOOM = 4.2;          // de combien la camera s'approche du hero pendant la traversee
const GONFLE = 3.2;        // de combien les noyaux de la matiere grossissent pour remplir la cage
const MIRE = 0.42;         // ou l'on regarde : un peu a gauche du centre, la ou le ruban est encore de face
const REFLET = 0.38;       // hauteur du reflet d'une carte sur le sol, en hauteurs de carte (meme valeur dans la feuille de styles)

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
  // 1,5 fois aux trois quarts, pres de 2 fois au bord droit. Depuis que
  // l'en-tete tient sur une ligne, les cartes prennent 37 % de l'ecran
  // au lieu de 33.
  const portrait = W < H * 0.9;
  const g = portrait
    ? { hc: Math.min(H * 0.25, W * 0.5), P: W * 1.1, fb: 0.08, L: W * 0.95, tm: 0.95 }
    : { hc: Math.min(H * 0.37, W * 0.28), P: W * 0.96, fb: 0.2, L: W * 0.68, tm: 1.01 };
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
  const fond = root.querySelector('[data-ruban-fond]');
  const murs = [...root.querySelectorAll('[data-ruban-mur]')];
  let murActif = 0;
  let vagueT = 0;     // quand la derniere vague est partie
  const piste = root.querySelector('[data-ruban-piste]');
  const paroi = root.querySelector('[data-ruban-paroi]');
  const vague = root.querySelector('[data-ruban-vague]');
  const textes = [...root.querySelectorAll('[data-ruban-texte]')];
  const hero = document.querySelector('[data-hero]');
  const pill = document.querySelector('[data-pill]');
  const scene = hero?.querySelector('[data-stage]');
  const noyaux = pill ? [...pill.querySelectorAll('[data-goo] circle')] : [];
  // Leurs rayons au repos : la traversee les gonfle, puis les rend.
  const rayons0 = noyaux.map((n) => n.getAttribute('r'));
  let gonflee = false;
  const compte = root.querySelector('[data-ruban-compte]');
  const projet = root.querySelector('[data-ruban-projet]');
  const detail = root.querySelector('[data-ruban-detail]');
  const marque = root.querySelector('[data-ruban-marque]');
  const goo = root.querySelector('[data-ruban-goo]');
  const lien = root.querySelector('[data-ruban-lien]');
  const ficheBtn = root.querySelector('[data-ruban-fiche]');
  const cartes = [...piste.querySelectorAll('[data-carte]')].map((el) => ({
    el,
    ar: parseFloat(el.style.getPropertyValue('--ar')) || 1,
    teintes: (el.dataset.teintes || '').split(',').filter(Boolean),
    titre: el.querySelector('b')?.textContent || '',
    detail: el.querySelector('figcaption span')?.textContent || '',
    // Un site en ligne : son adresse, et sa presentation filmee.
    lien: el.dataset.lien || '',
    video: el.querySelector('video'),
    film: el.dataset.video || '',
    // Sa fiche : l'article qui en dit plus, ouvert depuis la scene.
    fiche: el.querySelector('a[href^="#fiche-"]')?.getAttribute('href').slice(1) || '',
    c: 0, w: 0, h: 0, vu: false, sx: 0, largeurEcran: 0,
  }));
  /**
   * La presentation filmee d'un site. Elle ne charge rien tant que sa
   * carte n'est pas a l'ecran, et ne se joue que quand on la regarde —
   * muette, en boucle, sans commandes : c'est le site qui bouge, pas un
   * lecteur. Le plus leger qui passe : VP9 quand le navigateur le lit,
   * et la petite taille sur un ecran etroit.
   */
  // VP9 seulement si le navigateur dit « probablement » : un « peut-etre »
  // (Safari sur certains Mac, iPhone) finit en lecture qui ne part pas.
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  // Les deux tailles encodees, grande puis petite ; 1280 et 720 par defaut,
  // mais un film en portrait (4:5) n'a pas besoin d'etre si large.
  const source = (c, format = vp9 ? 'webm' : 'mp4') => {
    const tailles = (c.el.dataset.tailles || '1280,720').split(',');
    return `${c.film}-${env.desktop ? tailles[0] : tailles[1]}.${format}`;
  };
  /** Le WebM ne passe pas : on repasse en H.264, et on reprend si la carte est visee. */
  const secours = (c) => {
    if (!c.video.getAttribute('src')?.endsWith('.webm')) return;
    c.video.src = source(c, 'mp4');
    c.video.load();
    if (c === focus) c.video.play().catch(() => {});
  };
  for (const c of cartes) {
    if (!c.video) continue;
    c.video.addEventListener('error', () => secours(c));
    c.video.addEventListener('playing', () => {
      c.el.setAttribute('data-joue', '');
      // Le reflet sur le sol suit la video : un second element recoit le
      // flux du premier — un seul decodage, pas une image de retard. Sans
      // captureStream (Safari), le reflet garde l'affiche.
      if (c.refletVideo && c.video.captureStream && !c.refletVideo.srcObject) c.refletVideo.srcObject = c.video.captureStream();
      c.refletVideo?.play().catch(() => {});
    });
    // En pause, elle revient au depart : sa premiere image est l'affiche
    // de la carte, et le fondu de l'une a l'autre ne se voit pas. Reprise
    // au milieu, l'image changeait d'un coup sous les yeux.
    c.video.addEventListener('pause', () => { c.el.removeAttribute('data-joue'); if (c.video.currentTime > 0) c.video.currentTime = 0; c.refletVideo?.pause(); });
  }
  function anime() {
    const dedans = html.dataset.plongee === 'dedans' && !document.hidden;
    for (const c of cartes) {
      if (!c.video) continue;
      const veut = dedans && c === focus && c.vu && !html.hasAttribute('data-fiche');
      if (veut && c.video.paused) {
        if (!c.video.getAttribute('src')) c.video.src = source(c);
        c.video.play().catch((e) => { if (e?.name === 'NotSupportedError') secours(c); });
      } else if (!veut && !c.video.paused) {
        c.video.pause();
      }
    }
  }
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
  let lueur = null;   // la lumiere sur le travail vise, posee par la scene
  let lueurX = null;  // ou elle est, lissee par le script
  let lueurActif = 0; // lequel de ses deux calques porte la couleur
  let uMire = 0;      // l'abscisse du ruban qui passe au point de mire

  /* ── La regle des dix-huit ────────────────────────────────────────
   * Un trait par travail, large comme sa carte, a sa couleur : la carte
   * du ruban. Chaque trait est un bouton qui y mene, au defilement
   * natif. Construite une fois ; la planche ne la montre pas.          */
  const regle = root.querySelector('[data-ruban-regle]');
  if (regle && !regle.children.length) {
    cartes.forEach((c, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--l', c.ar.toFixed(3));
      li.style.setProperty('--c', c.lumiere);
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Aller à ${c.titre}, ${i + 1} sur ${cartes.length}`);
      b.addEventListener('click', () => {
        if (!actif) return;
        // Une fiche est ouverte : c'est elle qui ferme, voyage et rouvre.
        if (html.hasAttribute('data-fiche')) { dispatchEvent(new CustomEvent('fiche:aller', { detail: { index: i }, cancelable: true })); return; }
        scrollTo(c.y);
      });
      c.trait = b;
      li.append(b);
      regle.append(li);
    });
  }
  let g = null;
  let depart = 0, voyage = 0, plage = 1, plongee = 1, origine = 0, queue = 0;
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
    // En portrait, le texte du bas occupe toute la largeur : le ruban doit
    // tenir, legendes comprises et au plus fort de son grossissement, dans
    // la bande libre entre l'en-tete et ce texte. On la mesure, comme le
    // hero mesure ses lignes. En paysage, le cote droit est libre : les
    // grandes cartes y passent sans rien couvrir.
    // Le ruban est pose sur un sol : sous chaque carte, son reflet, haut
    // comme REFLET fois la carte. Carte et reflet doivent tenir dans la
    // bande libre entre l'en-tete et le nom — mesuree, comme le hero
    // mesure ses lignes. En portrait, le nom prend toute la largeur : la
    // bande se mesure au plus fort du grossissement ; en paysage, le nom
    // est a gauche, la ou les cartes sont encore presque de face.
    const [tete, pied] = textes;
    const haut = tete.offsetTop + tete.offsetHeight + 14;
    const bas = pied.offsetTop - 14;
    const k = g.portrait ? echelleMax(g) : 1.15;
    g.hc = Math.max(64, Math.min(g.hc, (bas - haut) / (k * (1 + REFLET))));
    root.style.setProperty('--ruban-haut', `${haut.toFixed(0)}px`);
    root.style.setProperty('--ruban-bas', `${bas.toFixed(0)}px`);
    g.gap = g.hc * 0.075;
    g.cy = haut + (g.hc * k) / 2 + Math.max(0, (bas - haut) - g.hc * (1 + REFLET) * k) / 2;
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
    plongee = H * PLONGEE;
    html.style.setProperty('--plongee', `${plongee.toFixed(0)}px`);
    root.style.setProperty('--ruban-course', `${(H * COURSE).toFixed(0)}px`);
    // La section commence en meme temps que le hero — elle remonte de
    // toute sa hauteur, mesuree (sur un petit ecran le hero est plus haut
    // qu'un ecran) — et dure cette hauteur, un ecran et la course. Sa vue
    // est ainsi collee des le premier pixel, sans bascule a l'arrivee.
    const heroH = hero.offsetHeight;
    queue = H * QUEUE;
    root.style.marginTop = `-${heroH}px`;
    root.style.height = `${(heroH + H + H * COURSE + queue).toFixed(0)}px`;
    // La pause de la fin : la section suivante (la ronde) remonte d'autant
    // et se forme par-dessus le dernier travail, qui ne bouge plus.
    html.style.setProperty('--ruban-queue', `${queue.toFixed(0)}px`);
    // Tout le defilement, du haut du hero a la fin de la course, fait
    // avancer le ruban : il bouge deja pendant qu'on y entre.
    origine = hero.getBoundingClientRect().top + scrollY;
    const finPage = root.getBoundingClientRect().top + scrollY + root.offsetHeight - queue - H;
    plage = Math.max(1, finPage - origine);

    // L'abscisse du ruban qui se projette au point de mire : c'est la
    // qu'une carte est nommee, eclairee, et la que la regle amene.
    uMire = 0;
    for (let u = -g.W; u < g.n + 4 * g.W; u += 2) {
      sur(g, u, p);
      if (g.W / 2 + p.x * g.P / (g.P - p.z) >= g.W * MIRE) { uMire = u; break; }
    }
    // A l'entree, le premier travail est au point de mire ; a la fin, le
    // dernier. Chaque travail y passe donc. Avant, le ruban partait du
    // bord gauche et finissait au bord droit : les trois premiers comme
    // les deux derniers n'etaient jamais nommes. Pendant la traversee,
    // le ruban avance deja — le premier travail arrive par la droite.
    const dern = cartes[cartes.length - 1];
    const entree = cartes[0].c - uMire, fin = dern.c - uMire;
    voyage = Math.max(0, (fin - entree) * plage / Math.max(1, plage - plongee));
    depart = entree - voyage * plongee / plage;
    // Ou la page doit etre pour que chaque carte soit au point de mire.
    for (const c of cartes) c.y = origine + clamp(voyage ? plage * (c.c - uMire - depart) / voyage : plage, plongee, plage);

    situePastille();

    habille();
  }

  /**
   * Le mur prend le visuel du travail qu'on regarde. Les deux calques se
   * relaient : celui qui arrive se charge derriere, puis on echange les
   * opacites — un fondu ne coute rien, un changement d'image redessine.
   */
  function habilleLeMur(c) {
    if (!murs.length || !c?.mur) return;
    const entrant = murs[1 - murActif], sortant = murs[murActif];
    if (sortant.hasAttribute('data-vif') && sortant.querySelector('img').getAttribute('src') === c.mur) return;
    const img = entrant.querySelector('img');
    if (img.getAttribute('src') !== c.mur) img.src = c.mur;
    entrant.style.setProperty('--teinte', c.lumiere);
    entrant.setAttribute('data-vif', '');
    const change = sortant.hasAttribute('data-vif');
    sortant.removeAttribute('data-vif');
    murActif = 1 - murActif;
    // La couleur qui arrive balaie le mur depuis la droite, dans le sens
    // du travail : l'animation est relancee a chaque changement.
    // Pas plus d'une vague par demi-seconde : quand les cartes defilent
    // vite, les vagues se chevauchaient.
    const now = performance.now();
    if (vague && change && now - vagueT > 500) {
      vagueT = now;
      vague.style.setProperty('--teinte', c.lumiere);
      vague.removeAttribute('data-passe');
      void vague.offsetWidth;
      vague.setAttribute('data-passe', '');
    }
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
    // La lumiere : le travail vise est eclaire, les voisins reculent.
    focus?.el.removeAttribute('data-vise');
    c.el.setAttribute('data-vise', '');
    if (lueur) {
      // Sa couleur rayonne sur le mur derriere lui. Deux calques se
      // relaient en fondu : la lueur ne s'eteint jamais entre deux
      // travaux — eteinte puis rallumee, elle clignotait quand les
      // cartes defilaient vite, a l'arrivee surtout.
      const entrant = lueur.children[1 - lueurActif], sortant = lueur.children[lueurActif];
      entrant.style.setProperty('--lueur', c.lumiere);
      entrant.setAttribute('data-vif', '');
      sortant.removeAttribute('data-vif');
      lueurActif = 1 - lueurActif;
    }
    focus?.trait?.removeAttribute('aria-current');
    c.trait?.setAttribute('aria-current', 'true');
    focus = c;
    habille();
    if (projet) roule(projet, c.titre);
    if (detail) detail.textContent = c.detail;
    if (compte) compte.innerHTML = `<b>${String(cartes.indexOf(c) + 1).padStart(2, '0')}</b>\u2009/\u2009${cartes.length}`;
    // Un site en ligne se visite : le lien prend son adresse et son nom.
    if (lien) {
      lien.hidden = !c.lien;
      if (c.lien) { lien.href = c.lien; lien.setAttribute('aria-label', `Voir le site ${c.titre}`); }
    }
    if (ficheBtn) ficheBtn.setAttribute('aria-label', `La fiche de ${c.titre}`);
  }

  /* ── Une image ────────────────────────────────────────────────── */
  function dessine(y, dt) {
    const W = g.W, H = g.H;

    const d = clamp(y / plongee, 0, 1);
    if (d <= 0) {
      vue.toggleAttribute('data-ferme', true);
      html.dataset.plongee = 'dehors';
      if (zoome) { scene.style.removeProperty('transform'); scene.style.removeProperty('opacity'); zoome = false; }
      if (gonflee) { noyaux.forEach((n, i) => n.setAttribute('r', rayons0[i])); gonflee = false; }
      situePastille();   // elle a pu changer : l'ouverture la dessine, la main l'ouvre
      anime();           // dehors, aucune presentation ne tourne
      return;
    }

    /* La traversee ------------------------------------------------
     * Une seule matiere, un seul mouvement, des le premier pixel :
     *   elle gonfle   ses propres noyaux grossissent jusqu'a remplir la
     *                 cage — c'est son bord a elle, celui du filtre de
     *                 fusion, pas un voile pose dessus — pendant que la
     *                 camera avance deja vers la pastille ;
     *   elle s'ouvre  un jour s'ouvre en son centre, a la forme de la
     *                 cage, et decouvre le monde ; autour, la matiere
     *                 vit toujours ; la paroi se voit de l'interieur ;
     *   elle avale    la capsule prend de l'avance et couvre l'ecran,
     *                 pendant que le hero s'efface derriere.
     * Avant : un voile plat se repandait sous le noyau net avec un bord
     * flou, puis se perforait — deux textures, une tache, et 160 px de
     * defilement ou rien ne bougeait.                                  */
    // Chaque plongee part de la pastille telle qu'elle est a cet instant :
    // les polices, l'ouverture et la main ont pu la deplacer depuis.
    if (!zoome) situePastille();
    const gonfle = smooth(0, 0.24, d);
    const z = lerpLog(1, ZOOM, smooth(0, 0.78, d));
    const jour = smooth(0.2, 0.56, d);
    const c = smooth(0.56, 1, d);
    const pr = pill0;
    const pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2;
    const Hf = H * 1.3, Wf = W + H * 1.3;
    const pw = pr.width * z, ph = pr.height * z;
    // Le jour a la forme de la cage et grandit jusqu'a elle ; puis la
    // capsule, elle, grandit jusqu'a l'ecran.
    const jw = Math.max(2, pw * jour), jh = Math.max(1, ph * jour);
    const cap = {
      x: lerp(pcx, W / 2, c),
      y: lerp(pcy, H / 2, c),
      w: lerpLog(jw, Math.max(jw, Wf), c),
      h: lerpLog(jh, Math.max(jh, Hf), c),
    };
    const dedans = c >= 1 || couvre(cap, W, H);
    html.dataset.plongee = dedans ? 'dedans' : 'bord';

    // La matiere gonfle dans le repere de son dessin : ses noyaux
    // grossissent, le filtre les fond, la cage les coupe.
    for (let i = 0; i < noyaux.length; i++) noyaux[i].setAttribute('r', (rayons0[i] * (1 + gonfle * GONFLE)).toFixed(1));
    gonflee = true;
    // Tant qu'elle n'est pas ouverte, il n'y a rien a voir du monde.
    vue.toggleAttribute('data-ferme', jour <= 0);

    // Le hero, vu de plus pres. L'origine est le centre de la pastille :
    // c'est vers elle qu'on avance.
    if (!zoome) { scene.style.transformOrigin = `${pcx.toFixed(1)}px ${pcy.toFixed(1)}px`; zoome = true; }
    scene.style.transform = `scale(${z.toFixed(4)})`;
    scene.style.opacity = (1 - smooth(0.6, 0.9, d)).toFixed(3);

    // Le jour, puis la capsule, decoupent ce qu'on voit du monde : tant
    // qu'elle n'a pas couvert l'ecran, on ne voit le ruban qu'au travers.
    if (dedans) {
      vue.style.clipPath = 'none';
    } else {
      const t2 = cap.y - cap.h / 2, l2 = cap.x - cap.w / 2;
      vue.style.clipPath = `inset(${t2.toFixed(1)}px ${(W - l2 - cap.w).toFixed(1)}px ${(H - t2 - cap.h).toFixed(1)}px ${l2.toFixed(1)}px round ${(cap.h / 2).toFixed(1)}px)`;
    }
    paroi.style.width = `${cap.w.toFixed(1)}px`;
    paroi.style.height = `${cap.h.toFixed(1)}px`;
    paroi.style.transform = `translate(${(cap.x - cap.w / 2).toFixed(1)}px, ${(cap.y - cap.h / 2).toFixed(1)}px)`;
    // La paroi apparait quand le jour atteint les bords de la cage, et
    // s'efface une fois l'ecran couvert.
    paroi.style.opacity = (smooth(0.4, 0.58, d) * (1 - smooth(0.8, 0.97, d))).toFixed(3);
    // Le monde est plus loin que la paroi : il grandit moins vite.
    monde.style.transform = c < 1 ? `scale(${lerp(0.72, 1, smooth(0.2, 1, d)).toFixed(4)})` : '';
    const lu = smooth(0.7, 0.97, d);
    // A la fin, pendant que la ronde arrive par-dessus, les textes
    // s'effacent les premiers : il ne reste que les cartes qui filent.
    const sortie = queue ? clamp((y - plage) / (queue * 0.4), 0, 1) : 0;
    const op = Math.min(lu, 1 - sortie);
    for (const el of textes) el.style.opacity = op < 1 ? op.toFixed(3) : '';

    /* Le ruban ----------------------------------------------------- */
    // Rien ne sert de replacer seize cartes si ni le defilement ni la
    // main n'ont bouge : la scene est alors immobile, et la boucle ne
    // fait plus que respirer la matiere du menu.
    // Au-dela de la course, le ruban continue de filer vers la gauche :
    // ses derniers travaux sortent pendant que la ronde se forme.
    const s = depart + voyage * clamp(y / plage, 0, 1 + queue / plage);
    if (sRendu !== null && Math.abs(s - sRendu) < 0.02) { anime(); remueMatiere(dt); return; }
    sRendu = s;

    const P = g.P;
    const mire = W * MIRE;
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
        // A l'ecran, sa presentation prend de l'avance : l'en-tete du
        // fichier seulement, pour partir sans attendre quand on la vise.
        // La source d'abord, le preload ensuite : relever le preload sur un
        // element qui n'a encore que ses <source> relance la premiere, la
        // grande, avant qu'on ait choisi la petite.
        if (vu && c.video && !c.video.getAttribute('src')) { c.video.src = source(c); c.video.preload = 'metadata'; }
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
    anime();
    // La lumiere suit le travail vise avec un temps de retard : elle
    // glisse d'une carte a l'autre. Lissee ici, pas par une transition —
    // relancee a chaque image, une transition coutait plus que le mouvement.
    if (lueur && focus) {
      lueurX = lueurX === null ? focus.sx : lueurX + (focus.sx - lueurX) * ease(dt, 0.14);
      lueur.style.transform = `translate3d(${lueurX.toFixed(1)}px, ${g.cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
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

  // Une autre section peut demander un travail par son nom : le bloc
  // « Ce que je fais » mene au premier travail de chaque genre. On
  // repond en annulant l'evenement ; sans scene, le lien suit son ancre.
  const auPointe = (e) => {
    if (!actif) return;
    // Par son rang quand on le connait (deux travaux portent le meme nom).
    const i = e.detail?.index;
    const c = Number.isInteger(i) && cartes[i] ? cartes[i] : cartes.find((x) => x.titre === e.detail?.titre);
    if (!c) return;
    e.preventDefault();
    scrollTo(c.y, e.detail?.duree ?? 1.1, e.detail?.apres);
  };
  // La fiche du travail vise : un clic sur sa carte, ou sur « La fiche »
  // a cote de son nom. C'est la section des fiches qui l'ouvre ; on lui
  // dit laquelle, et d'ou — pour y rendre le focus en fermant. Pas avant
  // d'etre dedans : pendant la traversee, c'est le hero qui a la main.
  const ouvreFiche = (depuis) => {
    if (!actif || !focus?.fiche || html.dataset.plongee !== 'dedans') return;
    dispatchEvent(new CustomEvent('fiche:ouvrir', { detail: { id: focus.fiche, depuis }, cancelable: true }));
  };
  ficheBtn?.addEventListener('click', () => ouvreFiche(ficheBtn));
  piste.addEventListener('click', (e) => {
    const el = e.target.closest('[data-carte]');
    if (!el || !focus || el !== focus.el) return;
    e.preventDefault();
    ouvreFiche(ficheBtn || el);
  });
  addEventListener('ruban:aller', auPointe);

  function demarre() {
    if (actif || env.reduced || !pill || !scene) return;
    actif = true;
    root.dataset.scene = '';
    html.dataset.ruban = '';
    mesure();
    regarde(cartes[0]);   // avant qu'une carte soit au point de mire : la premiere
    ys = scrollY - origine;
    dessine(ys, 0.016);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    addEventListener('pointermove', auPointeur, { passive: true });
    document.addEventListener('visibilitychange', demande);
    construitMenu();
    // Dans la scene, les presentations se jouent d'elles-memes : sans
    // commandes. La planche les leur rend.
    for (const c of cartes) c.video?.removeAttribute('controls');
    // La lumiere sur le travail vise, sous le ruban, au-dessus du mur.
    if (!lueur) {
      lueur = document.createElement('i');
      lueur.className = 'ruban__lueur';
      lueur.setAttribute('aria-hidden', 'true');
      lueur.append(document.createElement('i'), document.createElement('i'));
      piste.before(lueur);
    }
    // Le sol : chaque carte se reflete dessous. Le reflet est une copie
    // de l'image, retournee et estompee par la feuille de styles. Il vit
    // dans la carte — meme couche, meme transformation — et n'est jamais
    // la video : le reflet de l'affiche suffit.
    for (const c of cartes) {
      const img = c.el.querySelector('img');
      if (!img || c.reflet) continue;
      const r = document.createElement('img');
      r.className = 'carte__reflet';
      r.alt = '';
      r.setAttribute('aria-hidden', 'true');
      r.decoding = 'async';
      r.loading = 'lazy';
      r.src = img.getAttribute('src');
      c.reflet = r;
      img.parentElement.append(r);
      // Une carte qui joue : son reflet joue aussi (voir `playing`).
      if (c.video && c.video.captureStream) {
        const rv = document.createElement('video');
        rv.className = 'carte__reflet carte__reflet--video';
        rv.muted = true; rv.playsInline = true; rv.setAttribute('aria-hidden', 'true');
        c.refletVideo = rv;
        img.parentElement.append(rv);
      }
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
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    matiere = null;
    lueur?.remove(); lueur = null; lueurX = null; lueurActif = 0;
    delete root.dataset.scene;
    delete html.dataset.ruban;
    delete html.dataset.plongee;
    html.style.removeProperty('--plongee');
    html.style.removeProperty('--ruban-queue');
    root.style.removeProperty('--ruban-course');
    root.style.removeProperty('margin-top'); root.style.removeProperty('height');
    root.style.removeProperty('--ruban-haut'); root.style.removeProperty('--ruban-bas');
    for (const el of [vue, monde, fond, paroi, ...textes]) el.removeAttribute('style');
    if (vague) { vague.removeAttribute('style'); vague.removeAttribute('data-passe'); }
    scene.style.removeProperty('transform'); scene.style.removeProperty('opacity'); scene.style.removeProperty('transform-origin'); zoome = false;
    if (gonflee) { noyaux.forEach((n, i) => n.setAttribute('r', rayons0[i])); gonflee = false; }
    vue.removeAttribute('data-ferme');
    for (const c of cartes) {
      c.el.style.removeProperty('transform');
      c.el.style.removeProperty('visibility');
      if (c.video) { c.video.pause(); c.video.setAttribute('controls', ''); c.el.removeAttribute('data-joue'); }
      if (c.reflet) { c.reflet.remove(); c.reflet = null; }
      if (c.refletVideo) { c.refletVideo.srcObject?.getTracks().forEach((t) => t.stop()); c.refletVideo.remove(); c.refletVideo = null; }
      c.el.removeAttribute('data-vise');
      c.trait?.removeAttribute('aria-current');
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
