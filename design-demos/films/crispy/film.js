/* film.js — « Le menu tourne » · Mr Crispy
   30 s, 16:9, muet, en boucle. Le prototype Figma est filmé pour son carrousel (rush/ordinateur, 30 i/s, 2×, outils/tournage.py) ;
   la page est le rendu Figma à 2× (assets/page) que le film fait défiler ; le mur gris et les coups de pinceau sont ceux du site.
   Une idée : à chaque plat du carrousel, le mur derrière la fenêtre prend un coup de pinceau de sa couleur. */
(() => {
'use strict';
const { E, clamp, lerp, tw, keys, live, set } = M;
const W = innerWidth, H = innerHeight;
const DUREE = 30.0, FPS = 30;
const VW = 1920, VH = 1080, BARRE = 38;                 // l'écran du site (px CSS) et la barre de la fenêtre
const JR = D.journal, RFPS = JR.meta.fps;
const ORDRE = D.ordre, PLATS = D.plats, PAGE = D.page;
const COUL = Object.fromEntries(ORDRE.map(n => [n, PLATS[n].couleur]));
const MUR = '#D9D9D9';

// ------------------------------------------------------------------ partition (secondes) — le carrousel = rush/scenario.py, P
const T = {
  trait: [0.10, 0.45], logo: 0.45, souligne: [0.95, 0.30], versSite: [2.40, 1.00],
  curseur: 4.20, plats: [4.80, 6.00, 7.20, 8.40, 9.60], transition: 1.2,
  defile: [[11.4, 790], [12.6, 1360], [13.8, 1970], [15.0, 2640], [16.2, 3926], [18.0, 4900], [19.2, 5860], [20.4, 6640], [21.6, 7475]],
  pops: { promos: 13.25, cartes: 16.95, galerie: 21.05 },
  retour: [24.0, 0.7], menu: [24.6, 25.2, 25.8, 26.4, 27.0, 27.6], bouton: 27.9, clic: 28.35, efface: [28.85, 0.8],
};

// ------------------------------------------------------------------ outils
const PENDING = [];
// Chrome refuse parfois de décoder une grande image (EncodingError) puis y arrive : on attend son chargement et on réessaie,
// pour que l'image soit prête avant la capture (sinon une image manquerait dans le film)
async function decode(im, src) {
  for (let k = 0; k < 5; k++) {
    try { await im.decode(); return true; } catch (e) {
      if (!im.complete) await new Promise(r => { im.onload = im.onerror = () => r(); });
      await new Promise(r => setTimeout(r, 40 * (k + 1)));
    }
  }
  console.error('image introuvable : ' + src); return false;
}

const $ = (tag, cls, parent, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); (parent || document.body).appendChild(e); return e; };
const img = (src, parent, css) => { const i = $('img', null, parent, css); i.src = src; PENDING.push(decode(i, src)); return i; };
const precharge = src => PENDING.push(new Promise(r => { const i = new Image(); i.onload = () => i.decode().catch(() => {}).then(r); i.onerror = r; i.src = src; }));
const sstep = (a, b, t) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const bez = E.bezier;
const AVANCE = bez(.65, 0, .18, 1), GLISSE = E.sine.inOut;
const px = v => v + 'px';

// ------------------------------------------------------------------ la scène : le mur, sa peinture, la fenêtre, la fin, les balais
const stage = $('div', null, document.body); stage.id = 'stage'; Object.assign(stage.style, { width: px(W), height: px(H) });
const peinture = $('div', 'calque', stage);
const app = $('div', 'calque', stage);
const vol = $('div', 'calque', stage);
const fin = $('div', 'calque', stage, { width: px(W), height: px(H) });
const balais = $('div', 'calque', stage, { width: px(W), height: px(H) });

// un coup de pinceau du site, teinté, qui se peint d'un bout à l'autre
D.pinceaux.forEach(p => precharge(`assets/pinceaux/${p.nom}.png`));
function trait(parent, nom, couleur, { l, x, y, rot = 0, sens = 1, z = 0 }) {
  const P = D.pinceaux.find(p => p.nom === nom), h = l * P.h / P.l;
  const e = $('div', 'trait', parent, { width: px(l), height: px(h), background: couleur, zIndex: z, visibility: 'hidden' });
  return {
    e, l, h,
    peint(p, dx = 0, dy = 0, echelle = 1) {
      if (p <= 0) { e.style.visibility = 'hidden'; return; }
      const q = lerp(-8, 108, p);
      e.style.webkitMaskImage = `url(assets/pinceaux/${nom}.png), linear-gradient(${sens > 0 ? 90 : 270}deg, #000 ${q - 8}%, transparent ${q}%)`;
      set(e, { x: x - l / 2 + dx, y: y - h / 2 + dy, rot, scale: echelle, o: 1 });
    },
  };
}

// ---- l'ouverture : un trait blanc, le logo qui s'y imprime, un trait jaune dessous
const TRAIT0 = trait(peinture, 'p3', '#FFFFFF', { l: 1650, x: W / 2, y: H / 2 + 10, rot: -3 });
const SOUL = trait(peinture, 'p2', COUL.burger, { l: 860, x: W / 2 + 30, y: H / 2 + 205, rot: -2 });
const LOGO_L = 880, LOGO_H = LOGO_L * D.logo[1] / D.logo[0];
const logo = img('assets/logo.png', vol, { width: px(LOGO_L), height: px(LOGO_H), position: 'absolute', transformOrigin: '50% 50%' });

// ---- à chaque plat, le mur prend un coup de pinceau de sa couleur (derrière la fenêtre)
const MURS = [
  trait(peinture, 'p3', COUL.pizza, { l: 2500, x: W / 2 - 120, y: H / 2 - 360, rot: -9 }),
  trait(peinture, 'p5', COUL.frites, { l: 2300, x: W / 2 + 160, y: H / 2 + 380, rot: 6, sens: -1 }),
  trait(peinture, 'p2', COUL.chawarma, { l: 2400, x: W / 2, y: H / 2 - 430, rot: 4 }),
  trait(peinture, 'p3', COUL.smoothie, { l: 2500, x: W / 2 - 60, y: H / 2 + 440, rot: -5, sens: -1 }),
  trait(peinture, 'p5', COUL.jus, { l: 2600, x: W / 2 + 40, y: H / 2 - 20, rot: 12 }),
];

// ---- la fenêtre : barre, écran ; dans l'écran, la page qui défile (accueil = le rush, puis les tuiles du rendu à 2×)
const ombre = $('div', null, app, { position: 'absolute', left: 0, top: px(-BARRE), width: px(VW), height: px(VH + BARRE), borderRadius: '16px',
  boxShadow: '0 60px 110px -30px rgba(0,0,0,.35), 0 16px 34px -12px rgba(0,0,0,.22)' });
const barre = $('div', 'barre', app, { top: px(-BARRE), width: px(VW), height: px(BARRE), borderRadius: '16px 16px 0 0' });
const points = $('div', 'points', barre); ['#E8836B', '#E9BD62', '#93C566'].forEach(c => $('i', null, points, { background: c }));
$('div', 'onglet', barre).textContent = 'Mr Crispy';
const ecran = $('div', 'ecran', app, { width: px(VW), height: px(VH), borderRadius: '0 0 16px 16px' });
const pageL = $('div', 'calque', ecran);
PAGE.tuiles.forEach((h, k) => { if (k > 0) img(`assets/page/tuile-${k}.jpg`, pageL, { position: 'absolute', left: 0, top: px(k * 1080), width: px(VW), height: px(h) }); });
const IMS = [0, 1].map(() => $('img', null, pageL, { position: 'absolute', left: 0, top: 0, width: px(VW), height: px(VH), visibility: 'hidden' }));
let montree = -1, active = 0;
const chemin = i => `rush/ordinateur/i_${String(i).padStart(5, '0')}.jpg`;
async function imageSite(i) {
  if (i === montree) return;
  const im = IMS[1 - active]; im.src = chemin(i);
  await decode(im, chemin(i));
  im.style.visibility = 'inherit'; IMS[active].style.visibility = 'hidden'; active = 1 - active; montree = i;
}
// les éléments qui se soulèvent de la page : posés exactement sur leur place, puis soulevés
const ELEMENTS = {};
for (const g of ['promos', 'cartes', 'galerie']) {
  ELEMENTS[g] = PAGE[g].map(([x, y, w, h], k) => {
    const e = img(`assets/page/el/${g}-${k}.jpg`, pageL, { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(h),
      transformOrigin: '50% 50%', visibility: 'hidden', borderRadius: g === 'cartes' ? '14px' : '0' });
    return { e, x, y, w, h, k };
  });
}

// ---- la fin : le grand logo, les six plats autour, « Commandez »
const finLogo = img('assets/logo.png', fin, { width: px(LOGO_L), height: px(LOGO_H), position: 'absolute', transformOrigin: '50% 50%', visibility: 'hidden' });
const ANGLES = [-150, -90, -30, 30, 90, 150];
const MENU = ORDRE.map((nom, k) => {
  const a = ANGLES[k] * Math.PI / 180, cx = W / 2 + Math.cos(a) * 690, cy = H / 2 + Math.sin(a) * 345;
  const hauteur = nom === 'jus' ? 340 : 280, l = hauteur * PLATS[nom].l / PLATS[nom].h;
  const tache = trait(fin, 'p4', COUL[nom], { l: Math.max(l, hauteur) * 1.05, x: cx, y: cy + 8, rot: k * 47 % 360 });
  const e = img(`assets/plats/${nom}.png`, fin, { width: px(l), height: px(hauteur), position: 'absolute', transformOrigin: '50% 60%', visibility: 'hidden' });
  return { nom, e, tache, cx, cy, l, hauteur, k };
});
const BOUTON_L = 360, BOUTON_H = BOUTON_L * 92 / 516;
const bouton = img('assets/commandez.png', fin, { width: px(BOUTON_L), height: px(BOUTON_H), position: 'absolute', transformOrigin: '50% 50%', visibility: 'hidden' });

// ---- les balais : le blanc qui ramène le mur (24 s), le gris qui efface tout (28,9 s) — la bande de l'accueil, immense.
// La bande est en diagonale et courbe : la coupe entre ce qui est avant et après elle suit sa ligne centrale (mesurée).
const BALAI_L = 2400, BALAI_H = BALAI_L * 2304 / 2915;
const CENTRE_BANDE = [[0, .609], [.25, .496], [.5, .370], [.75, .308], [1, .279]];
const balaiBlanc = trait(balais, 'bande', '#FFFFFF', { l: BALAI_L, x: 0, y: H / 2 });
const balaiGris = trait(balais, 'bande', MUR, { l: BALAI_L, x: 0, y: H / 2 });
const xBalai = p => lerp(-.45 * BALAI_L, W + .52 * BALAI_L, p);       // le centre de la bande, de hors-champ à gauche à hors-champ à droite
function ligneBande(xb) {
  // points de la ligne centrale dans le cadre, de y = −40 à H + 40
  const top = H / 2 - BALAI_H / 2, pts = [];
  for (let y = -40; y <= H + 40; y += (H + 80) / 6) {
    const fy = clamp((y - top) / BALAI_H); let c = CENTRE_BANDE[0][1];
    for (let k = 1; k < CENTRE_BANDE.length; k++) if (fy <= CENTRE_BANDE[k][0]) { const [a0, c0] = CENTRE_BANDE[k - 1], [a1, c1] = CENTRE_BANDE[k]; c = lerp(c0, c1, (fy - a0) / (a1 - a0)); break; }
    pts.push([xb - BALAI_L / 2 + c * BALAI_L, y]);
  }
  return pts;
}
const avant = pts => `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')},${W + 40}px ${H + 40}px,${W + 40}px -40px)`;   // à droite de la ligne
const apres = pts => `polygon(-40px -40px,${pts.map(([x, y]) => `${x}px ${y}px`).join(',')},-40px ${H + 40}px)`;                // à gauche

// ---- curseur
const FLECHE = '<svg width="30" height="36" viewBox="0 0 34 40" style="overflow:visible;display:block"><path d="M3 2 L3 31 L10.5 24.2 L15.6 36 L21 33.6 L16 22.2 L26 22.2 Z" fill="#fff" stroke="#111" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,.3))"/></svg>';
const cur = $('div', 'calque', stage, { zIndex: 20 });
const onde = $('div', 'calque', cur, { width: '70px', height: '70px', marginLeft: '-35px', marginTop: '-35px', borderRadius: '50%', border: '3px solid #111' });
const corps = $('div', 'calque', cur); corps.innerHTML = FLECHE; corps.style.transformOrigin = '3px 2px';

// ------------------------------------------------------------------ la caméra : des boîtes à montrer (px CSS de l'écran du site)
const V = (x, y, l, h, mode = 'contain') => ({ cx: x + l / 2, cy: y + h / 2, k: mode === 'cover' ? Math.max(W / l, H / h) : Math.min(W / l, H / h) });
const LARGE = V(-210, -BARRE - 140, VW + 420, VH + BARRE + 280);
const PLEIN = V(0, 0, VW, VH, 'cover');
const NAISSANCE = { cx: 228, cy: 100, k: 0.06 };          // la fenêtre naît derrière son logo
const CAM = [
  [0.00, NAISSANCE], [T.versSite[0], NAISSANCE],
  [T.versSite[0] + T.versSite[1], LARGE, bez(.55, 0, .2, 1)],
  [4.70, V(-170, -BARRE - 110, VW + 340, VH + BARRE + 220), GLISSE],
  [5.50, V(820, 110, 1110, 900), AVANCE], [6.15, V(840, 130, 1070, 870), GLISSE],          // la pizza, de près
  [6.75, LARGE, AVANCE], [7.30, V(-190, -BARRE - 125, VW + 380, VH + BARRE + 250), GLISSE], // les frites : le mur peint
  [7.95, V(760, 100, 1160, 950), AVANCE], [8.50, V(780, 120, 1120, 920), GLISSE],          // le chawarma
  [9.15, LARGE, AVANCE], [9.70, V(-190, -BARRE - 125, VW + 380, VH + BARRE + 250), GLISSE],  // le smoothie
  [10.35, V(900, 140, 1010, 890), AVANCE], [11.00, V(915, 155, 980, 860), GLISSE],          // le jus
  [11.75, PLEIN, AVANCE],                                                                    // dans la page
  [13.15, V(30, 20, VW - 60, VH - 40), GLISSE], [13.55, V(150, 300, 1620, 480), AVANCE],     // les promos se soulèvent
  [14.10, V(170, 310, 1580, 470), GLISSE], [14.35, PLEIN, AVANCE],
  [15.45, V(10, 10, VW - 20, VH - 20), GLISSE], [15.90, V(560, 150, 820, 600), AVANCE],      // le livreur
  [16.25, V(600, 170, 760, 560), GLISSE], [16.70, PLEIN, AVANCE],
  [17.00, V(150, 40, 1620, 1000), AVANCE], [17.90, V(170, 50, 1580, 980), GLISSE],          // le menu
  [18.30, PLEIN, AVANCE], [21.10, V(30, 20, VW - 60, VH - 40), GLISSE],
  [21.45, V(0, 330, VW, 600), AVANCE], [21.85, PLEIN, AVANCE],                               // la galerie
  [22.40, V(10, 10, VW - 20, VH - 20), GLISSE],
  // le grand logo du pied devient celui de la fin : la caméra le cadre à sa taille et à sa place exactes (encre 385 px → 842 px,
  // centrée sur 959, 510), le balai blanc n'a plus qu'à remplacer la page autour de lui
  [23.10, V(10, 10, VW - 20, VH - 20), GLISSE],
  [T.retour[0], { cx: 329 - (959 - W / 2) / 2.187, cy: (8089 - 7475) - (510 - H / 2) / 2.187, k: 2.187 }, bez(.6, 0, .25, 1)],
];
function camAt(t) {
  let c = CAM[0][1];
  for (let i = 1; i < CAM.length; i++) {
    const [t0, a] = CAM[i - 1], [t1, b, e = GLISSE] = CAM[i];
    if (t <= t0) break;
    const p = e(clamp((t - t0) / (t1 - t0)));
    c = { cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), p)) };
  }
  const vie = 1 - sstep(T.retour[0] - .6, T.retour[0] - .1, t);
  return { cx: c.cx + vie * live(t, 3, 6.3) / c.k, cy: c.cy + vie * live(t, 2.4, 5.1, 1) / c.k, k: c.k * (1 + vie * .005 * Math.sin(t * .9)) };
}
const versCadre = (c, x, y) => [W / 2 + (x - c.cx) * c.k, H / 2 + (y - c.cy) * c.k];

