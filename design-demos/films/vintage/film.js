/* film.js — « Et recommencez. » · Vintage Bénin
   Plan-séquence de 32 s, muet. Chaque image est une fonction pure du temps : window.seek(T) peint l'image T.
   Une seule partition, quatre compositions : 16:9 (paysage), 1:1 et 4:5 (carré), 9:16 (portrait, version téléphone).
   Toutes les interfaces sont les captures du site (assets/d, assets/m) ; les boîtes viennent de assets/donnees.js. */
(() => {
'use strict';
const { E, clamp, lerp, tw, keys, rng, live, set } = M;
const W = innerWidth, H = innerHeight, AR = W / H;
const FMT = AR > 1.3 ? 'paysage' : AR < 0.7 ? 'portrait' : 'carre';
const TEL = FMT === 'portrait';                 // le téléphone est l'appareil principal (version 9:16)
const H45 = FMT === 'carre' && H > 1200;        // 4:5
const DUREE = 32, FPS = 30;
const C = { ciel: '#4A8BBE', creme: '#FFF1D4', alice: '#F4FAFF', encre: '#1F1A17', cerulean: '#3E92CC', tomate: '#FC5130', carton: '#F0381F' };
const VFPS = 24, VN = 192;                      // le rush du héros : 8 s à 24 i/s

// ------------------------------------------------------------------ outils
const $ = (tag, cls, parent, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); (parent || document.body).appendChild(e); return e; };
const PENDING = [];
const img = (src, parent, css) => { const i = $('img', 'abs', parent, css);
  PENDING.push(new Promise(res => { i.onload = () => i.decode().catch(() => {}).then(res); i.onerror = () => { console.error('image introuvable : ' + src); res(); }; }));
  i.src = src; return i; };
const pos = (el, x, y, w, h) => { el.style.left = x + 'px'; el.style.top = y + 'px'; if (w != null) el.style.width = w + 'px'; if (h != null) el.style.height = h + 'px'; };
const hide = el => { el.style.visibility = 'hidden'; };
const ctr = b => [b[0] + b[2] / 2, b[1] + b[3] / 2];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, p) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(',')})`; };
const sstep = (a, b, t) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const lerpO = (a, b, p) => { const o = {}; for (const k of Object.keys(b)) o[k] = typeof b[k] === 'number' ? lerp(a[k] ?? b[k], b[k], p) : (p < .5 ? (a[k] ?? b[k]) : b[k]); return o; };
// clés d'objets : [[t, {…}, ease?], …]
function okeys(t, ks) {
  if (t <= ks[0][0]) return { ...ks[0][1] };
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [a, va] = ks[i - 1], [b, vb, e = E.power3.inOut] = ks[i]; return lerpO(va, vb, e((t - a) / (b - a))); }
  return { ...ks[ks.length - 1][1] };
}
// trajet de curseur : x en power3.out, y en power2.out (une courbe, jamais une ligne)
function trajet(t, pts) {
  let x = pts[0][1], y = pts[0][2];
  for (let i = 1; i < pts.length; i++) { const [t0, x0, y0] = pts[i - 1], [t1, x1, y1] = pts[i];
    if (t >= t0) { const p = clamp((t - t0) / (t1 - t0)); x = lerp(x0, x1, E.power3.out(p)); y = lerp(y0, y1, E.power2.out(p)); } }
  return [x, y];
}

// ------------------------------------------------------------------ partition (secondes)
const T = {
  roue: [[0.70, .28], [1.30, .24], [1.80, .22], [2.30, .22], [2.80, .30], [10.02, .30], [14.10, .30], [20.30, .30]],
  ui: 2.90, clic1: 4.05, recul: [4.12, 0.90], vers_liste: [4.78, 0.70],
  clicPuce: 6.20, plonge: [7.10, 1.15], clicCoeur: 8.75, clicPhoto: 9.35,
  fiche: [9.40, 0.70], souffle1: [9.45, 0.75], plongePrix: [10.45, 0.80], prix: [10.85, 0.95], barre: 11.85, remise: 12.05,
  recul2: [12.45, 0.60], clicCommander: 13.15, garanties: [13.30, 13.50], souffle2: [13.65, 0.50],
  encre: [14.38, 0.65], engagements: [15.15, 15.55, 15.95, 16.35, 16.75], sortieCartes: [17.55, 0.55],
  retour: [17.80, 0.70], morph: [18.60, 0.85], defile: [19.60, 1.30],
  tomate: [21.05, 0.65], flux: 21.55, clicVendre: 22.35, etapes: [22.75, 23.35, 23.95], paye: [24.60, 0.95], trait: 25.65, rembobine: 26.25,
  carton: [27.35, 0.75], aspire: 27.85, pop: 28.95, logo: 29.20, adresse: 29.60, bouton: 30.15, clicFin: 31.05,
  ciel: [31.10, 0.50], boucle: 31.60,
};
const MOTS = ['', 'économisez.', 'découvrez.', 'profitez.', 'recommencez.', 'découvrez.', 'économisez.', 'profitez.', 'recommencez.'];
const roue = t => T.roue.reduce((s, [t0, d]) => s + E.power3.out(clamp((t - t0) / d)), 0);
const PAS = 1.45;   // pas de la roue (em) : la fenêtre fait 1,25 em, les mots sont espacés de 1,45 em

// ------------------------------------------------------------------ données des captures
const DS = { d: D.d, m: D.m };
const SET = {
  d: { w: 1440, h: 900, src: 'assets/d/', haut: 89.3, statut: 0 },
  m: { w: 390, h: 844, src: 'assets/m/', haut: 78.5, statut: 47 },
};
const PRINC = TEL ? 'm' : 'd', AUTRE = TEL ? 'd' : 'm';
const NIKE = { d: 1, m: 16 };                                   // la Nike Air Max Tn dans l'ordre des cartes du catalogue
const pad = i => String(i).padStart(2, '0');
const visibles = (k, nom) => DS[k][nom].visibles || [...Array(10).keys()];
const DEF_LISTE = TEL ? 120 : 0;          // défilement du catalogue pendant la poussée (px CSS)
const defListe = t => TEL ? tw(t, T.plonge[0] - .05, 1.05, 0, DEF_LISTE, E.expo.inOut) + tw(t, T.plonge[0] + 1.0, 1.4, 0, 30, E.sine.inOut) : tw(t, T.plonge[0], 2.4, 0, 24, E.sine.inOut);
const DEF_PRIX = 330, DEF_GAR = 760;
const defFiche = t => TEL ? keys(t, [[10.3, 0], [10.9, DEF_PRIX, E.expo.inOut], [T.clicCommander + .08, DEF_PRIX], [T.clicCommander + .55, DEF_GAR, E.expo.inOut]]) : 0;

// ------------------------------------------------------------------ composition selon le format
const L = (() => {
  const plein = k => ({ set: 'd', k, cx: W / 2, cy: (450 - 89.3) * k, ry: 0, rx: 0, chrome: 0, bezel: 0 });
  if (FMT === 'paysage') return {
    plein: plein(W / 1440), chap: { set: 'd', cx: 1290, cy: 594, k: 1120 / 1440, ry: 11, rx: 3, chrome: 1, bezel: 0 },
    tel: { set: 'm', cx: 1290, cy: 552, k: 0.98, ry: 0, rx: 0, chrome: 0, bezel: 1 },
    titre: { x: 104, yc: 560, maxw: 612, s: 0.68, align: 0 }, hook: { cx: W / 2, cy: 470, maxw: 1700 },
    fan: { cx: 1300, cy: 560, s: 1.75, dx: -96, dy: 10, rot: -3 }, entree: [1, 0],
    flux: { cx: 1290, cy: 470, s: 1.55 }, vbtn: { cx: 852 + 234.9 * 1.55 / 2, cy: 470 + 168 + 82, s: 1.55 }, montant: { cx: 1290, cy: 845, fs: 150 },
    fin: { mascot: [600, 560, 640], logo: [1335, 455, 560], adresse: [1335, 590], bouton: [1335, 700, 1.9] },
  };
  if (FMT === 'carre') return {
    plein: plein(H / 800), chap: { set: 'd', cx: W / 2, cy: H45 ? 952 : 722, k: (H45 ? 980 : 960) / 1440, ry: 0, rx: 8, chrome: 1, bezel: 0 },
    tel: { set: 'm', cx: W / 2, cy: H45 ? 905 : 702, k: H45 ? 0.98 : 0.78, ry: 0, rx: 0, chrome: 0, bezel: 1 },
    titre: { x: W / 2, yt: H45 ? 168 : 86, maxw: 960, s: 0.8, align: 1 }, hook: { cx: W / 2, cy: H / 2 - 30, maxw: 1000 },
    fan: { cx: W / 2 + 110, cy: H45 ? 880 : 690, s: H45 ? 1.75 : 1.5, dx: -64, dy: H45 ? -14 : -10, rot: -3 }, entree: [0, 1],
    flux: { cx: W / 2, cy: H45 ? 780 : 600, s: 1.65 }, vbtn: { cx: W / 2, cy: H45 ? 1035 : 850, s: 1.6 }, montant: { cx: W / 2, cy: H45 ? 1150 : 940, fs: H45 ? 130 : 110 },
    fin: H45 ? { mascot: [W / 2, 470, 700], logo: [W / 2, 905, 560], adresse: [W / 2, 1035], bouton: [W / 2, 1150, 1.8] }
             : { mascot: [W / 2, 340, 560], logo: [W / 2, 700, 460], adresse: [W / 2, 850], bouton: [W / 2, 955, 1.8] },
  };
  return {   // portrait 9:16
    band: { left: -420, top: 760, w: 1920, h: 1080 }, plein: null,
    chap: { set: 'm', cx: W / 2, cy: 1045, k: 1.28, ry: 0, rx: 0, chrome: 0, bezel: 1 },
    tel: { set: 'd', cx: W / 2, cy: 1000, k: 1000 / 1440, ry: 0, rx: 0, chrome: 1, bezel: 0 },
    titre: { x: W / 2, yt: 215, maxw: 960, s: 0.62, align: 1 }, hook: { cx: W / 2, cy: 470, maxw: 1000 },
    fan: { cx: W / 2 + 60, cy: 1080, s: 2.0, dx: -34, dy: -62, rot: -2.5 }, entree: [0, 1],
    flux: { cx: W / 2, cy: 900, s: 1.75 }, vbtn: { cx: W / 2, cy: 1230, s: 1.8 }, montant: { cx: W / 2, cy: 1365, fs: 140 },
    fin: { mascot: [W / 2, 760, 820], logo: [W / 2, 1200, 620], adresse: [W / 2, 1345], bouton: [W / 2, 1480, 2.0] },
  };
})();
const RECT = p => { const S = SET[p.set]; return { ...p, sw: S.w * p.k, sh: (S.h + S.statut) * p.k, kc: p.k }; };
const CHAP = RECT(L.chap), TELP = RECT(L.tel), PLEIN = TEL ? CHAP : RECT(L.plein);
// point du viewport d'une page (px CSS) → monde, pour une pose sans inclinaison
const p2w = (pose, x, y) => { const S = SET[pose.set]; return [pose.cx + (x - S.w / 2) * pose.kc, pose.cy + (y + S.statut - (S.h + S.statut) / 2) * pose.kc]; };
const w2s = (cm, x, y) => [W / 2 + (x - cm.x) * cm.Z, H / 2 + (y - cm.y) * cm.Z];
const NUL = { Z: 1, x: W / 2, y: H / 2 };

// ------------------------------------------------------------------ la scène
const stage = document.getElementById('stage'); pos(stage, 0, 0, W, H);
const monde = $('div', 'abs', stage); monde.id = 'monde'; pos(monde, 0, 0, W, H);
const FONDS = {};
for (const [k, c] of Object.entries({ alice: C.alice, encre: C.encre, tomate: C.tomate })) FONDS[k] = $('div', 'fond', monde, { background: c });
// le motif des visuels Vintage Social : des taches organiques très pâles, pour que la dérive de la caméra se lise
const TACHES = $('div', 'abs', monde);
(() => {
  const r = rng(11), w = W * 2.4, h = H * 2.4, n = Math.round(w * h / 150000);
  let d = '';
  for (let i = 0; i < n; i++) {
    const cx = r() * w, cy = r() * h, R = 60 + r() * 190, k = 7 + Math.floor(r() * 3), pts = [];
    for (let j = 0; j < k; j++) { const a = j / k * Math.PI * 2 + r() * .4, rr = R * (.6 + r() * .55); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (.7 + r() * .5)]); }
    d += 'M' + pts.map((p, j) => { const p0 = pts[(j - 1 + k) % k], p1 = p, p2 = pts[(j + 1) % k], p3 = pts[(j + 2) % k];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      return (j === 0 ? `${p1[0].toFixed(1)},${p1[1].toFixed(1)} ` : '') + `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} `; }).join('') + 'Z ';
  }
  TACHES.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block"><path d="${d}" fill="currentColor"/></svg>`;
  pos(TACHES, -(w - W) / 2, -(h - H) / 2, w, h); TACHES.style.transformOrigin = `${w / 2}px ${h / 2}px`;
})();
// grain discret, sur les fonds seulement (jamais sur une capture)
const GRAIN = (() => { const c = document.createElement('canvas'); c.width = c.height = 384; const g = c.getContext('2d'), id = g.createImageData(384, 384), r = rng(3);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); return c.toDataURL(); })();
const grain = $('div', 'abs', monde, { backgroundImage: `url(${GRAIN})`, mixBlendMode: 'overlay', opacity: .05 }); pos(grain, 0, 0, W, H);

