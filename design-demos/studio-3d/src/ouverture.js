// L'ouverture : un îlot de rue éclairé devant le portail, puis, au clic, le quartier qui se lève tout autour.
// Le monde est modélisé dans Blender (blender/quartier.py) ; ici, la lumière, les matières, le vent et la vie.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduit');
const tactile = matchMedia('(pointer: coarse)').matches;
const leger = tactile || navigator.hardwareConcurrency <= 4;
let avecSon = true, ouvert = false, tOuverture = -1;

// ── Rendu ──
const canvas = document.getElementById('monde');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, leger ? 1.5 : 2));
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const PAPIER = new THREE.Color('#efece3');
scene.background = PAPIER.clone();
scene.fog = new THREE.Fog(PAPIER.clone(), 55, 140);
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 400);

// Lumière de fin d'après-midi : un soleil bas à l'ouest, un ciel chaud, un sol qui renvoie l'argile.
const ciel = new THREE.HemisphereLight('#ffeedd', '#c9a57e', 1.05); scene.add(ciel);
const soleil = new THREE.DirectionalLight('#ffcf8f', 3.1);
soleil.position.set(-26, 17, 12); soleil.castShadow = true;
soleil.shadow.mapSize.setScalar(leger ? 1024 : 2048);
Object.assign(soleil.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.03; soleil.shadow.radius = 3;
scene.add(soleil, soleil.target);

// ── Ce que partagent toutes les matières : l'ouverture en cercle, le grain de l'argile ──
const commun = {
  uTemps: { value: 0 }, uRayon: { value: 7 }, uBruit: { value: 0 }, uCentre: { value: new THREE.Vector2(0, 4) },
  uLisere: { value: new THREE.Color('#c8835c') }, uVent: { value: 1 },
};
const BRUIT = /* glsl */`
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * bruit(p); p *= 2.03; a *= 0.5; } return v; }`;
const VERS_MONDE = /* glsl */`
  vec4 versMonde(vec3 p) {
  #ifdef USE_INSTANCING
    return modelMatrix * instanceMatrix * vec4(p, 1.0);
  #else
    return modelMatrix * vec4(p, 1.0);
  #endif
  }`;

// grain : 0 rien, 1 enduit (taches et coulures), 2 pavés autobloquants, 3 sable, 4 trottoir en dalles
function argile(couleur, { grain = 0, rugosite = 0.88, emissif = null, face = THREE.FrontSide, vent = 0, centre = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0, side: face });
  if (emissif) { m.emissive = new THREE.Color(emissif); m.emissiveIntensity = 1.6; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, commun, { uGrain: { value: grain }, uVentObj: { value: vent }, uCouronne: { value: centre || new THREE.Vector3() } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTemps, uRayon, uVent, uVentObj; uniform vec2 uCentre; uniform vec3 uCouronne;
        varying vec3 vMonde; ${VERS_MONDE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 mp0 = versMonde(transformed);
        // Le vent : les palmes et la bâche bougent d'autant plus qu'elles sont loin de leur attache.
        if (uVentObj > 0.0) {
          float loin = length(mp0.xz - uCouronne.xz);
          float amp = uVentObj * uVent * smoothstep(0.2, 3.2, loin) * 0.16;
          float t = uTemps * 1.7 + mp0.x * 0.35 + mp0.z * 0.2;
          transformed.y += sin(t) * amp + sin(t * 2.3 + loin) * amp * 0.35;
          transformed.x += cos(t * 0.8) * amp * 0.5;
        }
        // Le monde se lève depuis le sol au passage du cercle.
        float dV = distance(mp0.xz, uCentre);
        transformed.y -= smoothstep(uRayon - 4.0, uRayon - 0.4, dV) * 2.2 * step(7.5, uRayon);
        `)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vMonde = versMonde(transformed).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTemps, uRayon, uGrain, uBruit; uniform vec2 uCentre; uniform vec3 uLisere;
        varying vec3 vMonde; ${BRUIT}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float dF = distance(vMonde.xz, uCentre);
        float bord = uRayon + (fbm(vMonde.xz * 0.9) - 0.5) * 1.6 * uBruit;
        if (dF > bord) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (uGrain > 0.5 && uGrain < 1.5) { // enduit : taches douces, salissures en pied de mur
          float t = fbm(vMonde.xz * 1.7 + vMonde.y * 1.1);
          diffuseColor.rgb *= 0.93 + 0.1 * t;
          diffuseColor.rgb *= mix(0.86, 1.0, smoothstep(0.0, 0.7, vMonde.y));
        } else if (uGrain > 1.5 && uGrain < 2.5) { // pavés autobloquants 20 × 10, posés à joints décalés
          vec2 p = vMonde.xz / vec2(0.2, 0.1);
          float rang = floor(p.y); p.x += mod(rang, 2.0) * 0.5;
          vec2 c = floor(p), f = fract(p);
          float joint = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.12, f.y) * smoothstep(1.0, 0.88, f.y);
          float teinte = h21(c);
          diffuseColor.rgb *= mix(0.72, 1.0, joint) * (0.9 + 0.14 * teinte) * (0.94 + 0.08 * fbm(vMonde.xz * 0.6));
          if (teinte > 0.93) diffuseColor.rgb *= vec3(1.05, 0.95, 0.88);
        } else if (uGrain > 2.5 && uGrain < 3.5) { // sable
          diffuseColor.rgb *= 0.9 + 0.12 * fbm(vMonde.xz * 3.0) + 0.05 * h21(floor(vMonde.xz * 40.0));
        } else if (uGrain > 3.5) { // dalles de trottoir 40 × 40
          vec2 f = fract(vMonde.xz / 0.4);
          float joint = smoothstep(0.0, 0.025, f.x) * smoothstep(1.0, 0.975, f.x) * smoothstep(0.0, 0.025, f.y) * smoothstep(1.0, 0.975, f.y);
          diffuseColor.rgb *= mix(0.8, 1.0, joint) * (0.95 + 0.07 * h21(floor(vMonde.xz / 0.4)));
        }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float lis = smoothstep(bord - 0.5, bord, dF) * step(7.3, uRayon) * (1.0 - step(60.0, uRayon));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uLisere, lis * 0.85);`);
  };
  m.customProgramCacheKey = () => `argile-${grain}-${vent > 0 ? 1 : 0}`;
  return m;
}
// Les ombres doivent suivre l'ouverture : la profondeur jette aussi ce qui n'est pas encore là.
const profondeur = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
profondeur.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, commun);
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMonde;\n${VERS_MONDE}`)
    .replace('#include <project_vertex>', '#include <project_vertex>\nvMonde = versMonde(transformed).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uRayon, uBruit; uniform vec2 uCentre; varying vec3 vMonde;\n${BRUIT}`)
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (distance(vMonde.xz, uCentre) > uRayon + (fbm(vMonde.xz * 0.9) - 0.5) * 1.6 * uBruit) discard;`);
};

const MATIERES = {
  socle: ['#d8c6ab', { grain: 3 }], pave: ['#b8ab9a', { grain: 2 }], trottoir: ['#d6ccbc', { grain: 4 }], bordure: ['#ece4d6', { grain: 1 }],
  sable: ['#e4cfa6', { grain: 3 }], enduit: ['#efe5d4', { grain: 1 }], blanc: ['#f6f0e6', { grain: 1 }], olive: ['#a7a47a', { grain: 1 }],
  beige: ['#dcc9ad', { grain: 1 }], brique: ['#b8613b', { grain: 1, rugosite: 0.92 }], metal: ['#35312d', { rugosite: 0.55 }],
  bois: ['#a46f45', { rugosite: 0.8 }], terrazzo: ['#e9e1d3', { grain: 3 }], parquet: ['#c48f5d', { rugosite: 0.7 }], gris: ['#b5b0a8', { grain: 3 }],
  moquette: ['#b04f3a', { rugosite: 0.95 }], vitre: ['#a9bcc0', { rugosite: 0.2 }], tronc: ['#9b8466', { grain: 3 }], palme: ['#7c9a51', { face: THREE.DoubleSide, rugosite: 0.75 }],
  noix: ['#8a6a3d', {}], lampe: ['#fff1cf', { emissif: '#ffe0a8' }], panneau: ['#34435a', { rugosite: 0.35 }], bache: ['#3d6ea8', { face: THREE.DoubleSide, rugosite: 0.7 }],
  pot: ['#c27a52', { grain: 1 }], terre: ['#8c6a4f', {}],
};

// ── Les feuillages : des feuilles en cartes, à la manière d'une maquette, qui respirent au vent ──
function textureFeuilles() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff';
  const feuille = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * 0.42, r, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  feuille(64, 64, 34, 0.3); feuille(40, 52, 22, -0.8); feuille(88, 50, 24, 0.9); feuille(54, 88, 20, 2.4); feuille(82, 86, 21, -2.2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
const TEX_FEUILLES = textureFeuilles();
function feuillage(volume, total) {
  const n = Math.round(total * (leger ? 0.55 : 1));
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshStandardMaterial({ alphaMap: TEX_FEUILLES, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  const centre = volume.getWorldPosition(new THREE.Vector3());
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, commun, { uC: { value: centre } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTemps, uVent, uRayon; uniform vec2 uCentre; uniform vec3 uC; varying vec3 vMonde;')
      // Normales en boule : le feuillage s'éclaire comme une masse douce, pas comme des cartes.
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize((instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz - uC + vec3(0.0, 0.35, 0.0));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float t = uTemps * 2.1 + ip.x * 1.3 + ip.z * 0.9 + ip.y;
        transformed += vec3(sin(t), cos(t * 1.3) * 0.6, cos(t * 0.7)) * 0.05 * uVent;
        float dV = distance(ip.xz, uCentre);
        transformed *= 1.0 - smoothstep(uRayon - 1.6, uRayon + 0.2, dV);`)
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * objectNormal;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMonde = ip;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  const im = new THREE.InstancedMesh(geo, mat, n);
  const s = volume.getWorldScale(new THREE.Vector3());
  const teinte = new THREE.Color(volume.userData.teinte || '#6f8d48');
  const fleurs = volume.userData.fleurs || 0;
  const rouge = new THREE.Color(volume.name.includes('flamboyant') ? '#d8462c' : '#c2407a');
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    // Plus dense vers la surface : c'est la peau du feuillage qu'on voit.
    const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1), r = Math.pow(Math.random(), 0.35);
    p.set(Math.sin(v) * Math.cos(u) * s.x * r, Math.cos(v) * s.y * r, Math.sin(v) * Math.sin(u) * s.z * r).add(centre);
    e.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI); q.setFromEuler(e);
    const taille = (volume.name.includes('bougainvillier') ? 0.32 : 0.5) * (0.7 + Math.random() * 0.6);
    m4.compose(p, q, new THREE.Vector3(taille, taille, taille)); im.setMatrixAt(i, m4);
    const fleur = Math.random() < fleurs * (0.4 + 0.6 * r);
    c.copy(fleur ? rouge : teinte).offsetHSL((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.12 + (p.y - centre.y) / s.y * 0.06);
    im.setColorAt(i, c);
  }
  im.castShadow = true; im.receiveShadow = true;
  const prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: TEX_FEUILLES, alphaTest: 0.5 });
  im.customDepthMaterial = prof;
  return im;
}