// ------------------------------------------------------------------ le défilement de la page (px du rendu à 1×)
function defile(t) {
  let s = 0;
  for (const [t0, cible] of T.defile) { if (t < t0) break; s = lerp(s, cible, E.power3.inOut(clamp((t - t0) / .6))); }
  return s;
}

// ------------------------------------------------------------------ rendu d'une image
const IDX = t => Math.max(0, Math.min(JR.n - 1, Math.round(t * RFPS)));
const FIN0 = T.retour[0];                                 // la fin apparaît derrière le balai blanc, qui la découvre

function renderOuverture(t) {
  TRAIT0.peint(sstep(T.trait[0], T.trait[0] + T.trait[1], t));
  SOUL.peint(E.power2.out(clamp((t - T.souligne[0]) / T.souligne[1])));
  // le logo s'imprime dans le trait, respire, puis rejoint la barre du site qui naît autour de lui
  const [v0, vd] = T.versSite, c = camAt(t);
  const [nx, ny] = versCadre(c, 161 + 67.5, 70 + 30);       // le logo de la barre du site, vu dans le cadre
  const p = E.power3.inOut(clamp((t - v0) / vd));
  const arrive = tw(t, T.logo, .32, 1.35, 1, E.expo.out), respire = 1 + .025 * sstep(1.2, 2.4, t);
  const x = lerp(W / 2, nx, p), y = lerp(H / 2 - 20, ny, p), l = lerp(LOGO_L * arrive * respire, 135 * c.k, p);
  const o = t < T.logo ? 0 : 1 - sstep(v0 + vd - .12, v0 + vd, t);
  set(logo, { x: x - LOGO_L / 2, y: y - LOGO_H / 2, scale: l / LOGO_L, rot: lerp(tw(t, T.logo, .32, -8, -3, E.expo.out), 0, p), o });
}