const cam = $('div', 'abs', stage); cam.id = 'cam'; cam.style.transformOrigin = '0 0';
const vmonde = $('div', 'abs', stage); vmonde.id = 'vmonde'; pos(vmonde, 0, 0, W, H);   // la vidéo du héros hors appareil (accroche et boucle)
const nappe = $('div', 'abs', stage); nappe.id = 'nappe';
const camHaut = $('div', 'abs', stage); camHaut.id = 'camHaut'; camHaut.style.transformOrigin = '0 0';   // le monde, au-dessus des nappes
//                                  // la matière qui gonfle et avale
const avant = $('div', 'abs', stage); avant.id = 'avant'; pos(avant, 0, 0, W, H);       // premier plan flou (la foule de pépites)
const dessus = $('div', 'abs', stage); dessus.id = 'dessus'; pos(dessus, 0, 0, W, H);   // le titre et le curseur du monde

// ------------------------------------------------------------------ la vidéo du héros
async function frame(i, tv) {
  const f = 1 + clamp(Math.floor((((tv % 8) + 8) % 8) * VFPS), 0, VN - 1);
  if (i._f !== f) { i._f = f; i.src = `assets/video/v${String(f).padStart(3, '0')}.jpg`; await i.decode().catch(() => {}); }
}
const video = (parent, x, y, w, h) => { const i = img('assets/video/v010.jpg', parent); i._f = 10; pos(i, x, y, w, h); return i; };
const VM = (() => {
  const box = $('div', 'abs', vmonde, { overflow: 'hidden', background: C.ciel }); pos(box, 0, 0, W, H);
  const inner = $('div', 'abs', box); inner.style.transformOrigin = '0 0';
  let v, fades = [];
  if (TEL) {
    v = video(inner, L.band.left, L.band.top, L.band.w, L.band.h);
    const f1 = $('div', 'abs', inner, { background: `linear-gradient(${C.ciel}, rgba(74,139,190,0))` }); pos(f1, -400, L.band.top - 2, W + 800, 110);
    const f2 = $('div', 'abs', inner, { background: `linear-gradient(rgba(74,139,190,0), ${C.ciel} 85%)` }); pos(f2, -400, L.band.top + L.band.h - 150, W + 800, 152);
    fades = [f1, f2];
  } else { const k = PLEIN.kc; v = video(inner, W / 2 - 720 * k, 0, 1440 * k, 810 * k); }
  const voile = $('div', 'abs', box, { background: 'rgb(0,0,9)' }); pos(voile, -10, -10, W + 20, H + 20);
  return { box, inner, v, voile, fades };
})();

// ------------------------------------------------------------------ l'appareil (fenêtre ou téléphone)
const APP = (() => {
  const wrap = $('div', 'abs', cam), rot = $('div', 'abs', wrap);
  const ombre = $('div', 'abs', rot, { background: 'rgba(20,45,80,.32)', filter: 'blur(46px)', borderRadius: '60px' });
  const frame = $('div', 'abs', rot);
  const chrome = $('div', 'abs', rot, { overflow: 'hidden', transformOrigin: '0 0', width: '1440px', height: '46px' });
  const screen = $('div', 'abs', rot, { overflow: 'hidden' });
  const statut = $('div', 'abs', screen, { overflow: 'hidden', transformOrigin: '0 0', background: C.encre, width: '390px', height: '47px', zIndex: 5 });
  chrome.innerHTML = `<div class="abs" style="width:1440px;height:46px;background:#fff;border-bottom:1px solid #E3ECF4">
     <div class="abs" style="left:22px;top:17px;width:12px;height:12px;border-radius:6px;background:#FF5F57"></div>
     <div class="abs" style="left:42px;top:17px;width:12px;height:12px;border-radius:6px;background:#FEBC2E"></div>
     <div class="abs" style="left:62px;top:17px;width:12px;height:12px;border-radius:6px;background:#28C840"></div>
     <div class="abs" style="left:520px;top:9px;width:400px;height:28px;border-radius:9px;background:#F1F5F9"></div>
     <svg class="abs" style="left:640px;top:15px" width="12" height="15" viewBox="0 0 12 15"><rect x="1" y="6.5" width="10" height="7.5" rx="2" fill="#7A8A99"/><path d="M3.5 6.5V4.5a2.5 2.5 0 015 0v2" stroke="#7A8A99" stroke-width="1.6" fill="none"/></svg>
     <div class="abs chrome-url" style="left:660px;top:16px">vintage-benin.shop</div></div>`;
  statut.innerHTML = `<div class="abs statut" style="left:40px;top:17px">9:41</div>
     <div class="abs" style="left:136px;top:10px;width:118px;height:33px;border-radius:17px;background:#000"></div>
     <svg class="abs" style="left:292px;top:18px" width="74" height="13" viewBox="0 0 74 13"><g fill="#fff"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="5" y="5.5" width="3" height="7.5" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y=".5" width="3" height="12.5" rx="1"/>
     <path d="M30 4.2a9 9 0 0112 0l-1.4 1.5a7 7 0 00-9.2 0z M32.6 7a5.2 5.2 0 016.8 0L36 10.6z"/><rect x="48" y="1" width="22" height="11" rx="3.2" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="50" y="3" width="16" height="7" rx="1.6"/><rect x="71" y="4.5" width="1.6" height="4" rx=".8" fill-opacity=".5"/></g></svg>`;
  const sets = {};
  for (const k of ['d', 'm']) sets[k] = $('div', 'abs', screen, { transformOrigin: '0 0', width: SET[k].w + 'px', height: (SET[k].h + SET[k].statut) + 'px', overflow: 'hidden' });
  return { wrap, rot, ombre, frame, chrome, statut, screen, sets };
})();

// ---- pages
function makePage(k, nom, opts = {}) {
  const S = SET[k], Dp = DS[k][nom], ih = Dp.__img[1], src = S.src + (opts.base || nom) + '.jpg';
  const el = $('div', 'page', APP.sets[k]); pos(el, 0, S.statut, S.w, ih);
  img(src, el, { width: S.w + 'px', height: ih + 'px' });
  const calque = $('div', 'abs', el);
  const haut = $('div', 'abs', el, { overflow: 'hidden' }); pos(haut, 0, 0, S.w, S.haut);   // en-tête épinglé
  img(src, haut, { width: S.w + 'px', height: ih + 'px' });
  const dessusP = $('div', 'abs', el);                                                        // ce qui passe au-dessus de l'en-tête
  let bas = null;
  if (opts.onglets) { bas = img('assets/m/pieces/onglets.png', el); pos(bas, 0, 0, 390, 60.8); bas._y = S.h - 60.8; }
  if (opts.achat) { bas = img('assets/m/pieces/barre-achat.png', el); pos(bas, 10.9, 0, 368.25, 120.3); bas._y = 717.7; }
  return { k, nom, el, calque, haut, dessusP, bas, D: Dp, h: ih, S };
}
function placePage(p, o) {
  const { on = true, y = 0, x = 0, op = 1, blur = 0 } = o || {};
  if (!on || op <= .001) { hide(p.el); return; }
  set(p.el, { x, y: -y, o: op, blur });
  set(p.haut, { y }); set(p.dessusP, { y });
  if (p.bas) set(p.bas, { y: y + p.bas._y });
}
const PG = { d: {}, m: {} };
for (const k of ['d', 'm']) {
  PG[k].home = makePage(k, 'home', { onglets: k === 'm' });
  PG[k].liste = makePage(k, 'femme', { onglets: k === 'm' });
  PG[k].produit = makePage(k, 'produit', { base: 'produit-sansprix', achat: k === 'm' });
  PG[k].app = makePage(k, 'app', { onglets: k === 'm' });
}

// ---- titre du site (h1) dans le héros d'un accueil, avec la même roue
function miniTitre(k) {
  const B = DS[k].home.h1, fs = k === 'd' ? 69.75 : 31, el = $('div', 'titre', PG[k].home.calque, { color: '#fff' });
  el.style.font = `800 ${fs}px/1.1 Fraunces, serif`; el.style.letterSpacing = '-0.025em'; el.style.textAlign = 'center'; el.style.width = B[2] + 'px';
  el.innerHTML = `<div class="l1"><span>Achetez, vendez</span></div><div class="l2"><div class="mots">${MOTS.map(m => `<div class="item"><span>${m ? 'et <em style="color:' + C.tomate + '">' + m + '</em>' : '&nbsp;'}</span></div>`).join('')}</div></div>`;
  pos(el, B[0], B[1] + B[3] / 2 - fs * 1.1);
  return { el, mots: el.querySelector('.mots') };
}
const MINI = { d: miniTitre('d'), m: miniTitre('m') };