// ── La poussière dorée dans la lumière ──
function poussiere() {
  const n = leger ? 120 : 260, pos = new Float32Array(n * 3), graine = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 26; graine[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aGraine', new THREE.BufferAttribute(graine, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...commun, uEchelle: { value: 1 } },
    vertexShader: `uniform float uTemps, uRayon, uEchelle; uniform vec2 uCentre; attribute float aGraine; varying float vA;
      void main(){ vec3 p = position; float t = uTemps * (0.08 + aGraine * 0.08);
        p.x += sin(t * 6.0 + aGraine * 30.0) * 0.6; p.y = mod(p.y + t * 2.0, 9.0); p.z += cos(t * 5.0 + aGraine * 12.0) * 0.6;
        vA = (1.0 - smoothstep(uRayon - 2.0, uRayon, distance(p.xz, uCentre))) * (0.35 + 0.65 * sin(uTemps * (1.0 + aGraine) + aGraine * 40.0) * 0.5 + 0.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = (2.0 + aGraine * 3.0) * uEchelle * (18.0 / -mv.z); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.86, 0.6, vA * (1.0 - smoothstep(0.0, 0.5, d)) * 0.55); }`,
  });
  return new THREE.Points(g, m);
}

// ── Chargement ──
const blocs = document.querySelector('.blocs');
for (let i = 0; i < 14; i++) blocs.append(document.createElement('i'));
const gestion = new THREE.LoadingManager();
gestion.onProgress = (_u, fait, total) => {
  const n = Math.round((fait / total) * 14);
  [...blocs.children].forEach((b, i) => b.classList.toggle('pose', i < n));
};
const draco = new DRACOLoader(gestion);
const chargeur = new GLTFLoader(gestion).setDRACOLoader(draco);
chargeur.load('/monde/quartier.glb', (gltf) => {
  // dernière brique posée à la main : le fichier est un seul gros morceau
  [...blocs.children].forEach((b) => b.classList.add('pose'));
  installe(gltf.scene);
}, (ev) => {
  if (!ev.total) return; const n = Math.round((ev.loaded / ev.total) * 13);
  [...blocs.children].forEach((b, i) => b.classList.toggle('pose', i < n));
});