function renderMur(t) {
  T.plats.forEach((tc, k) => MURS[k].peint(sstep(tc + .05, tc + .55, t)));
  peinture.style.visibility = t >= 12.2 ? 'hidden' : 'inherit';
}

function renderApp(t, c) {
  app.style.transform = `translate(${W / 2}px,${H / 2}px) scale(${c.k}) translate(${-c.cx}px,${-c.cy}px)`;
  app.style.visibility = t < T.versSite[0] || t >= T.retour[0] + T.retour[1] ? 'hidden' : 'inherit';
  pageL.style.transform = `translate3d(0,${-defile(t)}px,0)`;
  ombre.style.opacity = barre.style.opacity = 1 - sstep(11.4, 11.9, t);
  // les éléments soulevés : ils grandissent sur leur place, ombre portée, puis se reposent
  const pop = (g, t0, pas, duree) => ELEMENTS[g].forEach((el, k) => {
    const a = t0 + k * pas, p = clamp((t - a) / duree);
    const haut = t > a && t < a + duree + .35 ? keys(t, [[a, 0], [a + .2, 1, E.expo.out], [a + duree, 1], [a + duree + .35, 0, E.power2.in]]) : 0;
    if (haut <= .001) { el.e.style.visibility = 'hidden'; return; }
    el.e.style.boxShadow = `0 ${24 * haut}px ${50 * haut}px -12px rgba(0,0,0,${.35 * haut})`;
    set(el.e, { scale: 1 + .07 * haut, rot: (k % 2 ? 1.5 : -1.5) * haut, y: -10 * haut, o: 1 });
  });
  pop('promos', T.pops.promos, .18, .9); pop('cartes', T.pops.cartes, .09, .7); pop('galerie', T.pops.galerie, .1, .55);
}