// ---- le héros : vidéo, voile, puis l'interface posée pièce par pièce
const HERO = {};
for (const k of ['d', 'm']) {
  const p = PG[k].home, B = p.D, [hx, hy, hw, hh] = B.hero, R = k === 'd' ? 38.75 : 31;
  const g = $('div', 'abs', p.calque, { overflow: 'hidden', borderRadius: `0 0 ${R}px ${R}px` }); pos(g, hx, hy, hw, hh);
  const vw = k === 'd' ? 1440 : hh * 16 / 9, v = video(g, (hw - vw) / 2, 0, vw, vw * 9 / 16);
  const voile = $('div', 'abs', g, { background: 'rgb(0,0,9)', opacity: .65 }); pos(voile, 0, 0, hw, hh);
  p.calque.appendChild(MINI[k].el);
  const ui = p.S.src + 'home-ui.png';
  const piece = (box, m = 6) => {
    const [x, y, w, h] = box, wr = $('div', 'abs', p.calque, { overflow: 'hidden' }); pos(wr, x - m, y - m, w + 2 * m, h + 2 * m);
    wr.style.transformOrigin = `${w / 2 + m}px ${h / 2 + m}px`;
    img(ui, wr, { left: -(x - m) + 'px', top: -(y - m) + 'px', width: p.S.w + 'px', height: p.S.h + 'px' }); return wr;
  };
  const items = (B.confiance_items || []).filter(b => b[2] > 4);
  HERO[k] = { g, v, voile, badge: piece(B.badge), sous: piece(B.sous, 10), cta: piece(B.cta, 10), vendre: piece(B.vendre, 10), conf: items.map(b => piece(b, 6)) };
}

// ---- le catalogue : puces, grille de cartes posées une à une, cœur
const LISTE = {};
for (const k of ['d', 'm']) {
  const p = PG[k].liste, F = DS[k].femme, Ch = DS[k].chaussures, S = SET[k];
  const [px0, py0, pw, ph] = Ch.puces;
  const puces = $('div', 'abs', p.calque, { overflow: 'hidden' }); pos(puces, px0 - 4, py0 - 4, pw + 8, ph + 8);
  img(S.src + 'chaussures.jpg', puces, { left: -(px0 - 4) + 'px', top: -(py0 - 4) + 'px', width: S.w + 'px', height: Ch.__img[1] + 'px' });
  const vf = visibles(k, 'femme'), vc = visibles(k, 'chaussures');
  const gTop = Math.min(...vf.map(i => F.cartes[i][1]), ...vc.map(i => Ch.cartes[i][1])) - 6;
  const masque = $('div', 'abs', p.calque, { background: C.alice }); pos(masque, 0, gTop, S.w, 3200);
  const carte = (src, b) => { const i = img(src, p.calque); pos(i, b[0], b[1], b[2], b[3]); i.style.transformOrigin = '50% 40%'; return i; };
  const rang = (liste, B) => { const o = [...liste].sort((a, b) => (B[a][1] - B[b][1]) || (B[a][0] - B[b][0])); return liste.map(i => o.indexOf(i)); };
  const femme = vf.map(i => carte(`${S.src}pieces/femme-carte-${pad(i)}.png`, F.cartes[i])), rf = rang(vf, F.cartes);
  const chaus = vc.map(i => carte(`${S.src}pieces/chaussures-carte-${pad(i)}.png`, Ch.cartes[i])), rc = rang(vc, Ch.cartes);
  // le cœur de la carte Nike (2e carte) : il se remplit de tomate, le compteur passe de 5 à 6
  const cb = Ch.coeurs[NIKE[k]], coeur = $('div', 'abs', p.calque); pos(coeur, cb[0], cb[1], cb[2], cb[3]);
  const hs = k === 'd' ? 1 : 1;
  coeur.innerHTML = `<div class="abs" style="left:${cb[2] * .5 - 22}px;top:${cb[3] / 2 - 15}px;width:44px;height:30px;border-radius:15px;background:#fff"></div>
     <svg class="abs coeur-ic" style="left:${cb[2] * .5 - 17}px;top:${cb[3] / 2 - 8}px;transform-origin:8px 8px" width="16" height="16" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.6 6.6 4.6c2.2 0 3.7 1.3 5.4 3.3 1.7-2 3.2-3.3 5.4-3.3 3.7 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z" fill="${C.tomate}"/></svg>
     <div class="abs compteur" style="left:${cb[2] * .5 + 3}px;top:${cb[3] / 2 - 6}px">6</div>`;
  coeur.style.transformOrigin = '50% 50%';
  LISTE[k] = { p, puces, masque, femme, chaus, rf, rc, vc, coeur, ic: coeur.querySelector('.coeur-ic'), cb, nike: Ch.cartes[NIKE[k]], lien: Ch.liens[NIKE[k]], F, Ch };
}

// ---- la fiche produit : prix qui roule, ancien prix barré, pastille, garanties entourées, barre du haut
const FICHE = {};
for (const k of ['d', 'm']) {
  const p = PG[k].produit, B = p.D, cal = p.calque;
  const prix = $('div', 'abs prix', cal); pos(prix, B.prix[0], B.prix[1] - (k === 'd' ? 1.5 : 1)); if (k === 'm') prix.style.fontSize = '23.25px';
  const ancien = $('div', 'abs ancien', cal); ancien.textContent = '21 300 F'; pos(ancien, B.ancien[0], B.ancien[1] - .5);
  const trait = $('div', 'abs', cal, { background: '#3D4F5F', transformOrigin: '0 50%' }); pos(trait, B.ancien[0], B.ancien[1] + B.ancien[3] * .5, B.ancien[2] - 1, 2);
  const remise = $('div', 'abs remise', cal); remise.textContent = '−49 %'; pos(remise, B.remise[0], B.remise[1]); remise.style.transformOrigin = '50% 50%';
  const tour = (b, col) => { const s = $('div', 'abs', cal); pos(s, b[0] - 6, b[1] - 6, b[2] + 12, b[3] + 12);
    const w = b[2] + 12, h = b[3] + 12, r = 18, L0 = 2 * (w + h - 4 * r) + 2 * Math.PI * r;
    s.innerHTML = `<svg width="${w}" height="${h}" style="overflow:visible;display:block"><rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="${r}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="${L0}" stroke-dashoffset="${L0}" stroke-linecap="round"/></svg>`;
    return { s, rect: s.querySelector('rect'), L0 }; };
  const cmd = k === 'd' ? B.commander : null;
  const presse = $('div', 'abs', cal, { background: 'rgba(16,40,70,.18)', borderRadius: '14px' }); if (cmd) pos(presse, cmd[0], cmd[1], cmd[2], cmd[3]);
  // la barre du haut porte le message qui va avaler l'écran
  const S = SET[k], bh = 34;
  const barre = $('div', 'abs', p.dessusP, { background: C.encre }); pos(barre, 0, 0, S.w, bh);
  barre.innerHTML = `<div class="abs barre-texte" style="left:0;top:${k === 'd' ? 9.5 : 10}px;width:${S.w}px;text-align:center;font-size:${k === 'd' ? 15.5 : 13}px">
     <svg width="${k === 'd' ? 14 : 12}" height="${k === 'd' ? 14 : 12}" viewBox="0 0 24 24" style="vertical-align:-2px;margin-right:7px"><path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 01-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 011-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 011.6 0C14.5 3.8 17 5 19 5a1 1 0 011 1z" fill="none" stroke="${C.cerulean}" stroke-width="2"/><path d="M9 12l2 2 4-4" fill="none" stroke="${C.cerulean}" stroke-width="2"/></svg>Ton argent reste chez Vintage <b>jusqu'à la réception</b></div>`;
  FICHE[k] = { p, prix, ancien, trait, remise, g1: tour(B.garantie, '#22A06B'), g2: tour(B.argent, C.cerulean), presse, barre };
}
const PRESSE_M = $('div', 'abs', PG.m.produit.el, { background: 'rgba(0,0,0,.18)', borderRadius: '14px' });
{ const b = DS.m.produit.ecran_commander; pos(PRESSE_M, b[0], b[1], b[2], b[3]); }

// ---- la photo de la carte qui devient la photo de la fiche (objet-pont)
const PONT = {};
for (const k of ['d', 'm']) {
  const n = NIKE[k], l = DS[k].chaussures.liens[n], wr = $('div', 'abs', APP.sets[k], { overflow: 'hidden', borderRadius: '12px', transformOrigin: '0 0' }); pos(wr, 0, 0, l[2], l[3]);
  img(`${SET[k].src}pieces/chaussures-carte-${pad(n)}.png`, wr, { width: DS[k].chaussures.cartes[n][2] + 'px', height: DS[k].chaussures.cartes[n][3] + 'px' });
  PONT[k] = wr;
}

// ---- curseur (fenêtre) et doigt (téléphone)
const FLECHE = `<svg width="34" height="40" viewBox="0 0 34 40" style="overflow:visible;display:block"><path d="M3 2 L3 31 L10.5 24.2 L15.6 36 L21 33.6 L16 22.2 L26 22.2 Z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,.28))"/></svg>`;
function makeCurseur(parent, doigt, col) {
  const c = $('div', 'abs', parent, { zIndex: 50 });
  const onde = $('div', 'abs', c, { borderRadius: '50%', border: `3px solid ${col}`, width: '80px', height: '80px', marginLeft: '-40px', marginTop: '-40px' });
  const corps = $('div', 'abs', c);
  if (doigt) corps.innerHTML = '<div style="width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(255,255,255,.45);border:3px solid rgba(255,255,255,.95);box-shadow:0 4px 16px rgba(0,0,0,.28)"></div>';
  else { corps.innerHTML = FLECHE; corps.style.transformOrigin = '3px 2px'; }
  return { c, onde, corps, doigt };
}
const CUR = { d: makeCurseur(APP.sets.d, false, C.cerulean), m: makeCurseur(APP.sets.m, true, '#fff') };
const CURW = makeCurseur(dessus, TEL, TEL ? '#fff' : C.cerulean);

// ------------------------------------------------------------------ objets du monde
const PI = DS.d.pieces;
const ENG = [0, 1, 2, 3, 4].map(i => { const b = PI['engagement-' + i], w = $('div', 'abs', cam, { transformOrigin: '50% 50%' }); pos(w, 0, 0, b[2], b[3]);
  img(`assets/d/pieces/engagement-${i}.png`, w, { width: b[2] + 'px', height: b[3] + 'px', borderRadius: '16px', boxShadow: '0 22px 44px rgba(0,0,0,.42)' }); return { w, b }; });