const lettres = [], vivants = [];
let ilotTranche = null; const caches = [];
let portail = null, portailOuvert = 0, portailCible = 0;
function installe(monde) {
  const volumes = [];
  monde.traverse((o) => {
    if (o.name.startsWith('feuillage')) { volumes.push(o); return; }
    if (!o.isMesh) return;
    const nomMat = (o.material.name || '').replace(/\.\d+$/, '');
    const def = MATIERES[nomMat] || ['#ddd', {}];
    const opts = { ...def[1] };
    if (o.name.includes('palmes') || o.name.includes('bache')) {
      const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(new THREE.Vector3());
      opts.vent = o.name.includes('bache') ? 0.5 : 1; opts.centre = o.name.includes('bache') ? new THREE.Vector3(c.x, c.y, c.z - 0.7) : new THREE.Vector3(c.x, b.max.y, c.z);
    }
    o.material = argile(def[0], opts);
    o.customDepthMaterial = profondeur;
    o.castShadow = !o.name.startsWith('sol_') && nomMat !== 'pave' && nomMat !== 'sable';
    o.receiveShadow = true;
    if (o.name.startsWith('lettre_')) lettres.push(o);
    if (/^(maison|voisins)_/.test(o.name)) { o.visible = false; caches.push(o); }
  });
  scene.add(monde);
  monde.updateMatrixWorld(true);
  const bloc = monde.getObjectByName('bloc_claustra');
  if (bloc) {
    bloc.visible = false;
    const groupes = { maison: [], rue: [] };
    monde.traverse((o) => { const m = /^claustra_(maison|rue)_/.exec(o.name); if (m) groupes[m[1]].push(o); });
    const m4 = new THREE.Matrix4(), dec = new THREE.Matrix4();
    for (const [nom, reperes] of Object.entries(groupes)) {
      const total = reperes.reduce((n, r) => n + r.userData.nx * r.userData.nz, 0);
      const im = new THREE.InstancedMesh(bloc.geometry, argile('#b8613b', { grain: 1, rugosite: 0.92 }), total);
      let i = 0;
      for (const r of reperes) for (let x = 0; x < r.userData.nx; x++) for (let z = 0; z < r.userData.nz; z++) {
        dec.makeTranslation(0.2 * x + 0.1, 0.2 * z + 0.1, 0); m4.multiplyMatrices(r.matrixWorld, dec); im.setMatrixAt(i++, m4);
      }
      im.name = 'claustra_' + nom; im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = profondeur;
      im.computeBoundingSphere(); scene.add(im);
      if (nom === 'maison') { im.visible = false; caches.push(im); }
    }
  }
  for (const v of volumes) {
    const taille = v.getWorldScale(new THREE.Vector3());
    const n = Math.round(170 * (taille.x * taille.y + taille.y * taille.z + taille.x * taille.z) + 40);
    const f = feuillage(v, Math.min(n, 1600)); scene.add(f); vivants.push(f);
  }
  scene.add(poussiere());
  // Ce qui pousse hors de l'îlot (arbres voisins, kiosque) attend l'ouverture : rien ne flotte autour de l'îlot.
  const centreIlot = new THREE.Vector2(commun.uCentre.value.x, commun.uCentre.value.y), boite = new THREE.Box3(), c = new THREE.Vector3();
  scene.traverse((o) => {
    if (!(o.isMesh || o.isInstancedMesh) || caches.includes(o) || o.name.startsWith('lettre_')) return;
    if (!o.isInstancedMesh && !/^(palmier|flamboyant|kiosque)/.test(o.name)) return;
    if (o.isInstancedMesh) { o.computeBoundingBox(); boite.copy(o.boundingBox); } else boite.setFromObject(o);
    boite.getCenter(c);
    if (Math.hypot(c.x - centreIlot.x, c.z - centreIlot.y) > 6.8) { o.visible = false; caches.push(o); }
  });
  const tranche = new THREE.Mesh(new THREE.CylinderGeometry(7, 6.6, 1.6, 128, 1, true), new THREE.MeshStandardMaterial({ color: '#cdb391', roughness: 0.95 }));
  tranche.position.set(0, -0.8, 4); tranche.receiveShadow = true; scene.add(tranche); ilotTranche = tranche;
  portail = monde.getObjectByName('portail_metal');
  // Chaque lettre bascule autour de son pied : on la pose sur un pivot à sa base.
  for (const l of lettres) {
    const b = new THREE.Box3().setFromObject(l);
    const pivot = new THREE.Group(); pivot.position.set((b.min.x + b.max.x) / 2, b.min.y, b.min.z);
    l.parent.add(pivot); pivot.attach(l); l.userData.pivot = pivot; l.userData.chute = 0; l.userData.v = 0; l.userData.angle = 0;
  }
  pret();
}