function renderCurseur(t, c) {
  const i = IDX(t), x = JR.x[i], y = JR.y[i];
  if (!JR.visible[i] || x == null || t >= JR.n / RFPS) { cur.style.visibility = 'hidden'; return; }
  // la fin du tournage : le curseur suit le site ; après, celui de la fin prend le relais
  const [fx, fy] = versCadre(c, x, y);
  cur.style.visibility = 'inherit';
  set(cur, { x: fx, y: fy, scale: clamp(Math.pow(c.k / .9, .35), .8, 1.2) });
  set(corps, { scale: 1 - .16 * JR.appui[i] });
  const tc = T.plats.find(tt => t >= tt && t < tt + .5);
  set(onde, { scale: tc !== undefined ? tw(t, tc, .48, .25, 1.3, E.expo.out) : 0, o: tc !== undefined ? tw(t, tc, .48, .7, 0, E.power1.in) : 0 });
}

function renderFin(t) {
  fin.style.visibility = t >= FIN0 ? 'inherit' : 'hidden';
  if (t < FIN0) return;
  // le grand logo revient au centre (la rime avec l'ouverture)
  // il est déjà là (c'est le logo du pied de page, cadré à sa taille) ; puis il respire
  set(finLogo, { x: W / 2 - LOGO_L / 2, y: H / 2 - LOGO_H / 2 - 30, scale: 1 + .015 * Math.sin((t - T.retour[0]) * 2.1) * sstep(24.7, 25.5, t), o: 1 });
  // les six plats se posent autour, un par temps, chacun sur sa tache de couleur
  MENU.forEach((m, k) => {
    const t0 = T.menu[k], p = clamp((t - t0) / .32), e = E.expo.out(p);
    m.tache.peint(sstep(t0 - .05, t0 + .25, t), live(t, 4, 5.3, k), live(t, 3, 6.1, k + 1));
    if (t < t0) { m.e.style.visibility = 'hidden'; return; }
    set(m.e, { x: m.cx - m.l / 2 + live(t, 5, 4.7, k), y: m.cy - m.hauteur / 2 + live(t, 6, 5.9, k + 2), scale: lerp(2.1, 1, e),
               rot: lerp(k % 2 ? 14 : -14, k % 2 ? 4 : -4, e), blur: lerp(12, 0, e), o: clamp(p * 6) });
  });
  // « Commandez maintenant » se pose sous le logo ; le curseur arrive et clique
  const pb = clamp((t - T.bouton) / .3);
  const presse = keys(t, [[T.clic - .02, 0], [T.clic + .06, 1, E.power2.out], [T.clic + .24, 0, E.power2.in]]);
  set(bouton, { x: W / 2 - BOUTON_L / 2, y: H / 2 + 175, scale: lerp(1.6, 1, E.expo.out(pb)) * (1 - .06 * presse), blur: lerp(8, 0, E.expo.out(pb)),
                o: t < T.bouton ? 0 : clamp(pb * 5) });
  bouton.style.filter = (presse > .01 ? `brightness(${1 - .12 * presse}) ` : '') + (pb < 1 ? `blur(${lerp(8, 0, E.expo.out(pb))}px)` : '');
  const visee = [W / 2 + 40, H / 2 + 175 + BOUTON_H / 2 + 4];
  if (t > T.bouton + .05 && t < T.efface[0] + .1) {
    const u = clamp((t - (T.bouton + .05)) / (T.clic - .02 - T.bouton - .05));
    const fx = lerp(W + 60, visee[0], E.power3.out(u)), fy = lerp(H + 80, visee[1], E.power2.out(u));
    cur.style.visibility = 'inherit'; set(cur, { x: fx, y: fy, scale: 1.1 }); set(corps, { scale: 1 - .16 * presse });
    set(onde, { scale: t > T.clic ? tw(t, T.clic, .48, .25, 1.3, E.expo.out) : 0, o: t > T.clic ? tw(t, T.clic, .48, .7, 0, E.power1.in) : 0 });
  }
}