const FLUX = (() => {
  const b = PI.vends_flux, g = $('div', 'abs', camHaut, { transformOrigin: '50% 50%' }); pos(g, 0, 0, b[2], b[3]);
  img('assets/d/pieces/vends-flux.png', g, { width: b[2] + 'px', height: b[3] + 'px', filter: 'drop-shadow(0 26px 44px rgba(110,18,0,.38))' });
  const c = PI.flux_centres.map(([x, y]) => [x - b[0], y - b[1]]);
  const ligne = $('div', 'abs', g, { background: C.tomate, transformOrigin: '0 50%', borderRadius: '2px' }); pos(ligne, c[0][0], c[0][1] - 2, c[3][0] - c[0][0], 4);
  const pastilles = [1, 2, 3].map(i => { const w = $('div', 'abs', g, { transformOrigin: '50% 50%' }); pos(w, c[i][0] - 30, c[i][1] - 30, 60, 60);
    $('div', 'abs', w, { background: 'linear-gradient(145deg,#FD6A44,#E8441E)', borderRadius: '19px', boxShadow: '0 8px 20px rgba(252,81,48,.45)', width: '60px', height: '60px' });
    img(`assets/d/pieces/etape-icone-${i}.png`, w, { left: '15px', top: '15px', width: '30px', height: '30px' }); return w; });
  const onde = $('div', 'abs', g, { border: `3px solid ${C.tomate}`, borderRadius: '22px', transformOrigin: '50% 50%' }); pos(onde, c[0][0] - 33, c[0][1] - 33, 66, 66);
  return { g, b, c, ligne, pastilles, onde };
})();
const VBTN = (() => { const b = PI.vends_btn, g = $('div', 'abs', camHaut, { transformOrigin: '50% 50%' }); pos(g, 0, 0, b[2], b[3]);
  img('assets/d/pieces/vends-btn.png', g, { width: b[2] + 'px', height: b[3] + 'px', filter: 'drop-shadow(0 12px 20px rgba(110,18,0,.32))' });
  const p = $('div', 'abs', g, { background: 'rgba(252,81,48,.22)', borderRadius: b[3] / 2 + 'px', width: b[2] + 'px', height: b[3] + 'px' }); return { g, b, p }; })();
const MONTANT = $('div', 'abs montant', camHaut); MONTANT.style.fontSize = L.montant.fs + 'px'; MONTANT.style.transformOrigin = '50% 50%';
const FIN = (() => {
  const [mx, my, mw] = L.fin.mascot, mh = mw * 620 / 800;
  const masc = img('assets/marque/mascotte-colis.png', cam); pos(masc, mx - mw / 2, my - mh / 2, mw, mh); masc.style.transformOrigin = '50% 95%';
  const sx = mw / 800, sy = mh / 620;
  const box = { x: mx - mw / 2 + 108 * sx, y: my - mh / 2 + 332 * sy, w: (752 - 108) * sx, h: (606 - 332) * sy, ouv: [mx - mw / 2 + 430 * sx, my - mh / 2 + 360 * sy] };
  const [lx, ly, lw] = L.fin.logo, lh = lw * 200 / 512;
  const logo = img('assets/marque/vintage-logo.webp', cam); pos(logo, lx - lw / 2, ly - lh / 2, lw, lh); logo.style.transformOrigin = '50% 50%';
  const adr = $('div', 'abs adresse', cam);
  const lettres = [...'vintage-benin.shop'].map(ch => { const s = $('span', '', adr); s.textContent = ch; s.style.display = 'inline-block'; return s; });
  const [bx, by, bs] = L.fin.bouton, bw = 171.4 * bs, bh = 42.1 * bs;
  const btn = $('div', 'abs', cam, { transformOrigin: '50% 50%' }); pos(btn, bx - bw / 2, by - bh / 2, bw, bh);
  img('assets/d/pieces/deballer.png', btn, { width: bw + 'px', height: bh + 'px', filter: 'drop-shadow(0 12px 22px rgba(62,146,204,.45))' });
  const bp = $('div', 'abs', btn, { background: 'rgba(16,40,70,.22)', borderRadius: bh / 2 + 'px', width: bw + 'px', height: bh + 'px' });
  return { masc, box, logo, adr, lettres, btn, bp, bx, by, bw, bh, mx, my, mw, mh };
})();
// la foule : des pépites du catalogue qui passent tout près de la caméra pendant la poussée
const FOULE = (TEL ? [[17, 'chaussures'], [47, 'femme'], [2, 'chaussures'], [48, 'femme']] : [[4, 'chaussures'], [2, 'femme'], [6, 'chaussures'], [5, 'femme']]).map(([i, c]) => { const b = DS[PRINC][c].cartes[i];
  const e = img(`${SET[PRINC].src}pieces/${c}-carte-${pad(i)}.png`, avant); pos(e, -b[2] / 2, -b[3] / 2, b[2], b[3]); e.style.transformOrigin = '50% 50%'; return { e, b }; });
// les pièces que le carton rassemble (déjà vues dans le film)
const carteP = (c, i) => [`${SET[PRINC].src}pieces/${c}-carte-${pad(i)}.png`, DS[PRINC][c].cartes[i]];
const ASPIRE = [
  carteP('chaussures', 0), ['assets/d/pieces/engagement-0.png', PI['engagement-0']], carteP('femme', TEL ? 47 : 3),
  ['assets/d/pieces/engagement-4.png', PI['engagement-4']], carteP('chaussures', TEL ? 18 : 5), carteP('femme', 1), carteP('chaussures', NIKE[PRINC]),
].map(([src, b], i) => { const e = img(src, cam); pos(e, -b[2] / 2, -b[3] / 2, b[2], b[3]); e.style.transformOrigin = '50% 50%'; return { e, b, i }; });

// ------------------------------------------------------------------ le titre (au-dessus de tout : il raconte)
const TITRE = (() => {
  const el = $('div', 'titre', dessus);
  el.innerHTML = `<div class="l1"><span><span>Achetez,</span> <span>vendez</span></span></div><div class="l2"><div class="mots">${MOTS.map(m => `<div class="item"><span>${m ? 'et <em>' + m + '</em>' : '&nbsp;'}</span></div>`).join('')}</div></div>`;
  const l1 = el.querySelector('.l1 > span'), w1 = [...l1.querySelectorAll('span')], mots = el.querySelector('.mots'), items = [...el.querySelectorAll('.item > span')], ems = [...el.querySelectorAll('em')];
  w1.forEach(w => { w.style.display = 'inline-block'; w.style.transformOrigin = '50% 60%'; });
  const trait = $('div', 'abs', el, { overflow: 'visible' });
  trait.innerHTML = `<svg width="100" height="20" viewBox="0 0 100 20" preserveAspectRatio="none" style="overflow:visible;display:block;width:100%;height:100%"><path d="M1.5 13.5 C 22 7.5, 58 5.2, 99 8.8 C 99.6 9.8, 99 10.6, 97.5 10.7 C 62 9.6, 28 11.8, 3.5 16.8 C 1 17.3, .2 14.6, 1.5 13.5 Z" fill="${C.creme}"/></svg>`;
  return { el, l1, w1, mots, items, ems, trait, path: trait.querySelector('path') };
})();
let MES = null;

// ================================================================== CAMÉRAS
function hookCam(t) {
  if (t >= T.ciel[0]) return { Z: 1.12, x: W / 2 - 52.8 + 32 * (t - DUREE), y: H / 2 };
  const p = clamp(t / 3.3);
  return { Z: lerp(1.12, 1, E.sine.inOut(p)), x: W / 2 - 52.8 * (1 - p) ** 2, y: H / 2 };
}
// cibles de poussée (dans le monde), pour la pose de l'appareil principal
const CIBLES = (() => {
  const P = CHAP, k = PRINC, B = DS[k];
  const nike = B.chaussures.cartes[NIKE[k]], pb = B.produit.prix_bloc;
  const zMax = SET[k].statut ? 2.95 / P.kc : 1.98 / P.kc;               // jamais au-delà de la densité de la capture
  const [ncx, ncy] = p2w(P, nike[0] + nike[2] / 2, nike[1] - DEF_LISTE + nike[3] / 2);
  const zN = Math.min(zMax, (TEL ? .5 : .74) * H / (nike[3] * P.kc));
  const [pcx, pcy] = p2w(P, pb[0] + Math.min(pb[2], 300) / 2, pb[1] - (TEL ? DEF_PRIX : 0) + pb[3] / 2);
  const zP = Math.min(zMax, (TEL ? .82 : .5) * W / (Math.min(pb[2], 300) * P.kc));
  const cm = B.produit.commander || [B.produit.prix_bloc[0], 0, 300, 50];
  const g2 = B.produit.argent, top = pb[1] - 60, bot = (TEL ? g2[1] - 430 : g2[1]) + g2[3] + 30;
  const [rcx, rcy] = p2w(P, pb[0] + pb[2] / 2, (top + bot) / 2);
  const zR = Math.min(zMax, .86 * H / ((bot - top) * P.kc), .8 * W / (pb[2] * P.kc + 40));
  const panneau = TEL ? { Z: 1.0, x: W / 2, y: H / 2 + 6 } : { Z: Math.max(1.05, zR), x: rcx, y: rcy };
  return { nike: { Z: zN, x: ncx, y: ncy }, prix: { Z: zP, x: pcx, y: pcy }, panneau };
})();
const CAMKEYS = [
  [3.3, NUL], [5.0, NUL], [6.75, { Z: 1.025, x: W / 2 + 10, y: H / 2 }, E.sine.inOut],
  [T.plonge[0] + T.plonge[1], CIBLES.nike, E.expo.inOut],
  [T.clicPhoto, { ...CIBLES.nike, Z: CIBLES.nike.Z * 1.04 }, E.none],
  [T.clicPhoto + .62, NUL, E.expo.inOut],
  [T.plongePrix[0], NUL],
  [T.plongePrix[0] + T.plongePrix[1], CIBLES.prix, E.expo.inOut],
  [T.recul2[0], { ...CIBLES.prix, Z: CIBLES.prix.Z * 1.03 }, E.none],
  [T.recul2[0] + T.recul2[1], CIBLES.panneau, E.expo.inOut],
  [T.souffle2[0], { ...CIBLES.panneau, Z: CIBLES.panneau.Z * 1.02, y: CIBLES.panneau.y + 12 }, E.none],
  [T.souffle2[0] + T.souffle2[1], NUL, E.expo.inOut],
  [16.70, NUL], [17.45, { Z: 1.035, x: W / 2 + 6, y: H / 2 }, E.sine.inOut], [18.2, NUL, E.sine.inOut],
  [T.tomate[0] + T.tomate[1], NUL], [25.2, { Z: 1.05, x: FMT === 'paysage' ? W / 2 - 30 : W / 2, y: H / 2 + (FMT === 'paysage' ? -10 : 20) }, E.sine.inOut],
  [27.2, NUL, E.sine.inOut],
];
function camAt(t) {
  if (t < 3.3) return hookCam(t);
  const c = okeys(t, CAMKEYS);
  // la secousse de la pastille (3 images, 3 px)
  const s = t > T.remise && t < T.remise + .16 ? Math.sin((t - T.remise) * 95) * 3.2 * (1 - (t - T.remise) / .16) / c.Z : 0;
  return { Z: c.Z, x: c.x + s, y: c.y + s * .6 };
}

