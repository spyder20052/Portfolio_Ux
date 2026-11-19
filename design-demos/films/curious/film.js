/* film.js — « Just mix it. » · Curious.
   31,2 s, muet, boucle sans couture. Le site est filmé image par image (rush/<appareil>/i_*.jpg, 30 i/s, outils/tournage.py) ;
   le film le pose dans un yaourt — le shader du site lui-même (swirl.js) —, dirige la caméra, dessine le curseur ou le doigt,
   et à la fin le tourbillon avale la fenêtre puis se retire : il reste la crème de la première image, la boucle repart.
   Une partition, quatre compositions : 16:9, 1:1 et 4:5 (fenêtre d'ordinateur), 9:16 (téléphone). Les vues de caméra sont des
   boîtes en px CSS de l'écran du site : chaque format calcule son cadrage tout seul. */
(() => {
'use strict';
const { E, clamp, lerp, tw, keys, live, set } = M;
const W = innerWidth, H = innerHeight, AR = W / H, MN = Math.min(W, H);
const FMT = AR > 1.3 ? 'paysage' : AR < 0.7 ? 'portrait' : 'carre';
const TEL = FMT === 'portrait';
const DUREE = 31.2, FPS = 30;
const APP = TEL ? 'telephone' : 'ordinateur';
const JR = window.J[APP], VW = JR.meta.viewport.width, VH = JR.meta.viewport.height, RFPS = JR.meta.fps;
const BARRE = TEL ? 0 : 38;                       // barre de la fenêtre (px CSS), au-dessus de l'écran du site
const BORD = TEL ? 12 : 0, RAYON = TEL ? 34 : 14; // téléphone : coque et rayon de l'écran (px CSS)

// ------------------------------------------------------------------ partition (= rush/scenario.py, P)
const T = {
  logoVole: 3.36, recul: [3.30, 1.20],
  curseur: 5.40, survolLime: 6.00, survolCheese: 7.20, cta: 8.40, onde: 1.05,
  gammeLime: 10.20, gammeCheese: 11.40, clicLime: 12.60,
  vueGauche: 14.40, vueDroite: 15.00, panier1: 16.20, mix: 17.40, tapis: 1.20, vueCheese: 19.20, panier2: 20.40,
  galerie: 21.60, photos: [22.20, 22.80, 23.40, 24.00, 24.60, 25.20], ferme: 25.80, marque: 27.00, remue: 28.10,
  avale: [28.80, 1.30], retrait: [29.95, 1.05],
};
const CLICS = [T.cta, T.clicLime, T.vueGauche, T.vueDroite, T.panier1, T.mix, T.vueCheese, T.panier2, T.galerie, ...T.photos, T.ferme, T.marque];

// les photos de la galerie qui sortent de la fenêtre : [instant du clic, image pleine définition, l/h]
const PHOTOS = TEL ? [
  [T.photos[0], 'assets/site/packs/cheese-detail.webp', 1],
  [T.photos[1], 'assets/site/packs/cheese-scene.webp', 1586 / 992],
  [T.photos[2], 'assets/site/references/04-cheese-cake-universe.jpg', 1122 / 1442],
  [T.photos[3], 'assets/site/packs/duo-campaign.webp', 1586 / 992],
  [T.photos[4], 'assets/site/references/03-cheese-cake-pack.jpg', 1235 / 1588],
  [T.photos[5], 'assets/site/references/05-duo-still-life.jpg', 1122 / 1442],
] : [
  [T.photos[0], 'assets/site/packs/cheese-detail.webp', 1],
  [T.photos[1], 'assets/site/packs/cheese-scene.webp', 1586 / 992],
  [T.photos[2], 'assets/site/references/04-cheese-cake-universe.jpg', 1122 / 1442],
  [T.photos[4], 'assets/site/references/01-key-lime-pack.jpg', 1221 / 1570],
  [T.photos[5], 'assets/site/references/02-key-lime-universe.jpg', 1122 / 1442],
];

// ------------------------------------------------------------------ outils
const PENDING = [];
const $ = (tag, cls, parent, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); (parent || document.body).appendChild(e); return e; };
const sstep = (a, b, t) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const bez = E.bezier;
const AVANCE = bez(.65, 0, .18, 1);               // geste de caméra : 70 à 90 % du trajet dans le premier tiers… à l'arrivée douce
const GLISSE = E.sine.inOut;                      // dérive

// ------------------------------------------------------------------ la scène
const stage = $('div', null, document.body); stage.id = 'stage'; Object.assign(stage.style, { width: W + 'px', height: H + 'px' });
// le monde : le yaourt du site (son shader), rendu à 60 % puis agrandi (le motif est doux)
const ECH = 0.6;
const monde = $('canvas', null, stage); monde.id = 'monde'; monde.width = Math.round(W * ECH); monde.height = Math.round(H * ECH);
Object.assign(monde.style, { width: W + 'px', height: H + 'px' });
// l'appareil : fenêtre (barre + écran) ou téléphone (coque + écran)
const app = $('div', null, stage); app.id = 'app';
const ombre = $('div', 'ombre', app);
let coque = null;
if (TEL) {
  coque = $('div', 'coque', app, { left: -BORD + 'px', top: -BORD + 'px', width: VW + 2 * BORD + 'px', height: VH + 2 * BORD + 'px', borderRadius: RAYON + BORD + 'px' });
  Object.assign(ombre.style, { left: -BORD + 'px', top: -BORD + 'px', width: VW + 2 * BORD + 'px', height: VH + 2 * BORD + 'px', borderRadius: RAYON + BORD + 'px' });
} else {
  Object.assign(ombre.style, { left: 0, top: -BARRE + 'px', width: VW + 'px', height: VH + BARRE + 'px', borderRadius: RAYON + 'px' });
  const barre = $('div', 'barre', app, { top: -BARRE + 'px', width: VW + 'px', height: BARRE + 'px', borderRadius: `${RAYON}px ${RAYON}px 0 0` });
  const points = $('div', 'points', barre); ['#E8836B', '#E9BD62', '#93C566'].forEach(c => $('i', null, points, { background: c }));
  const url = $('div', 'url', barre);
  url.innerHTML = '<svg width="10" height="12" viewBox="0 0 10 12"><rect x="1" y="5" width="8" height="6.4" rx="1.4" fill="#1B4923"/><path d="M3 5V3.4a2 2 0 0 1 4 0V5" fill="none" stroke="#1B4923" stroke-width="1.4"/></svg>curious-kspynel.vercel.app';
}
Object.assign(ombre.style, { boxShadow: '0 50px 90px -20px rgba(17,48,26,.32), 0 12px 30px -8px rgba(17,48,26,.18)' });
const ecran = $('div', 'ecran', app, { width: VW + 'px', height: VH + 'px', borderRadius: TEL ? RAYON + 'px' : `0 0 ${RAYON}px ${RAYON}px` });
// deux images qui se relaient : la suivante est décodée avant d'être montrée
const IMS = [0, 1].map(() => $('img', null, ecran, { width: VW + 'px', height: VH + 'px', visibility: 'hidden' }));
let montree = -1, active = 0;
const chemin = i => `rush/${APP}/i_${String(i).padStart(5, '0')}.jpg`;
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
async function imageSite(i) {
  if (i === montree) return;
  const im = IMS[1 - active]; im.src = chemin(i);
  await decode(im, chemin(i));
  im.style.visibility = 'inherit'; IMS[active].style.visibility = 'hidden'; active = 1 - active; montree = i;
}
// les photos posées dans le yaourt : même repère que l'appareil (px CSS de l'écran), au-dessus de lui
const cartes = $('div', null, stage, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' });
// [x, y] du centre, hauteur, angle — par format ; elles entourent l'appareil sans cacher le panneau de la galerie
const POSES = TEL ? [[92, -255, 290, -6], [318, -222, 190, 5], [95, 975, 320, 5], [318, 985, 185, -4], [100, -300, 330, 3], [312, 1010, 330, -3]]
  : FMT === 'paysage' ? [[-330, 235, 560, -6], [1785, 225, 400, 5], [-300, 705, 600, 4], [1800, 690, 600, -5], [-215, 465, 690, -3]]
  : [[250, -455, 560, -5], [1215, -415, 400, 4], [280, 1345, 600, 5], [1175, 1360, 600, -4], [740, -470, 640, 2]];
const CARTES = PHOTOS.map(([tc, src, ratio], i) => {
  const c = $('div', null, cartes, { position: 'absolute', left: 0, top: 0, overflow: 'hidden', borderRadius: '14px',
    boxShadow: '0 40px 70px -24px rgba(17,48,26,.38), 0 10px 24px -10px rgba(17,48,26,.25)', visibility: 'hidden', transformOrigin: '50% 50%' });
  const im = $('img', null, c, { width: '100%', height: '100%', objectFit: 'cover' });
  PENDING.push(new Promise(r => { im.onload = () => im.decode().catch(() => {}).then(r); im.onerror = () => { console.error('photo introuvable : ' + src); r(); }; }));
  im.src = src;
  const [px, py, ph, prot] = POSES[i];
  return { c, tc, ratio, px, py, ph, pw: ph * ratio, prot, i };
});
// le coulis par-dessus l'appareil, quand le tourbillon l'avale
const dessus = $('canvas', null, stage); dessus.width = monde.width; dessus.height = monde.height;
Object.assign(dessus.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px' });
// curseur (ordinateur) ou doigt (téléphone)
const FLECHE = '<svg width="30" height="36" viewBox="0 0 34 40" style="overflow:visible;display:block"><path d="M3 2 L3 31 L10.5 24.2 L15.6 36 L21 33.6 L16 22.2 L26 22.2 Z" fill="#fff" stroke="#11301A" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 3px 5px rgba(17,48,26,.3))"/></svg>';
const cur = $('div', 'abs', stage, { zIndex: 10 });
const onde = $('div', 'abs', cur, { width: '70px', height: '70px', marginLeft: '-35px', marginTop: '-35px', borderRadius: '50%', border: `3px solid ${TEL ? '#fff' : '#1B4923'}` });
const corps = $('div', 'abs', cur);
if (TEL) corps.innerHTML = '<div style="width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(255,255,255,.42);border:3px solid rgba(255,255,255,.95);box-shadow:0 5px 18px rgba(17,48,26,.3)"></div>';
else { corps.innerHTML = FLECHE; corps.style.transformOrigin = '3px 2px'; }

// ------------------------------------------------------------------ le shader du site (js/swirl.js de curious-kspynel.vercel.app)
// deux ajouts seulement : l'unité de longueur (u_unit, px) choisie par le film, et u_over pour ne garder que le coulis (alpha)
const FRAG = `
precision highp float;
uniform vec2 u_res; uniform float u_time, u_spread, u_swirl, u_calm, u_stir, u_amount, u_unit, u_over;
uniform vec2 u_center, u_mouse, u_eye;
vec2 hash2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1.0 + 2.0 * fract(sin(p) * 43758.5453123); }
float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p) { float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; } return v; }
mat2 rot(float a) { float c = cos(a); float s = sin(a); return mat2(c, -s, s, c); }
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_unit;
  vec2 dm = p - u_mouse; p = u_mouse + rot(u_stir * exp(-dot(dm, dm) * 9.0)) * dm;
  vec2 d = p - u_center; float r = length(d);
  float ang = u_swirl * exp(-r * 1.25) + u_time * 0.035;
  vec2 q = rot(ang) * d;
  vec2 warp = vec2(fbm(q * 1.25 + vec2(0.0, u_time * 0.018)), fbm(q * 1.25 + vec2(5.2, 1.3) - u_time * 0.014));
  vec2 w = q + 0.85 * warp; float f = fbm(w * 1.6);
  float band = sin(f * 10.0 + length(w) * 7.0 - u_time * 0.12);
  float ribbon = smoothstep(0.34, 0.5, band); float core = smoothstep(0.62, 0.95, band);
  float side = smoothstep(-0.16, 0.16, -q.x + 0.55 * warp.x);
  vec3 cream = vec3(0.992, 0.965, 0.906);
  vec3 lime = mix(vec3(0.643, 0.808, 0.169), vec3(0.220, 0.482, 0.153), core);
  vec3 cheese = mix(vec3(0.973, 0.769, 0.482), vec3(0.792, 0.392, 0.110), core);
  vec3 coulis = mix(cheese, lime, side);
  float spread = 1.0 - smoothstep(u_spread - 0.45, u_spread, r);
  float eye = mix(1.0, smoothstep(0.88, 1.3, length(d / u_eye)), u_calm);
  float amt = ribbon * spread * eye * u_amount;
  if (u_over > 0.0) { gl_FragColor = vec4(coulis * (1.0 - 0.06 * smoothstep(0.1, 0.3, band) * (1.0 - ribbon)), 1.0) * min(1.0, amt * 0.96 * u_over); return; }
  vec3 col = mix(cream, coulis, amt * 0.96);
  col += (f * 0.05 - 0.01) * (1.0 - amt * 0.6);
  col *= 1.0 - 0.06 * smoothstep(0.1, 0.3, band) * (1.0 - ribbon) * spread * eye;
  gl_FragColor = vec4(col, 1.0);
}`;
function yaourt(canvas, alpha) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha, premultipliedAlpha: true, preserveDrawingBuffer: true });
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['u_res', 'u_time', 'u_spread', 'u_swirl', 'u_calm', 'u_stir', 'u_amount', 'u_unit', 'u_over', 'u_center', 'u_mouse', 'u_eye'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  gl.viewport(0, 0, canvas.width, canvas.height);
  return s => {
    gl.uniform2f(U.u_res, canvas.width, canvas.height); gl.uniform1f(U.u_time, s.time); gl.uniform1f(U.u_spread, s.spread);
    gl.uniform1f(U.u_swirl, s.swirl); gl.uniform1f(U.u_calm, s.calm); gl.uniform1f(U.u_stir, s.stir || 0); gl.uniform1f(U.u_amount, s.amount);
    gl.uniform1f(U.u_unit, s.unit * ECH); gl.uniform1f(U.u_over, s.over || 0);
    gl.uniform2f(U.u_center, s.cx, s.cy); gl.uniform2f(U.u_mouse, s.mx ?? 9, s.my ?? 9); gl.uniform2f(U.u_eye, s.ex, s.ey);
    if (alpha) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
const peintMonde = yaourt(monde, false), peintDessus = yaourt(dessus, true);

// ------------------------------------------------------------------ la caméra : des boîtes à montrer (px CSS de l'écran du site)
// contain = toute la boîte est dans le cadre ; cover = elle remplit le cadre
const V = (x, y, l, h, mode = 'contain') => ({ cx: x + l / 2, cy: y + h / 2, k: mode === 'cover' ? Math.max(W / l, H / h) : Math.min(W / l, H / h) });
const K_PLEIN = Math.max(W / VW, H / VH);       // l'écran du site remplit le cadre
// la galerie : la caméra recule pour voir les photos se poser autour de l'appareil (boîte qui contient tout, par format)
const PLEIN_T = V(10, 18, VW - 20, VH - 36, 'cover');          // téléphone : plein écran sans la coque
const GALERIE = TEL ? V(-95, -505, 595, 1690) : FMT === 'paysage' ? V(-690, -130, 2870, 1210) : V(-70, -830, 1580, 2520);
const GALERIE2 = TEL ? V(-105, -520, 615, 1720) : FMT === 'paysage' ? V(-715, -145, 2920, 1240) : V(-85, -850, 1610, 2560);
const CAM = TEL ? [
  // plein écran : un peu à l'intérieur de l'écran, pour que ni la coque ni les coins arrondis n'entrent dans le cadre
  [0.00, V(VW / 2 - 130, 30, 260, 462, 'cover')],
  [1.05, V(VW / 2 - 130, VH / 2 - 231, 260, 462, 'cover'), E.power2.in],
  [1.15, V(VW / 2 - 127, VH / 2 - 226, 254, 452, 'cover'), GLISSE],
  [2.70, V(30, 54, VW - 60, VH - 108, 'cover'), bez(.3, 0, .2, 1)],
  [3.30, PLEIN_T, GLISSE],
  [4.50, V(-150, -170, VW + 300, VH + 340), AVANCE],                // le recul : le téléphone dans le yaourt
  [5.45, V(-135, -150, VW + 270, VH + 300), GLISSE],
  [6.10, V(0, 150, 300, 534), bez(.5, 0, .25, 1)], [6.65, V(4, 160, 290, 516), GLISSE],                  // le sachet lime, de près
  [7.25, V(105, 150, 300, 534), AVANCE], [7.85, V(111, 160, 290, 516), GLISSE],              // le cheesecake
  [8.45, V(20, 70, 365, 649), AVANCE],                                                          // le bouton
  [9.55, PLEIN_T, AVANCE], [10.20, V(14, 24, VW - 28, VH - 48, 'cover'), GLISSE],
  [11.00, V(18, 30, VW - 36, VH - 60, 'cover'), GLISSE], [12.55, PLEIN_T, GLISSE],
  [13.70, V(30, 50, 345, 614), AVANCE], [16.00, V(40, 60, 325, 578), GLISSE],                 // la fiche : le sachet et ses vues
  [16.60, PLEIN_T, AVANCE], [17.30, PLEIN_T, GLISSE],
  [18.70, V(30, 50, 345, 614), AVANCE], [20.10, V(40, 60, 325, 578), GLISSE],
  [20.70, PLEIN_T, AVANCE],
  [21.85, V(14, 24, VW - 28, VH - 48, 'cover'), AVANCE], [22.80, GALERIE, bez(.5, 0, .25, 1)],           // la galerie, puis le recul
  [T.avale[0], GALERIE2, GLISSE],
] : [
  // l'accroche : au plus près du centre, là où tombent les gouttes ; le tourbillon éclate et la caméra recule avec lui
  // (la première image est l'écran du site seul, la dernière la retrouve : la boucle ne se voit pas)
  [0.00, V(VW / 2 - 436, 30, 872, 490, 'cover')],                                              // en haut : les gouttes entrent
  [1.05, V(VW / 2 - 436, VH / 2 - 245, 872, 490, 'cover'), E.power2.in],                       // elles tombent, la caméra aussi
  [1.15, V(VW / 2 - 430, VH / 2 - 242, 860, 484, 'cover'), GLISSE],
  [2.70, V(100, 60, VW - 200, VH - 120, 'cover'), bez(.3, 0, .2, 1)],
  [3.30, V(6, 4, VW - 12, VH - 8, 'cover'), GLISSE],
  [4.50, V(-260, -BARRE - 170, VW + 520, VH + BARRE + 340), AVANCE],    // le recul : la fenêtre flotte dans le yaourt
  [5.45, V(-230, -BARRE - 150, VW + 460, VH + BARRE + 300), GLISSE],
  [6.05, V(40, 50, 1000, 880), AVANCE], [6.65, V(60, 60, 970, 860), GLISSE],                  // le sachet lime survolé
  [7.25, V(400, 50, 1000, 880), AVANCE], [7.85, V(410, 60, 970, 860), GLISSE],               // le cheesecake
  [8.45, V(170, 240, 1100, 640), AVANCE],                                                       // le bouton : l'onde part d'ici
  [9.55, V(-20, -20, VW + 40, VH + 40), AVANCE],
  [10.25, V(40, 90, 900, 620), AVANCE], [10.85, V(55, 100, 880, 605), GLISSE],                // la couture penche vers le lime
  [11.45, V(600, 90, 900, 620), AVANCE], [12.05, V(615, 100, 880, 605), GLISSE],              // puis vers le cheesecake
  [12.60, V(140, 0, 1100, 820), AVANCE],
  [13.70, V(300, 20, 860, 760), AVANCE], [14.40, V(330, 30, 800, 720), GLISSE],               // la fiche : le sachet
  [15.50, V(360, 40, 760, 690), GLISSE],
  [16.10, V(-20, -20, VW + 40, VH + 40), AVANCE], [16.90, V(-10, -10, VW + 20, VH + 20), GLISSE],
  [17.40, V(160, 60, 1240, 820), AVANCE],                                                       // le tapis
  [18.60, V(300, 20, 860, 760), AVANCE], [19.90, V(340, 35, 790, 700), GLISSE],
  [20.40, V(-20, -20, VW + 40, VH + 40), AVANCE],
  [21.85, V(150, 100, 1140, 700), AVANCE], [22.80, GALERIE, bez(.5, 0, .25, 1)],                           // la galerie, puis le recul
  [T.avale[0], GALERIE2, GLISSE],
];
function camAt(t) {
  let c = CAM[0][1];
  for (let i = 1; i < CAM.length; i++) {
    const [t0, a] = CAM[i - 1], [t1, b, e = GLISSE] = CAM[i];
    if (t <= t0) break;
    const p = e(clamp((t - t0) / (t1 - t0)));
    c = { cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), p)) };
  }
  // la dérive : la caméra respire, sans jamais s'arrêter
  return { cx: c.cx + live(t, 3, 6.3) / c.k, cy: c.cy + live(t, 2.4, 5.1, 1) / c.k, k: c.k * (1 + .006 * Math.sin(t * .9)), r: 0 };
}