function renderBalais(t) {
  // le blanc (24 s) : de gauche à droite ; derrière lui (à gauche de sa ligne), la fin est déjà là ; devant, la page
  const [r0, rd] = T.retour, enBlanc = t > r0 && t < r0 + rd;
  const xb = xBalai(E.power2.inOut(clamp((t - r0) / rd))), lb = ligneBande(xb);
  balaiBlanc.peint(enBlanc ? 1 : 0, xb, 0, 1);
  const coupePage = enBlanc ? avant(lb) : 'none';
  app.style.clipPath = peinture.style.clipPath = coupePage;
  // le gris (28,9 s) : de droite à gauche, il repeint tout de la couleur du mur ; derrière lui (à droite), il ne reste que le mur
  const [e0, ed] = T.efface, enGris = t > e0 && t < e0 + ed;
  const xg = xBalai(1 - E.power2.inOut(clamp((t - e0) / ed))), lg = ligneBande(xg);
  balaiGris.peint(enGris ? 1 : 0, xg, 0, 1);
  fin.style.clipPath = enBlanc ? apres(lb) : enGris ? apres(lg) : 'none';
  if (t >= e0 + ed) fin.style.visibility = 'hidden';
}

M.film({
  duration: DUREE, fps: FPS,
  ready: async () => { await imageSite(0); await Promise.all(PENDING); },
  global: async t => {
    const c = camAt(t);
    await imageSite(IDX(Math.min(t, JR.n / RFPS)));
    renderOuverture(t); renderMur(t); renderApp(t, c); renderCurseur(t, c); renderFin(t); renderBalais(t);
  },
});
})();