// ================================================================== APPAREIL
// inclinaison : seulement pendant le plan d'ensemble du catalogue et le retour
const incl = t => sstep(4.6, 5.3, t) * (1 - sstep(T.plonge[0], T.plonge[0] + .7, t)) + sstep(T.retour[0], T.retour[0] + .6, t) * (1 - sstep(T.morph[0], T.morph[0] + .3, t));
function devAt(t) {
  if (t < T.ui && !TEL) return null;
  let p;
  if (!TEL && t < T.recul[0] + T.recul[1]) p = lerpO(PLEIN, CHAP, E.expo.inOut(clamp((t - T.recul[0]) / T.recul[1])));
  else if (t < T.encre[0] + T.encre[1]) p = { ...CHAP };
  else if (t < T.retour[0]) return null;
  else if (t < T.morph[0]) {
    const q = E.expo.out(clamp((t - T.retour[0]) / T.retour[1]));
    p = { ...CHAP, cx: CHAP.cx + L.entree[0] * (1 - q) * 1300, cy: CHAP.cy + L.entree[1] * (1 - q) * (H * .9) };
  } else if (t < T.morph[0] + T.morph[1]) {
    const q = E.expo.inOut(clamp((t - T.morph[0]) / T.morph[1]));
    p = lerpO(CHAP, TELP, q); p.set = q < .5 ? PRINC : AUTRE; p.morph = q;
    p.chrome = PRINC === 'd' ? clamp(1 - q * 2) : clamp(q * 2 - 1); p.bezel = PRINC === 'm' ? clamp(1 - q * 2) : clamp(q * 2 - 1);
    p.fond = PRINC === 'd' ? (q < .5 ? 'win' : 'tel') : (q < .5 ? 'tel' : 'win');
  } else if (t < T.tomate[0] + T.tomate[1] * .95) p = { ...TELP };
  else return null;
  const f = incl(t); p.ry = (p.ry || 0) * f + live(t, .5, 7.3) * f; p.rx = (p.rx || 0) * f + live(t, .35, 9.1, 2) * f;
  // taille de l'écran : interpolée entre les deux appareils pendant la morphose
  if (p.morph == null) { const S = SET[p.set]; p.sw = S.w * p.k; p.sh = (S.h + S.statut) * p.k; p.kc = p.k; }
  else { const S = SET[p.set]; p.kc = Math.max(p.sw / S.w, p.sh / (S.h + S.statut)); }
  return p;
}

function renderDevice(t, p, cm, promises) {
  if (!p) { hide(APP.wrap); return; }
  APP.wrap.style.visibility = 'inherit';
  const k = p.kc, S = SET[p.set], sw = p.sw, sh = p.sh;
  APP.wrap.style.transform = `translate(${p.cx}px,${p.cy}px)`;
  APP.wrap.style.perspective = '2400px';
  APP.rot.style.transform = `rotateY(${p.ry}deg) rotateX(${p.rx}deg)`;
  // cadre : fenêtre (barre d'adresse blanche) ou téléphone (coque sombre)
  const chromeH = 46 * (sw / 1440) * p.chrome;
  const kb = p.morph != null ? (PRINC === 'm' ? CHAP.kc : TELP.kc) : k, bz = 12 * kb * p.bezel;
  const rTel = 46 * kb, rWin = 12 * (p.morph != null ? (PRINC === 'd' ? CHAP.kc : TELP.kc) : k);
  const fondTel = p.fond ? p.fond === 'tel' : p.set === 'm';
  const rScr = p.morph != null ? lerp(PRINC === 'd' ? rWin : rTel, PRINC === 'd' ? rTel : rWin, p.morph) : (fondTel ? rTel : rWin);
  pos(APP.screen, -sw / 2, -sh / 2, sw, sh);
  APP.screen.style.borderRadius = (fondTel || p.morph != null) ? `${rScr}px` : `0 0 ${rScr}px ${rScr}px`;
  pos(APP.frame, -sw / 2 - bz, -sh / 2 - bz - chromeH, sw + 2 * bz, sh + 2 * bz + chromeH);
  APP.frame.style.borderRadius = `${rScr + bz}px`;
  APP.frame.style.background = p.morph != null ? mix(PRINC === 'd' ? '#ffffff' : '#0E0E10', PRINC === 'd' ? '#0E0E10' : '#ffffff', p.morph) : (fondTel ? '#0E0E10' : '#ffffff');
  const cadre = Math.max(p.chrome, p.bezel, p.morph != null ? 1 : 0);
  APP.frame.style.opacity = cadre;
  pos(APP.ombre, -sw / 2 + 40, -sh / 2 + 70, sw - 80, sh + 10); APP.ombre.style.opacity = .85 * cadre;
  if (p.chrome > .01) { APP.chrome.style.visibility = 'inherit';
    APP.chrome.style.transform = `translate(${-sw / 2}px,${-sh / 2 - chromeH}px) scale(${sw / 1440})`; APP.chrome.style.opacity = p.chrome; } else hide(APP.chrome);
  // contenu : le jeu de pages de l'appareil visible, mis à l'échelle (couvrant pendant la morphose)
  for (const key of ['d', 'm']) {
    const s = APP.sets[key];
    if (key !== p.set) { hide(s); continue; }
    s.style.visibility = 'inherit';
    const ox = (sw - SET[key].w * k) / 2;
    s.style.transform = `translate(${ox}px,0) scale(${k})`;
    const bl = p.morph != null ? 10 * Math.sin(Math.PI * p.morph) : 0;
    s.style.filter = bl > .05 ? `blur(${bl / k}px)` : 'none';
  }
  if (p.set === 'm') { APP.statut.style.visibility = 'inherit'; APP.statut.style.transform = `translate(${(sw - 390 * k) / 2}px,0) scale(${k})`; } else hide(APP.statut);
  renderPages(t, p, cm, promises);
}

// ================================================================== PAGES
function renderPages(t, p, cm, promises) {
  for (const key of ['d', 'm']) for (const pg of Object.values(PG[key])) hide(pg.el);
  for (const key of ['d', 'm']) { hide(PONT[key]); hide(CUR[key].c); }
  const k = p.set, P = PG[k], S = SET[k];
  if (k === PRINC) {
    const pv = E.expo.inOut(clamp((t - T.vers_liste[0]) / T.vers_liste[1])), vh = S.h;
    if (t < T.vers_liste[0] + T.vers_liste[1]) { placePage(P.home, { y: pv * vh }); renderHero(t, k, promises, true); }
    if (t >= T.vers_liste[0] && t < T.fiche[0] + T.fiche[1]) {
      const yl = t < T.vers_liste[0] + T.vers_liste[1] ? -vh * (1 - pv) : defListe(t);
      placePage(P.liste, { y: yl }); renderListe(t, k, yl);
    }
    if (t >= T.fiche[0] && t < T.encre[0] + T.encre[1]) {
      const op = clamp((t - T.fiche[0] - .12) / .35);
      const yp = defFiche(t);
      placePage(P.produit, { y: yp, op }); renderFiche(t, k, yp);
    }
    if (t >= T.retour[0] && t < T.morph[0] + T.morph[1]) placePage(P.app, { y: 0 });
  } else {
    // l'autre appareil : son accueil défile jusqu'au bloc « Vends-le » (élan du doigt, puis inertie)
    const v = DS[k].home.vends, cible = v[1] - (k === 'm' ? 236 : 200);
    const y = cible * E.expo.out(clamp((t - T.defile[0]) / T.defile[1]));
    placePage(P.home, { y }); renderHero(t, k, promises, false);
  }
  renderCurseur(t, k, p, cm);
}

function renderHero(t, k, promises, principal) {
  const h = HERO[k];
  promises.push(frame(h.v, 0.9 + t));
  h.voile.style.opacity = principal ? lerp(.5, .65, sstep(T.ui, T.ui + .6, t)) : .65;
  const t0 = principal ? T.ui : -10;
  const pop = (el, td, from = .6) => set(el, { scale: tw(t, td, .24, from, 1, E.expo.out), o: tw(t, td, .08, 0, 1, E.none) });
  const rise = (el, td) => set(el, { y: tw(t, td, .3, 18, 0, E.expo.out), o: tw(t, td, .12, 0, 1, E.none) });
  pop(h.badge, t0 + .02, .4); rise(h.sous, t0 + .14); pop(h.cta, t0 + .26, .85); pop(h.vendre, t0 + .36, .85);
  h.conf.forEach((c, i) => rise(c, t0 + .44 + i * .05));
  if (principal && t > T.clic1 - .02) set(h.cta, { scale: keys(t, [[T.clic1 - .01, 1], [T.clic1 + .06, .95, E.power2.out], [T.clic1 + .22, 1, E.power2.out]]) });
  // le h1 du site : caché quand le grand titre le joue (accroche en 16:9 et carré), visible sinon
  const mini = MINI[k];
  const cache = principal && !TEL;
  if (cache) hide(mini.el); else { set(mini.el, { o: principal ? clamp((t - t0 - .1) / .2) : 1 }); mini.mots.style.transform = `translateY(${-roue(t) * PAS}em)`; }
  // en 9:16 l'en-tête et la barre d'onglets se posent autour de la vidéo
  if (principal && TEL) {
    set(PG.m.home.haut, { y: tw(t, t0 + .08, .4, -80, 0, E.expo.out) });
    if (PG.m.home.bas) set(PG.m.home.bas, { y: PG.m.home.bas._y + tw(t, t0 + .14, .4, 70, 0, E.expo.out) });
  }
}

function renderListe(t, k, scroll) {
  const Lk = LISTE[k];
  const cb = DS[k].chaussures.puce_chaussures, [ccx, ccy] = ctr(cb), [px0, py0] = DS[k].chaussures.puces;
  if (t >= T.clicPuce) { Lk.puces.style.visibility = 'inherit'; Lk.puces.style.clipPath = `circle(${tw(t, T.clicPuce, .34, 0, 1300, E.power2.out)}px at ${ccx - px0 + 4}px ${ccy - py0 + 4}px)`; }
  else hide(Lk.puces);
  // profondeur de champ pendant la poussée : la Nike reste nette
  const dof = sstep(T.plonge[0] + .2, T.plonge[0] + 1, t) * (1 - sstep(T.clicPhoto, T.clicPhoto + .2, t));
  Lk.femme.forEach((c, j) => { const td = T.clicPuce + .08 + Lk.rf[j] * .045, out = clamp((t - td) / .12);
    set(c, { y: -14 * E.power2.in(out), o: 1 - E.power2.in(out), scale: 1 - .04 * out }); });
  Lk.chaus.forEach((c, j) => { const td = T.clicPuce + .08 + Lk.rc[j] * .045, inn = clamp((t - td - .06) / .26);
    const nike = Lk.vc[j] === NIKE[k], morph = nike && t >= T.clicPhoto;
    set(c, { y: 22 * (1 - E.expo.out(inn)), o: morph ? 0 : E.power1.out(clamp(inn * 2.2)), scale: .94 + .06 * E.expo.out(inn), blur: nike ? 0 : 3.5 * dof }); });
  // le cœur
  if (t >= T.clicCoeur) { Lk.coeur.style.visibility = 'inherit'; set(Lk.ic, { scale: keys(t, [[T.clicCoeur, .3], [T.clicCoeur + .12, 1.45, E.expo.out], [T.clicCoeur + .32, 1, E.power2.inOut]]) }); }
  else hide(Lk.coeur);
  // la photo de la carte grandit et devient la photo de la fiche
  if (t >= T.clicPhoto && t < T.fiche[0] + T.fiche[1]) {
    const l = Lk.lien, ph = DS[k].produit.photo, q = E.expo.inOut(clamp((t - T.clicPhoto - .03) / .62));
    const s0 = 1, s1 = Math.max(ph[2] / l[2], ph[3] / l[3]) * .74;
    const x0 = l[0], y0 = l[1] - scroll + SET[k].statut, x1 = ph[0] + ph[2] / 2 - l[2] * s1 / 2, y1 = ph[1] + ph[3] / 2 - l[3] * s1 / 2 + SET[k].statut;
    set(PONT[k], { x: lerp(x0, x1, q), y: lerp(y0, y1, q), scale: lerp(s0, s1, q), o: 1 - sstep(.55, 1, q) });
  }
}