// ── Caméra et contrôles ──
// Deux plans de caméra ; leur recul s'adapte à la largeur de l'écran pour que l'îlot, puis le quartier, tiennent entiers.
const PLANS = {
  ilot: { pos: new THREE.Vector3(8.5, 8.2, 25), cible: new THREE.Vector3(0, 1.9, 3.4), largeur: 16 },
  vue: { pos: new THREE.Vector3(29, 23, 39), cible: new THREE.Vector3(0, 3.6, -1.5), largeur: 30 },
};
const ILOT = { pos: new THREE.Vector3(), cible: new THREE.Vector3() }, VUE = { pos: new THREE.Vector3(), cible: new THREE.Vector3() };
function cadre() {
  const demiH = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
  for (const [nom, cible] of [['ilot', ILOT], ['vue', VUE]]) {
    const p = PLANS[nom], base = p.pos.distanceTo(p.cible);
    const f = Math.max(1, (p.largeur / 2) / Math.tan(demiH) / base);
    cible.cible.copy(p.cible); cible.pos.copy(p.pos).sub(p.cible).multiplyScalar(f).add(p.cible);
  }
}
const controles = new OrbitControls(camera, canvas);
controles.target.copy(ILOT.cible); controles.enableDamping = true; controles.dampingFactor = 0.07;
controles.enablePan = false; controles.minDistance = 9; controles.maxDistance = 62;
controles.minPolarAngle = 0.35; controles.maxPolarAngle = 1.32; controles.enabled = false;
controles.rotateSpeed = 0.55; controles.zoomSpeed = 0.7;

