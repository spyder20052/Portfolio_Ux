(async () => {
// Hero Lo-Fi : la nuit en plans tramés, le nom en pixels dans le paysage, l'affichage d'une cassette.
const hero = document.querySelector('[data-hero]');
const scene = hero.querySelector('[data-scene]');
const sceneAvant = hero.querySelector('[data-scene-avant]');
const plans = [...hero.querySelectorAll('.plan')].map(el => ({ el, d: parseFloat(el.dataset.p), s: parseFloat(el.dataset.s), x: 0, y: 0 }));
const champ = plans.find(p => p.el.hasAttribute('data-champ'));
const toile = hero.querySelector('[data-nom]');
const osd = hero.querySelector('.osd');
const lucioleBox = hero.querySelector('[data-lucioles]');

const calme = matchMedia('(prefers-reduced-motion: reduce)');
const LARG = 760;                     // largeur des calques tramés, en pixels de scène
const RATIO = 1914 / 822;
const HORIZON = 0.672;
const LAMPE = { x: 0.155, y: 0.7 };      // le centre de la flamme, en fraction de la scène (suivi par le nom pour son reflet doré)
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 + 1 / 32);
const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];

/* ---------- Heure, compteur ---------- */
const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Porto-Novo', hour: '2-digit', minute: '2-digit' });
const heureTexte = hero.querySelector('[data-heure-texte]');
const temps = hero.querySelector('[data-temps]');
const debut = performance.now();
const deux = n => String(n).padStart(2, '0');
let heurePrete = false;
const heureCourante = () => fmt.format(new Date()) + ' À COTONOU';
function horloge() {
  if (heurePrete) heureTexte.textContent = heureCourante();
  const s = Math.floor((performance.now() - debut) / 1000);
  temps.textContent = `${deux(Math.floor(s / 3600))}:${deux(Math.floor(s / 60) % 60)}:${deux(s % 60)}`;
}

/* ---------- Géométrie ---------- */
const G = { vw: 0, vh: 0, W: 0, H: 0, left: 0, top: 0, p: 3, visG: 0, visD: 0 };
function mesure() {
  G.vw = hero.clientWidth; G.vh = hero.clientHeight;
  const portrait = G.vw / G.vh < 1;
  G.H = G.vh * 1.16; G.W = G.H * RATIO;
  if (G.W < G.vw * 1.12) { G.W = G.vw * 1.12; G.H = G.W / RATIO; }
  G.left = -G.W * (portrait ? 0.112 : 0.05);
  if (G.left + G.W < G.vw + 120) G.left = G.vw + 120 - G.W;
  G.top = -(G.H - G.vh) * 0.5;
  for (const s of [scene, sceneAvant]) Object.assign(s.style, { width: G.W + 'px', height: G.H + 'px', left: G.left + 'px', top: G.top + 'px' });
  G.p = G.W / LARG;
  G.visG = -G.left; G.visD = -G.left + G.vw;
  const px = Math.max(2, Math.round(G.p)) + 'px';
  hero.style.setProperty('--px', px);
  nomDimensionne();
}

/* ---------- Étoiles : des pixels qui scintillent ---------- */
(function etoiles() {
  const box = hero.querySelector('[data-etoiles]');
  let g = 7; const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) {
    const e = document.createElement('span'); e.className = 'etoile';
    e.style.left = (r() * 100).toFixed(2) + '%'; e.style.top = (r() * 100).toFixed(2) + '%';
    e.style.setProperty('--d', (3 + r() * 4).toFixed(2) + 's'); e.style.setProperty('--r', (-r() * 6).toFixed(2) + 's');
    box.append(e);
  }
})();

/* ---------- Le grain : une tuile de bruit ---------- */
(function grain() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  hero.querySelector('[data-grain]').style.backgroundImage = `url(${c.toDataURL()})`;
})();