function renderFiche(t, k, scroll) {
  const F = FICHE[k];
  // le prix roule de 21 300 à 10 800
  const v = Math.round(lerp(21300, 10800, E.power3.out(clamp((t - T.prix[0]) / T.prix[1]))) / 25) * 25;
  F.prix.textContent = (t < T.prix[0] ? 21300 : v).toLocaleString('fr-FR');
  set(F.prix, { o: clamp((t - T.fiche[0] - .25) / .2) });
  set(F.ancien, { o: tw(t, T.barre - .12, .12, 0, 1, E.none), x: tw(t, T.barre - .12, .2, -6, 0, E.expo.out) });
  set(F.trait, { sx: tw(t, T.barre, .18, 0, 1, E.power2.inOut), o: t >= T.barre ? 1 : 0, origin: '0 50%' });
  const pr = clamp((t - T.remise) / .16);
  set(F.remise, { scale: t >= T.remise ? lerp(2.6, 1, E.expo.out(pr)) : 1, blur: lerp(8, 0, E.expo.out(pr)), o: t >= T.remise ? clamp(pr * 3) : 0 });
  // Commander : pression
  const prs = keys(t, [[T.clicCommander - .01, 0], [T.clicCommander + .05, 1, E.power2.out], [T.clicCommander + .25, 0, E.power2.in]]);
  if (k === 'd') set(F.presse, { o: prs }); else set(PRESSE_M, { o: prs });
  // les garanties s'entourent
  [[F.g1, T.garanties[0]], [F.g2, T.garanties[1]]].forEach(([g, td]) => { g.rect.style.strokeDashoffset = g.L0 * (1 - E.power2.inOut(clamp((t - td) / .4))); g.s.style.visibility = t >= td ? 'inherit' : 'hidden'; });
  // la barre du haut et son message
  set(F.barre, { o: 1 });
}

function renderCurseur(t, k, p, cm) {
  const c = CUR[k], B = DS[k], S = SET[k];
  const st = S.statut, cta = ctr(B.home.cta), puce = ctr(B.chaussures.puce_chaussures), cb = B.chaussures.coeurs[NIKE[k]];
  const sc0 = k === PRINC ? defListe(t) : 0, coeur = [cb[0] + cb[2] * .5 - 9, cb[1] + cb[3] / 2 - sc0];
  const lien = B.chaussures.liens[NIKE[k]], photo = [lien[0] + lien[2] * .52, lien[1] + lien[3] * .55 - sc0];
  const cmd = k === 'd' ? ctr(B.produit.commander) : ctr(B.produit.ecran_commander);
  const counter = 1 / Math.pow(cm.Z, .7);
  if (c.doigt) {
    // le doigt n'existe qu'au moment du toucher
    const taps = k === PRINC ? [[T.clic1, ...cta], [T.clicPuce, ...puce], [T.clicCoeur, ...coeur], [T.clicPhoto, ...photo], [T.clicCommander, ...cmd]] : [];
    for (const [tt, x, y] of taps) {
      if (t > tt - .2 && t < tt + .4) {
        c.c.style.visibility = 'inherit';
        set(c.c, { x, y: y + st, o: keys(t, [[tt - .2, 0], [tt - .1, 1], [tt + .22, 1], [tt + .4, 0]]), scale: counter });
        set(c.corps, { scale: keys(t, [[tt - .2, 1.3], [tt - .03, 1], [tt + .04, .82, E.power2.out], [tt + .2, 1]]) });
        set(c.onde, { scale: tw(t, tt, .42, .3, 1.5, E.expo.out), o: t > tt ? tw(t, tt, .42, .9, 0, E.power1.in) : 0 });
      }
    }
    // l'élan qui fait défiler l'accueil de l'autre appareil (version 16:9 et carré : c'est le téléphone)
    if (k === AUTRE && t > T.defile[0] - .25 && t < T.defile[0] + .45) {
      const [x, y] = trajet(t, [[T.defile[0] - .25, 205, 690], [T.defile[0] + .28, 190, 300]]);
      c.c.style.visibility = 'inherit';
      set(c.c, { x, y: y + st, o: keys(t, [[T.defile[0] - .25, 0], [T.defile[0] - .15, 1], [T.defile[0] + .25, 1], [T.defile[0] + .45, 0]]), scale: 1 });
      set(c.corps, { scale: .92 }); set(c.onde, { o: 0 });
    }
    return;
  }
  if (k !== PRINC) return;
  const pts = [
    [3.45, 1560, 1100], [3.98, cta[0] + 12, cta[1] + 6], [4.7, cta[0] + 60, cta[1] + 120],
    [T.clicPuce - .5, cta[0] + 60, cta[1] + 120], [T.clicPuce - .07, puce[0] + 6, puce[1] + 4], [T.clicPuce + .6, puce[0] + 90, puce[1] + 190],
    [T.clicCoeur - .45, puce[0] + 90, puce[1] + 190], [T.clicCoeur - .07, coeur[0] + 2, coeur[1] + 4], [T.clicPhoto - .45, coeur[0] + 2, coeur[1] + 4],
    [T.clicPhoto - .07, photo[0], photo[1]], [T.clicPhoto + .45, photo[0] + 40, photo[1] + 90],
    [T.clicCommander - .5, cmd[0] - 60, cmd[1] + 160], [T.clicCommander - .07, cmd[0] + 8, cmd[1] + 4], [T.clicCommander + .75, cmd[0] + 70, cmd[1] + 110],
  ];
  const on = (t > 3.4 && t < T.clicPhoto + .6) || (t > T.clicCommander - .6 && t < T.souffle2[0] + .45);
  if (!on) { hide(c.c); return; }
  const [x, y] = trajet(t, pts);
  c.c.style.visibility = 'inherit';
  const o = t < T.clicPhoto + .6 ? 1 - sstep(T.clicPhoto + .4, T.clicPhoto + .6, t) : sstep(T.clicCommander - .6, T.clicCommander - .45, t) * (1 - sstep(T.souffle2[0] + .25, T.souffle2[0] + .45, t));
  set(c.c, { x, y: y + st, o, scale: counter });
  const clics = [T.clic1, T.clicPuce, T.clicCoeur, T.clicPhoto, T.clicCommander];
  let sc = 1, oo = 0, os = 0;
  for (const tc of clics) {
    if (t > tc - .03 && t < tc + .25) sc = keys(t, [[tc - .03, 1], [tc + .04, .84, E.power2.out], [tc + .18, 1, E.power2.out]]);
    if (t >= tc && t < tc + .5) { oo = tw(t, tc, .48, .85, 0, E.power1.in); os = tw(t, tc, .48, .2, 1.4, E.expo.out); }
  }
  set(c.corps, { scale: sc }); set(c.onde, { scale: os, o: oo });
}

// ================================================================== LE TITRE
function titreAt(t, cm) {
  if (!MES) { const l1 = TITRE.l1.getBoundingClientRect().width / TITRE.el.getBoundingClientRect().width * TITRE.el.offsetWidth;
    MES = { l1: TITRE.l1.offsetWidth, its: TITRE.items.map(s => s.offsetWidth), lh: 140 * 1.1 }; MES.bw = Math.max(MES.l1, ...MES.its); }
  const { bw, lh } = MES;
  const sHook = Math.min(1, L.hook.maxw / bw), sChap = Math.min(L.titre.s, L.titre.maxw / bw);
  const hook = { s: sHook, cx: L.hook.cx, cy: L.hook.cy };
  const chap = { s: sChap, cx: L.titre.align ? L.titre.x : L.titre.x + bw * sChap / 2, cy: L.titre.yc != null ? L.titre.yc : L.titre.yt + lh * sChap };
  let a, align = 1;
  if (!TEL) {
    const B = DS.d.home.h1, kP = PLEIN.kc, h1 = { s: 69.75 * kP / 140, cx: W / 2, cy: PLEIN.cy + (B[1] + B[3] / 2 - 450) * kP };
    const p = E.expo.inOut(clamp((t - (T.ui + .05)) / .45)); a = lerpO(hook, h1, p);
    const q = E.expo.inOut(clamp((t - T.recul[0] - .04) / T.recul[1])); a = lerpO(a, chap, q);
    align = L.titre.align ? 1 : 1 - q;
  } else { const p = E.expo.inOut(clamp((t - (T.ui + .05)) / .6)); a = lerpO(hook, chap, p); }
  if (FMT === 'carre') {
    // carré : le titre reste le h1 du héros pendant que la page devient fenêtre, puis il s'envole au-dessus
    const B = DS.d.home.h1, pose = devAt(t) || PLEIN, pv = E.expo.inOut(clamp((t - T.vers_liste[0]) / T.vers_liste[1]));
    const [hx, hy] = p2w(pose, 720, B[1] + B[3] / 2 - pv * SET.d.h);
    const h1 = { s: 69.75 * pose.kc / 140, cx: hx, cy: hy };
    const p = E.expo.inOut(clamp((t - (T.ui + .05)) / .45)), q = E.expo.inOut(clamp((t - T.vers_liste[0] - .02) / .62));
    a = lerpO(lerpO(hook, h1, p), chap, q); align = 1;
  }
  return { ...a, align };
}