let composer = null, passeAO = null;
function postes() {
  if (leger) return;
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  ao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 });
  ao.blendIntensity = 0; passeAO = ao;
  composer.addPass(ao);
  composer.addPass(new OutputPass());
}

function taille() {
  const l = innerWidth, h = innerHeight;
  renderer.setSize(l, h, false); camera.aspect = l / h;
  // Sur un écran en hauteur, la caméra recule pour garder la maison entière.
  camera.fov = l / h < 0.8 ? 42 : 34; camera.updateProjectionMatrix();
  cadre(); const recul = VUE.pos.distanceTo(VUE.cible);
  controles.maxDistance = Math.max(62, recul * 1.3);
  scene.fog.near = recul * 1.2; scene.fog.far = recul * 3.2;
  if (tOuverture < 0) camera.position.copy(ILOT.pos);
  if (composer) composer.setSize(l, h);
}
addEventListener('resize', taille);
taille();

// ── L'entrée : le son, puis le monde qui s'ouvre ──
const entree = document.getElementById('entree'), boutonEntrer = document.getElementById('entrer'), boutonSon = document.getElementById('son');
const astuce = document.getElementById('astuce');
boutonSon.addEventListener('click', () => {
  avecSon = !avecSon; boutonSon.setAttribute('aria-pressed', String(avecSon));
  boutonSon.querySelector('span').textContent = avecSon ? 'Avec le son' : 'Sans le son';
  if (audio) gain.gain.setTargetAtTime(avecSon ? 0.3 : 0, audio.currentTime, 0.4);
});
function pret() {
  postes(); taille();
  document.getElementById('chargement').classList.add('fini');
  document.getElementById('charge-texte').textContent = 'Le quartier est prêt';
  setTimeout(() => entree.classList.add('visible'), 500);
  boutonEntrer.focus({ preventScroll: true });
}
boutonEntrer.addEventListener('click', () => {
  if (ouvert) return; ouvert = true;
  entree.classList.add('partie');
  tOuverture = horloge.getElapsed();
  for (const o of caches) o.visible = true;
  if (avecSon) lanceMusique();
  canvas.focus({ preventScroll: true });
});

