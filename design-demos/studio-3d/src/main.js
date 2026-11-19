// Démo du studio en coupe : le quartier puis l'imprimerie, en relief, pilotés par le défilement.
// Les images sont celles que Spynel a générées ; le relief vient d'une carte de profondeur.
import * as THREE from 'three';

const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduit');
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xefece3, 1);
renderer.autoClear = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const chargeur = new THREE.TextureLoader();
const charge = (url, couleur = true) => new Promise((ok) => chargeur.load(url, (t) => {
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t);
}));

// --- Matière en relief : la carte de profondeur pousse les sommets vers la caméra ---
const vertex = /* glsl */`
  uniform sampler2D relief; uniform float force;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += texture2D(relief, uv).r * force;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const fragment = /* glsl */`
  uniform sampler2D carte; uniform float opacite; uniform vec3 teinte;
  uniform vec2 centre; uniform float rayon; uniform float iris; uniform float bord;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(carte, vUv);
    c.rgb *= teinte;
    float m = smoothstep(0.0, bord, vUv.x) * smoothstep(0.0, bord, 1.0 - vUv.x)
            * smoothstep(0.0, bord, vUv.y) * smoothstep(0.0, bord, 1.0 - vUv.y);
    if (iris > 0.5) m *= 1.0 - smoothstep(rayon - 40.0, rayon, distance(gl_FragCoord.xy, centre));
    gl_FragColor = vec4(c.rgb, c.a * opacite * m);
    #include <colorspace_fragment>
  }`;

function diorama(carte, relief, largeur, force) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: true,
    uniforms: {
      carte: { value: carte }, relief: { value: relief }, force: { value: force },
      opacite: { value: 1 }, teinte: { value: new THREE.Color(1, 1, 1) },
      centre: { value: new THREE.Vector2() }, rayon: { value: 0 }, iris: { value: 0 }, bord: { value: 0.03 },
    },
  });
  const n = innerWidth < 700 ? 160 : 240; // assez de sommets pour le relief, pas plus
  const geo = new THREE.PlaneGeometry(largeur, 1, Math.round(n * largeur), n);
  return new THREE.Mesh(geo, mat);
}

// Distance de caméra pour que le plan tienne entier dans l'écran (avec une marge).
function distancePourContenir(cam, l, h, marge) {
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  return Math.max(h / (2 * t), l / (2 * t * cam.aspect)) * marge;
}

const [tQuartier, rQuartier, tRdc, rRdc, tPerso] = await Promise.all([
  charge('/img/quartier.webp'), charge('/img/quartier-depth.webp', false),
  charge('/img/rdc.webp'), charge('/img/rdc-depth.webp', false), charge('/img/perso.webp'),
]);

// --- Scène 1 : le quartier ---
const sceneRue = new THREE.Scene();
const camRue = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
const LQ = 1152 / 864;
const quartier = diorama(tQuartier, rQuartier, LQ, 0.16);
sceneRue.add(quartier);
// Le rez-de-chaussée dans l'image (u, v depuis le haut) : on plonge vers lui.
const cibleRdc = new THREE.Vector3((0.555 - 0.5) * LQ, 0.5 - 0.70, 0.07);

// --- Scène 2 : l'imprimerie ---
const ALIGNE_RDC = new THREE.Color(0xef / 0xf0, 0xec / 0xea, 0xe3 / 0xde);
const sceneRdc = new THREE.Scene();
const camRdc = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
const rdc = diorama(tRdc, rRdc, 1, 0.14);
rdc.material.uniforms.iris.value = reduit ? 0 : 1;
rdc.material.uniforms.bord.value = 0.14;
sceneRdc.add(rdc);

// Le personnage : une figure plate posée dans la pièce, avec son ombre de contact.
const HP = 0.215, LP = HP * 323 / 720;
const perso = new THREE.Group();
const corps = new THREE.Mesh(
  new THREE.PlaneGeometry(LP, HP).translate(0, HP / 2, 0),
  new THREE.MeshBasicMaterial({ map: tPerso, transparent: true, alphaTest: 0.02 }),
);
const ombreTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const d = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  d.addColorStop(0, 'rgba(60,40,25,.45)'); d.addColorStop(1, 'rgba(60,40,25,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
const ombre = new THREE.Mesh(new THREE.PlaneGeometry(LP * 1.5, LP * 0.45),
  new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false }));
perso.add(ombre, corps);
sceneRdc.add(perso);
// Trajet : de la porte vitrée jusqu'au pied de la table (coordonnées dans l'image, depuis le haut).
const pointImage = (u, v, dz = 0) => new THREE.Vector3(u - 0.5, 0.5 - v, 0.14 * 0.62 + dz);
const depart = pointImage(0.215, 0.66, -0.01);
const arrivee = pointImage(0.3, 0.735, 0.02);

// --- Défilement, pointeur, redimensionnement ---
let cible = 0, courant = 0, px = 0, py = 0, pxl = 0, pyl = 0;
const lireDefilement = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  cible = max > 0 ? scrollY / max : 0;
};
addEventListener('scroll', lireDefilement, { passive: true });
addEventListener('pointermove', (e) => {
  px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

let dRue = 1, dRdc = 1;
function taille() {
  const l = innerWidth, h = innerHeight;
  renderer.setSize(l, h, false);
  camRue.aspect = camRdc.aspect = l / h;
  camRue.updateProjectionMatrix(); camRdc.updateProjectionMatrix();
  const portrait = l / h < 0.8;
  dRue = distancePourContenir(camRue, LQ, 1, portrait ? 1.04 : 1.18);
  dRdc = distancePourContenir(camRdc, 1, 1, portrait ? 1.02 : 1.12);
  lireDefilement();
}
addEventListener('resize', taille);
taille();

// --- Saut du personnage au clic ---
const rayon = new THREE.Raycaster(); const souris = new THREE.Vector2();
let saut = 0;
canvas.addEventListener('pointerdown', (e) => {
  souris.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rayon.setFromCamera(souris, camRdc);
  if (courant > 0.55 && rayon.intersectObject(corps).length) saut = 1;
});

const lisse = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const v3 = new THREE.Vector3(); const regard = new THREE.Vector3();
const horloge = new THREE.Clock();

function image() {
  const dt = Math.min(horloge.getDelta(), 0.05), t = horloge.elapsedTime;
  courant += (cible - courant) * (1 - Math.exp(-dt * (reduit ? 30 : 5)));
  pxl += (px - pxl) * (1 - Math.exp(-dt * 3)); pyl += (py - pyl) * (1 - Math.exp(-dt * 3));
  const p = courant;
  const jeu = reduit ? 0 : 1;

  // Le jour avance avec le défilement : matin doux, puis lumière dorée.
  const jour = lisse(0, 1, p);
  const teinte = new THREE.Color(1, 1, 1).lerp(new THREE.Color(1.03, 0.97, 0.9), jour);
  quartier.material.uniforms.teinte.value.copy(teinte);
  // L'imprimerie a un fond un peu plus chaud que le quartier : on l'aligne.
  rdc.material.uniforms.teinte.value.copy(teinte).multiply(ALIGNE_RDC);

  // 1. La rue, puis la plongée vers le rez-de-chaussée.
  const plonge = reduit ? 0 : easeInOut(lisse(0.14, 0.5, p));
  const respire = Math.sin(t * 0.25) * 0.012 * jeu;
  v3.set(pxl * 0.06 * jeu + respire, -pyl * 0.04 * jeu + 0.02, dRue);
  v3.lerp(new THREE.Vector3(cibleRdc.x, cibleRdc.y + 0.01, cibleRdc.z + 0.34), plonge);
  camRue.position.copy(v3);
  regard.set(0, 0.02, 0).lerp(cibleRdc, plonge);
  camRue.lookAt(regard);

  // 2. L'iris s'ouvre sur l'imprimerie depuis le centre de l'écran.
  const ouvre = reduit ? lisse(0.36, 0.48, p) : lisse(0.36, 0.56, p);
  const l = renderer.domElement.width, h = renderer.domElement.height;
  const u = rdc.material.uniforms;
  u.centre.value.set(l / 2, h / 2);
  u.rayon.value = ouvre * Math.hypot(l, h) * 0.56;
  u.opacite.value = reduit ? ouvre : 1;
  quartier.material.uniforms.opacite.value = reduit ? 1 - ouvre : 1;

  // Caméra de l'imprimerie : elle recule à mesure que l'iris s'ouvre, puis tourne doucement.
  const recul = easeInOut(ouvre);
  const tour = jeu * (THREE.MathUtils.lerp(-0.1, 0.1, lisse(0.6, 1, p)) + pxl * 0.06);
  const dist = THREE.MathUtils.lerp(dRdc * 0.6, dRdc, reduit ? 1 : recul);
  camRdc.position.set(Math.sin(tour) * dist, Math.sin(-pyl * 0.04 * jeu) * dist + 0.01, Math.cos(tour) * dist);
  camRdc.lookAt(0, 0.01, 0.05);

  // 3. Le personnage entre par la porte et rejoint la table, en petits sauts.
  const marche = reduit ? 1 : easeInOut(lisse(0.64, 0.8, p));
  perso.position.lerpVectors(depart, arrivee, marche);
  const pas = marche > 0 && marche < 1 ? Math.abs(Math.sin(marche * Math.PI * 7)) * 0.018 : 0;
  saut = Math.max(0, saut - dt * 2.2);
  const bond = Math.sin((1 - saut) * Math.PI) * 0.05 * (saut > 0 ? 1 : 0);
  corps.position.y = pas + bond;
  corps.scale.y = 1 + Math.sin(t * 2.1) * 0.008 * jeu;
  ombre.scale.setScalar(1 - (pas + bond) * 6);
  perso.visible = ouvre > 0.95;
  perso.quaternion.copy(camRdc.quaternion);
  ombre.rotation.x = -0.9;

  renderer.clear();
  if (ouvre < 1) renderer.render(sceneRue, camRue);
  if (ouvre > 0) { renderer.clearDepth(); renderer.render(sceneRdc, camRdc); }
  requestAnimationFrame(image);
}
requestAnimationFrame(image);

// --- Entrée, son, cartes et navigation ---
const entree = document.getElementById('entree');
const boutonSon = document.getElementById('son');
let audio = null, gain = null, sonActif = false;

async function lancerSon() {
  audio = new AudioContext();
  gain = audio.createGain(); gain.gain.value = 0; gain.connect(audio.destination);
  const tampon = await fetch('/son/musique.m4a').then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b));
  const source = audio.createBufferSource(); source.buffer = tampon; source.loop = true;
  source.connect(gain); source.start();
}
function regleSon(actif) {
  sonActif = actif;
  boutonSon.setAttribute('aria-pressed', String(actif));
  boutonSon.textContent = actif ? 'Son activé' : 'Son coupé';
  if (!gain) return;
  const now = audio.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(actif ? 0.32 : 0, now, actif ? 0.8 : 0.25);
}
entree.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-son]'); if (!b) return;
  const avecSon = b.dataset.son === '1';
  entree.classList.add('partie'); document.body.classList.remove('verrou');
  boutonSon.hidden = false;
  if (avecSon) { await lancerSon(); regleSon(true); } else regleSon(false);
  document.querySelector('#rue .carte').classList.add('vue');
  document.querySelector('.etages a').focus({ preventScroll: true });
});
boutonSon.addEventListener('click', async () => {
  if (!audio) await lancerSon();
  regleSon(!sonActif);
});

const liens = [...document.querySelectorAll('.etages a')];
const cartes = { rue: document.querySelector('#rue .carte'), rdc: document.querySelector('#rdc .carte') };
function suiviCartes() {
  const p = cible;
  const ici = p < 0.5 ? 'rue' : 'rdc';
  cartes.rue.classList.toggle('vue', p < 0.12 && entree.classList.contains('partie'));
  cartes.rdc.classList.toggle('vue', p > 0.82);
  liens.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + ici)));
}
addEventListener('scroll', suiviCartes, { passive: true });
suiviCartes();
liens.forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollTo({ top: a.hash === '#rue' ? 0 : max, behavior: reduit ? 'auto' : 'smooth' });
}));