function renderTitre(t, cm) {
  const a = titreAt(t, cm), { bw, lh, l1, its } = MES;
  let [sx, sy] = t < 3.3 ? [a.cx, a.cy] : w2s(cm, a.cx, a.cy);
  let Z = t < 3.3 ? 1 : cm.Z, s = a.s * Z, o = 1;
  // la fin : le titre est aspiré par le carton
  const ef = effondre(t);
  if (ef) { [sx, sy] = ef.map(sx, sy); s *= ef.k; o = ef.o; }
  else if (t >= T.carton[0] + T.carton[1]) o = 0;
  if (o <= .001) { hide(TITRE.el); return; }
  set(TITRE.el, { x: sx - bw * s / 2, y: sy - lh * s, scale: s, o });
  set(TITRE.l1, { x: a.align * (bw - l1) / 2 });
  TITRE.items.forEach((it, i) => set(it, { x: a.align * (bw - its[i]) / 2 }));
  TITRE.mots.style.transform = `translateY(${-roue(t) * PAS}em)`;
  TITRE.w1.forEach((w, i) => { const td = .10 + i * .26, p = clamp((t - td) / .24);
    set(w, { scale: lerp(2.4, 1, E.expo.out(p)), o: clamp((t - td) / .06), blur: lerp(12, 0, E.expo.out(p)) }); });
  // couleurs : blanc sur la vidéo et les mondes sombres, encre sur alice ; le mot tomate devient crème sur le monde tomate
  const qb = TEL ? sstep(T.ui + .1, T.ui + .5, t) : FMT === 'carre' ? sstep(T.vers_liste[0] + .22, T.vers_liste[0] + .46, t) : sstep(T.recul[0] + .3, T.recul[0] + .7, t);
  let blanc = 1 - qb;
  if (t > T.encre[0] + .2) blanc = sstep(T.encre[0] + .2, T.encre[0] + .45, t);
  if (t > T.carton[0] + .3) blanc = 1 - sstep(T.carton[0] + .3, T.carton[0] + .6, t);
  TITRE.el.style.color = mix('#ffffff', C.encre, 1 - blanc);
  const creme = sstep(T.tomate[0] + .25, T.tomate[0] + .5, t) * (1 - sstep(T.carton[0] + .3, T.carton[0] + .6, t));
  TITRE.ems.forEach(e => e.style.color = mix(C.tomate, C.creme, creme));
  // le trait de pinceau sous « recommencez. »
  if (t > T.trait) {
    const it = TITRE.items[8]; TITRE.trait.style.visibility = 'inherit';
    const emw = TITRE.ems[7].offsetWidth, x0 = a.align * (bw - its[8]) / 2 + (its[8] - emw);
    pos(TITRE.trait, x0 - 6, lh + 140 * .93, emw + 10, 30);
    TITRE.trait.style.clipPath = `inset(-20% ${100 - 100 * E.power2.inOut(clamp((t - T.trait) / .38))}% -20% 0)`;
  } else hide(TITRE.trait);
}

// ================================================================== MONDE, NAPPES, OBJETS
// le monde tomate se resserre dans le carton : son contenu suit la matière (caméra neutre à ce moment : monde = écran)
function effondre(t) {
  if (t < T.carton[0] || t >= T.carton[0] + T.carton[1]) return null;
  const p = clamp((t - T.carton[0]) / T.carton[1]), q = E.expo.inOut(p), b = FIN.box;
  const full = [-60, -60, W + 120, H + 120], box = [b.x, b.y, b.w, b.h], r = [0, 1, 2, 3].map(i => lerp(full[i], box[i], q));
  const k = r[2] / full[2], fcx = full[0] + full[2] / 2, fcy = full[1] + full[3] / 2, rcx = r[0] + r[2] / 2, rcy = r[1] + r[3] / 2;
  return { map: (x, y) => [rcx + (x - fcx) * k, rcy + (y - fcy) * k], k, o: 1 - sstep(.62, .9, p) };
}
function renderMonde(t, cm) {
  const fond = t < T.encre[0] + T.encre[1] * .92 ? 'alice' : t < T.tomate[0] + T.tomate[1] * .92 ? 'encre' : t < T.carton[0] + T.carton[1] * .1 ? 'tomate' : 'alice';
  for (const [k, f] of Object.entries(FONDS)) f.style.visibility = k === fond ? 'inherit' : 'hidden';
  TACHES.style.color = { alice: '#E2EEF9', encre: '#26201C', tomate: '#FD6243' }[fond];
  set(TACHES, { x: (W / 2 - cm.x) * .35 * cm.Z + live(t, 8, 13), y: (H / 2 - cm.y) * .35 * cm.Z + live(t, 6, 17, 1), scale: 1 + (cm.Z - 1) * .35 });
  grain.style.opacity = fond === 'alice' ? .035 : .06;
}

// la matière qui gonfle et avale : un rectangle arrondi qui part d'un élément du site et couvre l'écran
function rectNappe(t, t0, d, from, col0, col1, rad0, inverse) {
  let q = E.expo.inOut(clamp((t - t0) / d)); if (inverse) q = 1 - q;
  const big = [-60, -60, W + 120, H + 120];
  const r = [0, 1, 2, 3].map(i => lerp(from[i], big[i], q));
  return { r, rad: lerp(rad0, 0, q) + Math.min(W, H) * .2 * Math.sin(Math.PI * Math.min(1, q * 1.08)), col: mix(col0, col1, q), q, o: inverse ? 1 : clamp((t - t0) / (d * .16)) };
}
function renderNappe(t, cm, promises) {
  let n = null;
  // 1. la barre encre du haut avale l'écran
  if (t >= T.encre[0] && t < T.encre[0] + T.encre[1] + .05) {
    const P = CHAP, top = SET[PRINC].statut ? 0 : 0, bh = (SET[PRINC].statut + 34);
    const [x0, y0] = p2w(P, 0, -SET[PRINC].statut), [x1, y1] = p2w(P, SET[PRINC].w, 34);
    const [sx0, sy0] = w2s(cm, x0, y0), [sx1, sy1] = w2s(cm, x1, y1);
    n = rectNappe(t, T.encre[0], T.encre[1], [sx0, sy0, sx1 - sx0, sy1 - sy0], C.encre, C.encre, PRINC === 'm' ? 46 * P.kc : 0);
  }
  // 2. le bloc tomate « Vends-le » avale l'écran
  if (t >= T.tomate[0] && t < T.tomate[0] + T.tomate[1] + .05) {
    const P = TELP, v = DS[AUTRE].home.vends, cible = v[1] - (AUTRE === 'm' ? 236 : 200);
    const [x0, y0] = p2w(P, v[0], v[1] - cible), [x1, y1] = p2w(P, v[0] + v[2], v[1] + v[3] - cible);
    const [sx0, sy0] = w2s(cm, x0, y0), [sx1, sy1] = w2s(cm, x1, y1);
    n = rectNappe(t, T.tomate[0], T.tomate[1], [sx0, sy0, sx1 - sx0, sy1 - sy0], C.tomate, C.tomate, 28 * P.kc);
  }
  // 3. le monde tomate se resserre dans le carton de la mascotte
  if (t >= T.carton[0] && t < T.carton[0] + T.carton[1] + .04) {
    const b = FIN.box, [sx0, sy0] = w2s(cm, b.x, b.y), [sx1, sy1] = w2s(cm, b.x + b.w, b.y + b.h);
    n = rectNappe(t, T.carton[0], T.carton[1], [sx0, sy0, sx1 - sx0, sy1 - sy0], C.carton, C.tomate, 18, true);
  }
  // 4. le bleu du bouton « Déballer la suite » s'ouvre sur les marcheurs (retour à l'image 1)
  if (t >= T.ciel[0] && t < T.boucle) {
    const [sx0, sy0] = w2s(cm, FIN.bx - FIN.bw / 2, FIN.by - FIN.bh / 2), [sx1, sy1] = w2s(cm, FIN.bx + FIN.bw / 2, FIN.by + FIN.bh / 2);
    n = rectNappe(t, T.ciel[0], T.ciel[1], [sx0, sy0, sx1 - sx0, sy1 - sy0], C.cerulean, C.ciel, FIN.bh / 2 * cm.Z);
    // la vidéo apparaît dans la matière
    const [x, y, w, h] = n.r;
    VM.box.style.clipPath = `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${n.rad}px)`;
    n.o = 1 - sstep(.12, .5, n.q);
  }
  if (!n) { hide(nappe); return; }
  nappe.style.visibility = 'inherit';
  const [x, y, w, h] = n.r; pos(nappe, x, y, w, h); nappe.style.borderRadius = n.rad + 'px'; nappe.style.background = n.col; nappe.style.opacity = n.o ?? 1;
}