let audio = null, gain = null;
async function lanceMusique() {
  audio = new AudioContext(); gain = audio.createGain(); gain.gain.value = 0; gain.connect(audio.destination);
  const tampon = await fetch('/son/musique.m4a').then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b));
  const src = audio.createBufferSource(); src.buffer = tampon; src.loop = true; src.connect(gain); src.start();
  gain.gain.setTargetAtTime(0.3, audio.currentTime, 1.6);
}
document.addEventListener('visibilitychange', () => {
  if (!audio) return;
  if (document.hidden) { gain.gain.setTargetAtTime(0, audio.currentTime, 0.2); document.title = 'À bientôt · Spynel Kouton'; }
  else { gain.gain.setTargetAtTime(avecSon ? 0.3 : 0, audio.currentTime, 0.6); document.title = 'Spynel Kouton · designer graphique et développeur, Cotonou'; }
});

// ── Toucher le monde : les lettres basculent, le portail coulisse ──
const rayon = new THREE.Raycaster(), souris = new THREE.Vector2();
let survol = null, appui = null;
function vise(e) {
  souris.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rayon.setFromCamera(souris, camera);
  const cibles = [...lettres, portail].filter(Boolean);
  const h = rayon.intersectObjects(cibles, false)[0];
  return h ? h.object : null;
}
canvas.addEventListener('pointermove', (e) => {
  survol = vise(e); canvas.style.cursor = survol ? 'pointer' : (controles.enabled ? 'grab' : 'default');
});
canvas.addEventListener('pointerdown', (e) => { appui = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!appui || Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 6) return;
  const o = vise(e); if (!o) return;
  if (o === portail) portailCible = portailCible ? 0 : 1;
  else pousse(o);
});
function pousse(l) {
  if (l.userData.chute) return;
  l.userData.chute = 1; l.userData.v = 2.2 + Math.random() * 0.6; l.userData.t = 0;
  astuce.classList.remove('visible');
}
// Clavier : Entrée sur le monde fait basculer les lettres une à une, O ouvre le portail.
let prochaine = 0;
canvas.addEventListener('keydown', (e) => {
  if (!ouvert) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (lettres.length) pousse(lettres[prochaine++ % lettres.length]); }
  if (e.key.toLowerCase() === 'o' && portail) portailCible = portailCible ? 0 : 1;
});