/* ---------- Le nom, en pixels de la police « Nuit », tramé comme la scène ---------- */
let POLICE = {};
const LUNE = ['#F4F1E6', '#D6DCEB', '#AEBDDD', '#8399C8', '#5D78AE'].map(hex);
const OR = ['#F7D27A', '#F2C14E', '#D9913A'].map(hex);
const OMBRE = hex('#0A1736');
function hex(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
const NOM = { lignes: [], uc: 4, pad: 2, Wc: 0, Hc: 0, gauche: 0, haut: 0, revele: 1 };
const ctx = toile.getContext('2d');
function largeur(txt) { return [...txt].reduce((s, c) => s + (POLICE[c]?.w ?? 3) + 1, 0) - 1; }
function nomDimensionne() {
  if (!POLICE.S) return;
  const etroit = G.vw / G.vh < 0.9;   // en portrait, le nom passe sur deux lignes
  NOM.lignes = etroit ? ['SPY', 'NEL'] : ['SPYNEL'];
  const uW = Math.max(...NOM.lignes.map(largeur));
  const uH = NOM.lignes.length * 7 + (NOM.lignes.length - 1) * 2;
  let cibleW = G.vw * (etroit ? 0.74 : 0.6);
  const cibleH = G.vh * (etroit ? 0.3 : 0.27);
  if (!etroit) {                       // en paysage, le nom ne passe jamais sur la lampe
    const lampeH = G.H * 0.18, lampeDroite = G.W * LAMPE.x + G.left + lampeH * 0.5;
    cibleW = Math.min(cibleW, (G.vw / 2 - lampeDroite - G.p * 6) * 2);
  }
  NOM.uc = Math.max(2, Math.floor(Math.min(cibleW / (uW * G.p), cibleH / (uH * G.p))));
  const u = NOM.uc;
  NOM.pad = Math.max(1, Math.round(u / 3));
  NOM.Wc = uW * u + NOM.pad * 2;
  NOM.Hc = uH * u + NOM.pad;                        // le pied de la dernière ligne touche l'horizon
  toile.width = NOM.Wc; toile.height = NOM.Hc;
  toile.style.width = NOM.Wc * G.p + 'px'; toile.style.height = NOM.Hc * G.p + 'px';
  const centre = (G.visG + G.visD) / 2;
  NOM.gauche = Math.round((centre - NOM.Wc * G.p / 2) / G.p) * G.p;
  // le pied du nom pose juste au-dessus du champ : la dernière rangée reste lisible (sinon le E devient un F)
  NOM.haut = Math.round((G.H * (HORIZON - 0.012) - NOM.Hc * G.p) / G.p) * G.p;
  toile.style.transform = `translate(${NOM.gauche}px, ${NOM.haut}px)`;
  nomDessine();
}
function nomDessine() {
  const { Wc, Hc, uc: u, pad } = NOM;
  const img = ctx.createImageData(Wc, Hc), d = img.data;
  const plein = new Uint8Array(Wc * Hc);
  NOM.lignes.forEach((ligne, li) => {
    let cx = pad + Math.round((Math.max(...NOM.lignes.map(largeur)) - largeur(ligne)) * u / 2);
    const cy = li * 9 * u;
    for (const c of ligne) {
      const g = POLICE[c];
      for (const [x, r] of g.p) {
        if (r < 0 || r > 6) continue;
        for (let j = 0; j < u; j++) for (let i = 0; i < u; i++) {
          const X = cx + x * u + i, Y = cy + r * u + j;
          if (X >= 0 && X < Wc && Y >= 0 && Y < Hc) plein[Y * Wc + X] = 1;
        }
      }
      cx += (g.w + 1) * u;
    }
  });
  // la lampe, dans les coordonnées de la toile
  const lx = (G.W * LAMPE.x - NOM.gauche) / G.p, ly = (G.H * LAMPE.y - NOM.haut) / G.p, R = Hc * 1.15;
  const front = Math.floor(NOM.revele * (Hc + 2));    // ce qui est déjà « chargé », depuis le bas
  const o = Math.max(1, Math.round(u / 4));             // l'ombre portée, en bas à droite
  for (let y = 0; y < Hc; y++) {
    if (Hc - 1 - y >= front) continue;
    const t = y / (Hc - 1);
    for (let x = 0; x < Wc; x++) {
      const k = (y * Wc + x) * 4;
      let col = null;
      if (plein[y * Wc + x]) {
        const b = bayer(x, y);
        const g = clamp(1 - Math.hypot(x - lx, (y - ly) * 1.4) / R, 0, 1);
        if (g * 1.5 > b + 0.25) col = OR[clamp(Math.floor((1 - g) * 3 + b - 0.5), 0, 2)];
        else col = LUNE[clamp(Math.floor(t * 3.6 + b - 0.5), 0, 3)];
      } else if (x >= o && y >= o && plein[(y - o) * Wc + x - o]) col = OMBRE;
      if (col) { d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255; }
    }
    // la ligne de balayage, au front du chargement
    if (NOM.revele < 1 && Hc - 1 - y === front - 1) for (let x = 0; x < Wc; x++) if (plein[y * Wc + x]) { const k = (y * Wc + x) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0);
}

/* ---------- Lucioles ---------- */
const lucioles = [];
function placeLuciole(l) {
  l.bx = rand(G.W * 0.08, G.W * 0.5); l.by = G.H * rand(0.7, 0.86);
  l.ax = rand(10, 40) * G.p; l.ay = rand(4, 12) * G.p; l.ph = rand(0, 6.28); l.sp = rand(0.2, 0.5);
}
for (let i = 0; i < 10; i++) { const el = document.createElement('span'); el.className = 'luciole'; lucioleBox.append(el); lucioles.push({ el }); }

/* ---------- L'affichage qui s'écrit, lettre après lettre ---------- */
function tape(immediat) {
  const els = [...osd.querySelectorAll('[data-tape]')];
  heureTexte.textContent = heureCourante();
  osd.classList.add('est-pret');
  if (immediat) { heurePrete = true; return; }
  els.forEach((el, i) => {
    const txt = el.textContent; el.textContent = '';
    let n = 0;
    setTimeout(function pas() {
      el.textContent = txt.slice(0, ++n) + (n < txt.length ? '▮' : '');
      if (n < txt.length) setTimeout(pas, 24);
      else if (el.hasAttribute('data-heure-texte')) { heurePrete = true; horloge(); }
    }, i * 110);
  });
}

/* ---------- Parallaxe et boucle ---------- */
const P = { mx: 0, my: 0, cx: 0, cy: 0, souris: false };
let visible = true, raf = 0, tPrec = performance.now(), pret = false;
const ouverture = { enCours: false, t0: 0, ecrit: false };
function boucle(t) {
  raf = 0;
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  const bouge = !calme.matches;
  if (bouge && !P.souris) { P.cx = Math.sin(t / 5200) * 0.35; P.cy = Math.sin(t / 7300) * 0.2; } // une dérive lente, en boucle
  if (bouge) { P.mx += (P.cx - P.mx) * Math.min(1, dt * 3); P.my += (P.cy - P.my) * Math.min(1, dt * 3); }
  const defile = bouge ? clamp(scrollY, 0, G.vh) : 0;
  for (const p of plans) {
    p.x = bouge ? -P.mx * p.d * 95 : 0;
    p.y = bouge ? -P.my * p.d * 38 + defile * p.s : 0;
    p.el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
  }
  // l'ouverture : le nom se charge depuis l'horizon, ligne après ligne
  if (ouverture.enCours) {
    const k = clamp((t - ouverture.t0 - 350) / 1700, 0, 1);
    const pas = Math.floor(k * 40) / 40;                 // par crans, comme une bande qui charge
    if (pas !== NOM.revele) { NOM.revele = pas; nomDessine(); }
    if (k > 0.75 && !ouverture.ecrit) { ouverture.ecrit = true; tape(false); }
    if (k >= 1) ouverture.enCours = false;
  }
  const s = t / 1000;
  for (const l of lucioles) {
    const x = l.bx + (bouge ? l.ax * Math.sin(s * l.sp + l.ph) : 0), y = l.by + (bouge ? l.ay * Math.sin(s * l.sp * 1.37 + l.ph * 2) : 0);
    l.el.style.transform = `translate3d(${Math.round(x / G.p) * G.p}px, ${Math.round(y / G.p) * G.p}px, 0)`;
    l.el.style.opacity = bouge ? (Math.round((0.55 + 0.45 * Math.sin(s * 2 + l.ph * 3)) * 4) / 4).toFixed(2) : '1';
  }
  if (visible && !document.hidden) raf = requestAnimationFrame(boucle);
}
function relance() { if (pret && !raf && visible && !document.hidden) { tPrec = performance.now(); raf = requestAnimationFrame(boucle); } }

hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  P.souris = true; P.cx = (e.clientX / G.vw) * 2 - 1; P.cy = (e.clientY / G.vh) * 2 - 1;
}, { passive: true });
hero.addEventListener('pointerleave', () => { P.souris = false; });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; relance(); }).observe(hero);
document.addEventListener('visibilitychange', relance);
addEventListener('scroll', relance, { passive: true });
addEventListener('resize', () => { mesure(); for (const l of lucioles) placeLuciole(l); });

/* ---------- Départ ---------- */
const lampe = hero.querySelector('.lampe__img');
const [police] = await Promise.all([
  Promise.resolve(window.NUIT_POLICE),
  document.fonts.load(`20px Nuit`).catch(() => {}),
  lampe.decode().catch(() => {}),
]);
POLICE = police;
hero.querySelector('.lampe').style.setProperty('--ar-lampe', (lampe.naturalWidth / lampe.naturalHeight).toFixed(3));
mesure();
for (const l of lucioles) placeLuciole(l);
horloge(); setInterval(horloge, 1000);
pret = true;
if (calme.matches) { NOM.revele = 1; nomDessine(); tape(true); }
else { NOM.revele = 0; nomDessine(); ouverture.enCours = true; ouverture.t0 = performance.now(); }
relance();
})();