function renderObjets(t, cm) {
  // ---- les cinq engagements : un paquet ; chaque carte se pose devant, les précédentes reculent et s'empilent
  const F = L.fan;
  ENG.forEach(({ w, b }, i) => {
    const td = T.engagements[i], p = clamp((t - td) / .5), ex = clamp((t - T.sortieCartes[0] - (4 - i) * .045) / T.sortieCartes[1]);
    if (t < td || ex >= 1) { hide(w); return; }
    const d = T.engagements.reduce((a, tj, j) => j > i ? a + E.expo.out(clamp((t - tj) / .45)) : a, 0);
    const e = E.expo.out(p), sortie = E.power2.in(ex);
    const x = F.cx + d * F.dx + live(t, 3, 2.9, i), y = F.cy + d * F.dy + live(t, 4, 2.3, i) + lerp(70, 0, e) + sortie * H * 1.05;
    const r = lerp(i % 2 ? 7 : -7, (i % 2 ? 1.2 : -1.2), e) + d * F.rot + live(t, .5, 3.1, i) + sortie * (i % 2 ? 16 : -16);
    set(w, { x: x - b[2] / 2, y: y - b[3] / 2, scale: F.s * lerp(1.6, 1, e) * (1 - .075 * d), rot: r, blur: lerp(13, 0, e) + d * .7, o: clamp(p * 8) });
    w.style.zIndex = 10 + i;
  });
  // ---- le parcours vendeur et son bouton
  const fl = L.flux, tf = T.flux, pf = E.expo.out(clamp((t - tf) / .45)), sortieF = clamp((t - T.carton[0]) / T.carton[1]);
  if (t >= tf && t < T.carton[0] + T.carton[1]) {
    let x = fl.cx, y = fl.cy, s = fl.s * lerp(2.2, 1, pf), o = clamp((t - tf) / .08), r = 0;
    const ef = effondre(t); if (ef) { [x, y] = ef.map(x, y); s *= ef.k; o *= ef.o; }
    const vhs = t > T.rembobine && t < T.rembobine + .5 ? Math.sin((t - T.rembobine) * 140) * 3 * Math.sin(Math.PI * (t - T.rembobine) / .5) : 0;
    set(FLUX.g, { x: x - FLUX.b[2] / 2 + vhs, y: y - FLUX.b[3] / 2 + live(t, 3, 2.6), scale: s, rot: r, blur: lerp(12, 0, pf) + Math.abs(vhs) * .4, o });
    const rb = E.power3.in(clamp((t - T.rembobine) / .5));
    set(FLUX.ligne, { sx: Math.max(.001, T.etapes.reduce((a, tj) => a + E.expo.out(clamp((t - tj + .14) / .42)), 0) / 3 * (1 - rb)), origin: '0 50%' });
    FLUX.pastilles.forEach((pp, j) => { const tj = T.etapes[j], q = clamp((t - tj) / .28), off = clamp((t - T.rembobine - (2 - j) * .13) / .16);
      if (t < tj || off >= 1) { hide(pp); return; }
      set(pp, { scale: lerp(.35, 1, E.expo.out(q)) * (1 + .12 * Math.sin(Math.PI * clamp((t - tj - .1) / .3))) * lerp(1, .3, E.power2.in(off)), o: clamp(q * 4) * (1 - off) }); });
    // « Inutilisé » repart : une onde tomate autour de la première étape
    const tr = T.rembobine + .62, pr = clamp((t - tr) / .55);
    if (t >= tr && pr < 1) { FLUX.onde.style.visibility = 'inherit'; set(FLUX.onde, { scale: lerp(.9, 1.9, E.expo.out(pr)), o: lerp(.9, 0, pr) }); } else hide(FLUX.onde);
  } else hide(FLUX.g);
  const vb = L.vbtn, pv = E.expo.out(clamp((t - tf - .12) / .45));
  if (t >= tf + .12 && t < T.carton[0] + T.carton[1]) {
    let x = vb.cx, y = vb.cy, s = vb.s * lerp(2, 1, pv), o = clamp((t - tf - .12) / .08);
    const prs = keys(t, [[T.clicVendre - .01, 0], [T.clicVendre + .05, 1, E.power2.out], [T.clicVendre + .25, 0, E.power2.in]]);
    s *= 1 - .05 * prs;
    const q2 = E.power3.in(clamp((t - T.paye[0] + .2) / .4)); s *= lerp(1, .0, q2); o *= 1 - q2;
    const ef = effondre(t); if (ef) { [x, y] = ef.map(x, y); s *= ef.k; o *= ef.o; }
    set(VBTN.g, { x: x - VBTN.b[2] / 2, y: y - VBTN.b[3] / 2 + live(t, 2, 2.2, 1), scale: Math.max(.001, s), blur: lerp(10, 0, pv), o });
    set(VBTN.p, { o: prs });
  } else hide(VBTN.g);
  // ---- + 10 800 F : le prix de la Nike, revendue
  if (t >= T.paye[0] && t < T.carton[0] + T.carton[1]) {
    const mt = L.montant, p = clamp((t - T.paye[0]) / T.paye[1]);
    const v = Math.round(10800 * E.power3.out(p) / 25) * 25;
    MONTANT.innerHTML = '<span style="font:700 .56em Inter,sans-serif;vertical-align:.2em;margin-right:.16em">+</span>' + v.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' F';
    let x = mt.cx, y = mt.cy + lerp(40, 0, E.expo.out(clamp(p * 2.5))), s = 1, o = clamp(p * 6);
    const sa = clamp((t - T.carton[0] - .05) / (T.carton[1] - .05));
    const ef = effondre(t); if (ef) { [x, y] = ef.map(x, y); s *= ef.k; o *= ef.o; }
    const w = MONTANT.offsetWidth, h = MONTANT.offsetHeight;
    set(MONTANT, { x: x - w / 2, y: y - h / 2, scale: s, o });
  } else hide(MONTANT);
  // ---- le carton rassemble ce qu'on a vu
  ASPIRE.forEach(({ e, b, i }) => {
    const td = T.carton[0] + T.carton[1] + .05 + i * .07, p = clamp((t - td) / .55);
    if (t < td || p >= 1) { hide(e); return; }
    const ang = -2.2 + i * .62, R = Math.hypot(W, H) * .62, [ox, oy] = FIN.box.ouv;
    const sx = ox + Math.cos(ang) * R, sy = oy + Math.sin(ang) * R * .8;
    const q = E.power3.in(p), mx = lerp(sx, ox, q) + Math.sin(q * Math.PI) * 120 * (i % 2 ? 1 : -1), my = lerp(sy, oy, q);
    set(e, { x: mx, y: my, scale: lerp(TEL ? 1.6 : 1.1, .1, q), rot: lerp(i % 2 ? 24 : -24, 0, q) + q * 30, o: 1 - sstep(.88, 1, p) });
  });
  // ---- la mascotte, le logo, l'adresse, le bouton
  const fin = FIN;
  if (t >= T.carton[0] + T.carton[1] - .02 && t < T.boucle) {
    const pop = t > T.pop ? keys(t, [[T.pop, 1], [T.pop + .09, .9, E.power2.out], [T.pop + .24, 1.07, E.power2.out], [T.pop + .42, 1, E.power2.inOut]]) : 1;
    set(fin.masc, { sy: pop, sx: 2 - pop, y: live(t, 3, 2.4), rot: live(t, .8, 3.3, 1) });
  } else hide(fin.masc);
  if (t >= T.logo && t < T.boucle) { const p = clamp((t - T.logo) / .34); set(fin.logo, { scale: lerp(2.3, 1, E.expo.out(p)), blur: lerp(10, 0, E.expo.out(p)), o: clamp(p * 6), y: live(t, 2, 2.8, 2) }); } else hide(fin.logo);
  if (t >= T.adresse && t < T.boucle) {
    fin.adr.style.visibility = 'inherit'; const [ax, ay] = L.fin.adresse, w = fin.adr.offsetWidth;
    set(fin.adr, { x: ax - w / 2, y: ay - 17, o: 1 });
    fin.lettres.forEach((l, i) => { const td = T.adresse + i * .028, p = clamp((t - td) / .16); set(l, { y: lerp(12, 0, E.expo.out(p)), o: clamp(p * 3) }); });
  } else hide(fin.adr);
  if (t >= T.bouton && t < T.boucle) {
    const p = clamp((t - T.bouton) / .3), prs = keys(t, [[T.clicFin - .01, 0], [T.clicFin + .05, 1, E.power2.out], [T.clicFin + .2, .6]]);
    set(fin.btn, { scale: lerp(.6, 1, E.expo.out(p)) * (1 - .05 * prs), o: clamp(p * 5) }); set(fin.bp, { o: prs });
  } else hide(fin.btn);
  // ---- la foule de pépites qui frôle la caméra pendant la poussée
  FOULE.forEach(({ e, b }, i) => {
    const t0 = T.plonge[0] + .1 + i * .18, d = .95, p = clamp((t - t0) / d);
    if (t < t0 || p >= 1) { hide(e); return; }
    const chemins = [[[W + 260, H * .78], [-320, H * .62]], [[-300, H * .18], [W + 300, H * .06]], [[W * .8, H + 380], [W * .55, -420]], [[W * .12, -380], [W * .3, H + 420]]];
    const [[x0, y0], [x1, y1]] = chemins[i], q = E.sine.inOut(p);
    set(e, { x: lerp(x0, x1, q), y: lerp(y0, y1, q), scale: (TEL ? 3.4 : 2.5) + i * .2, rot: (i % 2 ? 8 : -6), blur: 13 + i * 2, o: 1 });
  });
  // ---- curseur du monde : « Vendre un article », puis « Déballer la suite »
  const c = CURW;
  const vbx = L.vbtn.cx + VBTN.b[2] * L.vbtn.s * .18, vby = L.vbtn.cy + 6;
  const pts = [[21.85, W * .92, H + 80], [22.25, vbx, vby], [22.9, vbx + 120, vby + 260],
               [30.5, FIN.bx + 300, H + 90], [31.0, FIN.bx + 10, FIN.by + 6], [31.6, FIN.bx + 40, FIN.by + 60]];
  const on = (t > 21.85 && t < 22.95) || (t > 30.5 && t < 31.45);
  if (!on) { hide(c.c); return; }
  const [x, y] = TEL ? (t < 25 ? [vbx, vby] : [FIN.bx, FIN.by]) : trajet(t, pts);
  const [sx, sy] = w2s(cm, x, y);
  c.c.style.visibility = 'inherit';
  const tc = t < 25 ? T.clicVendre : T.clicFin;
  let o = TEL ? keys(t, [[tc - .2, 0], [tc - .1, 1], [tc + .2, 1], [tc + .38, 0]]) : (t < 25 ? 1 - sstep(22.75, 22.95, t) : 1 - sstep(31.25, 31.45, t));
  set(c.c, { x: sx, y: sy, o });
  set(c.corps, { scale: keys(t, [[tc - .03, 1], [tc + .04, .84, E.power2.out], [tc + .18, 1, E.power2.out]]) });
  set(c.onde, { scale: tw(t, tc, .45, .2, 1.4, E.expo.out), o: t >= tc ? tw(t, tc, .45, .85, 0, E.power1.in) : 0 });
}

// ================================================================== UNE IMAGE
function seekScene(t) {
  const promises = [];
  const cm = camAt(t);
  renderMonde(t, cm);
  set(cam, { x: W / 2 - cm.x * cm.Z, y: H / 2 - cm.y * cm.Z, scale: cm.Z, origin: '0 0' });
  set(camHaut, { x: W / 2 - cm.x * cm.Z, y: H / 2 - cm.y * cm.Z, scale: cm.Z, origin: '0 0' });
  // la vidéo du monde : l'accroche, puis la boucle
  const hc = hookCam(t), vOn = (TEL ? t < T.ui + .7 : t < T.ui) || t >= T.ciel[0];
  if (vOn) {
    vmonde.style.visibility = 'inherit';
    const tv = t < 16 ? 0.9 + t : t - T.ciel[0];
    promises.push(frame(VM.v, tv));
    let tr = `translate(${W / 2}px,${H / 2}px) scale(${hc.Z}) translate(${-hc.x}px,${-hc.y}px)`;
    if (t < 16 || t >= T.boucle) VM.box.style.clipPath = 'none';
    // 9:16 : la bande se resserre dans le héros du téléphone
    if (TEL && t < 16 && t > T.ui) {
      const q = E.expo.inOut(clamp((t - T.ui) / .6)), P = CHAP, hero = DS.m.home.hero;
      const [hx0, hy0] = p2w(P, hero[0], hero[1]), [hx1, hy1] = p2w(P, hero[0] + hero[2], hero[1] + hero[3]);
      const vw = (hero[3] * 16 / 9) * P.kc, sv = vw / L.band.w, vx = (hx0 + hx1) / 2 - vw / 2;
      const tx = vx - L.band.left * sv, ty = hy0 - L.band.top * sv;
      tr = `translate(${tx * q}px,${ty * q}px) scale(${lerp(1, sv, q)})`;
      VM.box.style.clipPath = `inset(${hy0 * q}px ${(W - hx1) * q}px ${(H - hy1) * q}px ${hx0 * q}px round 0 0 ${31 * P.kc * q}px ${31 * P.kc * q}px)`;
      VM.fades.forEach(f => f.style.opacity = 1 - clamp(q * 1.6));
    } else if (TEL) VM.fades.forEach(f => f.style.opacity = 1);
    VM.inner.style.transform = tr;
    VM.voile.style.opacity = t < 16 ? lerp(0, .5, E.sine.inOut(clamp((t - .15) / 2.75))) + (TEL ? .15 * sstep(T.ui, T.ui + .6, t) : 0) : 0;
  } else hide(vmonde);
  renderDevice(t, devAt(t), cm, promises);
  renderObjets(t, cm);
  renderNappe(t, cm, promises);
  if (!MES) titreAt(t, cm);
  renderTitre(t, cm);
  return Promise.all(promises);
}

// ------------------------------------------------------------------ démarrage
M.film({
  duration: DUREE, fps: FPS,
  ready: async () => {
    await Promise.all(['800 140px Fraunces', '800 31px Fraunces', '700 29px Fraunces', '800 150px Fraunces', '600 34px Inter', '500 15px Inter', '700 13px Inter', '400 15px Inter'].map(f => document.fonts.load(f)));
    await document.fonts.ready; await Promise.all(PENDING);
    for (const el of [...cam.querySelectorAll('img,div')]) if (el.parentElement === cam) hide(el);
  },
  global: t => seekScene(t),
});
window.__fmt = FMT;
window.__T = T;   // la partition, lue par le son (son.py)
})();