// ── La boucle ──
const horloge = new THREE.Timer(); horloge.connect(document);
const ease = (t) => 1 - Math.pow(1 - t, 3), easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const pointeur = new THREE.Vector2();
addEventListener('pointermove', (e) => pointeur.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
const tmpPos = new THREE.Vector3(), tmpCible = new THREE.Vector3();
let astuceMontree = false;

function boucle() {
  horloge.update(); const dt = Math.min(horloge.getDelta(), 0.05), t = horloge.getElapsed();
  commun.uTemps.value = t; commun.uVent.value = reduit ? 0.15 : 1;

  if (tOuverture < 0) {
    // Avant l'entrée : l'îlot respire, le pointeur fait pivoter légèrement la caméra.
    const r = reduit ? 0 : 1;
    tmpPos.copy(ILOT.pos).add(new THREE.Vector3(pointeur.x * 1.4 * r + Math.sin(t * 0.3) * 0.25 * r, -pointeur.y * 0.6 * r, 0));
    camera.position.lerp(tmpPos, 1 - Math.exp(-dt * 3)); camera.lookAt(ILOT.cible);
  } else {
    const d = reduit ? 0.001 : 4.8;
    const k = Math.min(1, (t - tOuverture) / d);
    commun.uRayon.value = 7 + (reduit ? 100 : (0.35 * easeIO(k) + 0.65 * Math.pow(k, 1.6)) * 95);
    commun.uBruit.value = Math.min(1, k * 6);
    if (ilotTranche) { ilotTranche.position.y = -0.8 - Math.min(1, k * 3) * 2; ilotTranche.visible = k < 0.4; }
    if (k < 1) {
      const e = easeIO(k);
      tmpPos.lerpVectors(ILOT.pos, VUE.pos, e); tmpPos.y += Math.sin(e * Math.PI) * 6;
      tmpCible.lerpVectors(ILOT.cible, VUE.cible, e);
      camera.position.copy(tmpPos); camera.lookAt(tmpCible); controles.target.copy(tmpCible);
    } else if (!controles.enabled) {
      if (reduit) camera.position.copy(VUE.pos);
      controles.enabled = true; controles.target.copy(VUE.cible); canvas.style.cursor = 'grab';
      if (!astuceMontree) { astuceMontree = true; astuce.classList.add('visible'); setTimeout(() => astuce.classList.remove('visible'), 6000); }
    }
    if (controles.enabled) controles.update();
  }

  // Les lettres : une bascule avec un peu de gravité, un rebond, puis elles se relèvent.
  for (const l of lettres) {
    const u = l.userData; if (!u.chute) continue;
    u.t += dt;
    if (u.chute === 1) {
      u.v += dt * 9.5; u.angle += u.v * dt;
      if (u.angle >= Math.PI / 2) { u.angle = Math.PI / 2; u.v *= -0.28; if (Math.abs(u.v) < 0.25) { u.chute = 2; u.t = 0; } }
    } else if (u.chute === 2 && u.t > 2.4) { u.chute = 3; }
    else if (u.chute === 3) { u.angle = Math.max(0, u.angle - dt * 1.8); if (u.angle === 0) u.chute = 0; }
    u.pivot.rotation.x = -u.angle;
  }
  // Le portail coulisse sur son rail.
  if (portail) { portailOuvert += (portailCible - portailOuvert) * (1 - Math.exp(-dt * 2.2)); portail.position.x = portailOuvert * 3.4; }

  // L'occlusion ne connaît pas le cercle : elle n'entre qu'une fois le quartier entièrement levé.
  const ouvertTout = commun.uRayon.value > 100;
  if (passeAO) passeAO.blendIntensity += ((ouvertTout ? 0.85 : 0) - passeAO.blendIntensity) * (1 - Math.exp(-dt * 2));
  if (composer && passeAO.blendIntensity > 0.01) composer.render(); else renderer.render(scene, camera);
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