// ------------------------------------------------------------------ la fin : le tourbillon avale l'appareil, puis le coulis se retire
function avale(t, c) {
  const [a0, ad] = T.avale, p = clamp((t - a0) / ad);
  if (p <= 0) return c;
  const q = E.power3.in(p);
  const mx = VW / 2, my = (VH - BARRE) / 2;                          // le centre de l'appareil glisse vers le centre du cadre
  return { cx: lerp(c.cx, mx, E.power2.inOut(p)), cy: lerp(c.cy, my, E.power2.inOut(p)), k: c.k * lerp(1, .04, q), r: lerp(0, 160, q) };
}

// ------------------------------------------------------------------ rendu d'une image
const IDX = t => Math.max(0, Math.min(JR.n - 1, Math.round(t * RFPS)));
const versCadre = (c, x, y) => {
  const dx = (x - c.cx) * c.k, dy = (y - c.cy) * c.k, a = c.r * Math.PI / 180;
  return [W / 2 + dx * Math.cos(a) - dy * Math.sin(a), H / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
};

function renderApp(t, c) {
  app.style.transform = `translate(${W / 2}px,${H / 2}px) rotate(${c.r}deg) scale(${c.k}) translate(${-c.cx}px,${-c.cy}px)`;
  const flou = t > T.avale[0] ? lerp(0, 6, E.power2.in(clamp((t - T.avale[0] - .5) / .8))) : 0;
  app.style.filter = flou > .05 ? `blur(${flou / Math.max(.05, c.k)}px)` : 'none';
  const fond = 1 - sstep(T.avale[0] + T.avale[1] - .3, T.avale[0] + T.avale[1], t);
  app.style.opacity = fond; cartes.style.opacity = fond;
  app.style.visibility = cartes.style.visibility = fond <= 0 ? 'hidden' : 'inherit';
}

// le temps du yaourt : il accélère pendant que le tourbillon avale, et vaut 0 à la dernière image (celle du site au départ)
const VITESSE = t => 1 + 5 * sstep(T.avale[0], T.avale[0] + .7, t) * (1 - sstep(30.3, 31.0, t));
const TEMPS = (() => { const n = Math.round(DUREE * 100), a = new Float64Array(n + 1);
  for (let i = n - 1; i >= 0; i--) a[i] = a[i + 1] - VITESSE((i + .5) / 100) / 100; return a; })();
const tempsYaourt = t => { const x = clamp(t / DUREE) * (TEMPS.length - 1), i = Math.floor(x), f = x - i; return lerp(TEMPS[i], TEMPS[Math.min(i + 1, TEMPS.length - 1)], f); };

function renderMonde(t, c) {
  // l'appareil vu depuis le cadre : où est-il, quelle place prend-il (l'œil calme du yaourt l'entoure)
  const [ax, ay] = versCadre(c, VW / 2, (VH - BARRE) / 2);
  const hw = (VW / 2 + BORD) * c.k, hh = ((VH + BARRE) / 2 + BORD) * c.k;
  const couvre = c.r === 0 && ax - hw <= 0 && ax + hw >= W && ay - hh <= 0 && ay + hh >= H;
  const u = MN;
  const s = { time: tempsYaourt(t), spread: 3, swirl: 2.4, calm: 1, amount: .42, unit: u,
              cx: (ax - W / 2) / u, cy: (H / 2 - ay) / u, ex: (hw + 70) / u, ey: (hh + 70) / u };
  const [a0, ad] = T.avale, [r0, rd] = T.retrait;
  if (t > a0) {
    const p = t - a0;
    s.amount = lerp(.42, 1, E.power2.inOut(clamp(p / .9)));
    s.calm = 1 - E.power2.inOut(clamp(p / .8));
    s.swirl = lerp(2.4, 9.5, E.power2.inOut(clamp(p / ad)));
    s.cx = lerp(s.cx, 0, E.power2.inOut(clamp(p / 1.2))); s.cy = lerp(s.cy, 0, E.power2.inOut(clamp(p / 1.2)));
  }
  if (t > a0 + ad) s.swirl = lerp(9.5, 7, E.power2.inOut(clamp((t - a0 - ad) / (31.0 - a0 - ad))));
  if (t > r0) {
    // le coulis se retire au centre (sous 1,55 l'effet se voit dès le premier instant) ; à la fin il ne reste que la crème
    // de la première image du site : spirale 7, centre, unité = le plus petit côté de son écran
    const p = E.power2.inOut(clamp((t - r0) / rd));
    const uf = Math.min(VW, VH) * K0, [sx0, sy0] = versCadre(camAt(0), VW / 2, VH / 2);
    s.spread = lerp(1.55, -.1, p); s.calm = 0; s.unit = lerp(u, uf, p);
    s.cx = lerp(0, (sx0 - W / 2) / uf, p); s.cy = lerp(0, (H / 2 - sy0) / uf, p);
  }
  if (!couvre) peintMonde(s);
  monde.style.visibility = couvre ? 'hidden' : 'inherit';
  // le coulis passe par-dessus l'appareil et les photos pendant qu'ils sont avalés
  const over = sstep(a0 + .15, a0 + .75, t) * (1 - sstep(a0 + ad, a0 + ad + .25, t));
  if (over > 0) { peintDessus({ ...s, over }); dessus.style.visibility = 'inherit'; } else dessus.style.visibility = 'hidden';
}
const K0 = camAt(0).k;

function renderCurseur(t, c) {
  const i = IDX(t), x = JR.x[i], y = JR.y[i];
  if (TEL) {
    // le doigt n'existe qu'au moment du toucher
    const tc = CLICS.find(tt => t > tt - .22 && t < tt + .42);
    if (tc === undefined || x == null) { cur.style.visibility = 'hidden'; return; }
    const j = IDX(tc), [fx, fy] = versCadre(c, JR.x[j], JR.y[j]);
    cur.style.visibility = 'inherit';
    set(cur, { x: fx, y: fy, o: keys(t, [[tc - .22, 0], [tc - .12, 1], [tc + .24, 1], [tc + .42, 0]]) });
    set(corps, { scale: keys(t, [[tc - .22, 1.3], [tc - .04, 1], [tc + .04, .82, E.power2.out], [tc + .2, 1]]) });
    set(onde, { scale: tw(t, tc, .45, .3, 1.5, E.expo.out), o: t > tc ? tw(t, tc, .45, .9, 0, E.power1.in) : 0 });
    return;
  }
  if (!JR.visible[i] || x == null || t > T.avale[0]) { cur.style.visibility = 'hidden'; return; }
  const [fx, fy] = versCadre(c, x, y);
  cur.style.visibility = 'inherit';
  set(cur, { x: fx, y: fy, scale: clamp(Math.pow(c.k / 1.1, .35), .8, 1.25) });
  const ap = JR.appui[i];
  set(corps, { scale: 1 - .16 * ap });
  const tc = CLICS.find(tt => t >= tt && t < tt + .5);
  set(onde, { scale: tc !== undefined ? tw(t, tc, .48, .25, 1.3, E.expo.out) : 0, o: tc !== undefined ? tw(t, tc, .48, .7, 0, E.power1.in) : 0 });
}

function renderCartes(t, c) {
  cartes.style.transform = app.style.transform;
  const [a0, ad] = T.avale, q = E.power3.in(clamp((t - a0) / ad));
  for (const k of CARTES) {
    const t0 = k.tc + .1;                                      // la nouvelle photo est affichée dans la galerie
    if (t < t0 || c.k < .015) { k.c.style.visibility = 'hidden'; continue; }
    const b = JR.boites.photo[IDX(t0)] || [VW * .2, VH * .2, VW * .3, VH * .5];
    const p = clamp((t - t0) / .6), e = E.expo.out(p);
    // départ : la photo telle que la galerie la montre ; arrivée : sa place dans le yaourt
    const sx = b[0] + b[2] / 2, sy = b[1] + b[3] / 2, sw = b[2], sh = b[3];
    let x = lerp(sx, k.px, e), y = lerp(sy, k.py, e) - 90 * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p);
    let w = lerp(sw, k.pw, e), h = lerp(sh, k.ph, e), rot = lerp(0, k.prot, e);
    // posée, elle respire
    x += live(t, 4, 5.7, k.i) * e; y += live(t, 5, 6.9, k.i + 2) * e; rot += live(t, .5, 7.3, k.i) * e;
    // le tourbillon : chacune tourne autour du centre de l'appareil, plus vite près du centre, et s'y enfonce
    if (q > 0) {
      const mx = VW / 2, my = (VH - BARRE) / 2, dx = x - mx, dy = y - my, ang = q * (.9 + .35 * k.i), rr = 1 - .55 * q;
      x = mx + (dx * Math.cos(ang) - dy * Math.sin(ang)) * rr; y = my + (dx * Math.sin(ang) + dy * Math.cos(ang)) * rr; rot += q * 70;
    }
    Object.assign(k.c.style, { width: w + 'px', height: h + 'px', borderRadius: 14 * (w / k.pw) ** .3 + 'px', visibility: 'inherit' });
    set(k.c, { x: x - w / 2, y: y - h / 2, rot, scale: 1 + .06 * Math.sin(Math.PI * p) * (1 - p), o: 1 });
  }
}

M.film({
  duration: DUREE, fps: FPS,
  ready: async () => { await imageSite(0); await Promise.all(PENDING); },
  global: async t => {
    const c = avale(t, camAt(t));
    await imageSite(IDX(t));
    renderApp(t, c); renderCartes(t, c); renderMonde(t, c); renderCurseur(t, c);
  },
});
})();
