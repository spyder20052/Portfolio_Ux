// L'îlot : tranche verticale. Un coin de Cotonou en argile où Spynel se promène.
// Décor généré (HY 3D), mis en scène ici : lumière, vent, pétales, promenade, réactions au toucher.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { active, joue as bruit, prefere, sonActif, bilan } from './son.js'

const FOND = new THREE.Color('#efe6da')
const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700
// ?calme force le mouvement réduit (contrôle)
const calme = new URLSearchParams(location.search).has('calme') ? { matches: true } : matchMedia('(prefers-reduced-motion: reduce)')

// ---------- rendu, scène, caméra
const canvas = document.getElementById('monde')
const rendu = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
rendu.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2))
rendu.toneMapping = THREE.NeutralToneMapping
rendu.shadowMap.enabled = true
rendu.shadowMap.type = THREE.PCFSoftShadowMap
const scene = new THREE.Scene()
scene.background = FOND
scene.fog = new THREE.Fog(FOND, 17, 33)

const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 120)
const ctl = new OrbitControls(cam, canvas)
ctl.enablePan = false
ctl.enableDamping = true
ctl.dampingFactor = 0.08
ctl.minPolarAngle = 0.75
ctl.maxPolarAngle = 1.22
ctl.minAzimuthAngle = -0.55
ctl.maxAzimuthAngle = 0.55
ctl.rotateSpeed = 0.5
ctl.zoomSpeed = 0.6
ctl.keys = {}               // les flèches servent à marcher, pas à tourner la caméra
ctl.listenToKeyEvents = () => {}
const VISEE = new THREE.Vector3(0.2, 2.85, -2.1)
ctl.target.copy(VISEE)
cam.position.set(0.2, 7.6, 14.0)

// ---------- lumière de fin d'après-midi
const ciel = new THREE.HemisphereLight('#fff0dc', '#c49a74', 1.0)
scene.add(ciel)
const soleil = new THREE.DirectionalLight('#ffcf8f', 3.2)
soleil.position.set(-7, 10, 6)
soleil.castShadow = true
soleil.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 })
soleil.shadow.bias = -0.0004
soleil.shadow.normalBias = 0.03
soleil.shadow.radius = 3
scene.add(soleil)

// ---------- l'heure qui tourne : de la fin d'après-midi au crépuscule, et retour, en deux minutes et demie.
// Le soleil descend et rougit, le ciel passe au rose poudré, le lampadaire s'allume à la tombée du jour.
// ?heure=0..1 fige l'heure (contrôle) ; en mouvement réduit, elle reste à la fin d'après-midi.
const HEURES = [
  // h,  soleil,     force, hauteur, ciel haut,  ciel bas,  ciel, fond
  [0.0, '#ffcf8f', 3.2, 10, '#fff0dc', '#c49a74', 1.0, '#efe6da'],
  [0.55, '#ffb070', 2.7, 6.5, '#fbe0cf', '#c08d72', 1.0, '#f0dccd'],
  [1.0, '#ff9566', 2.0, 4, '#f3d2cc', '#a97c6e', 0.95, '#ead3cb'],
].map(([h, so, f, y, ch, cb, ci, fo]) => ({ h, so: new THREE.Color(so), f, y, ch: new THREE.Color(ch), cb: new THREE.Color(cb), ci, fo: new THREE.Color(fo) }))
const heureFixe = new URLSearchParams(location.search).get('heure')
const PERIODE = 150
let heure = 0
const _c = new THREE.Color()
function regleHeure (s) {
  heure = heureFixe !== null ? THREE.MathUtils.clamp(Number(heureFixe), 0, 1)
    : calme.matches ? 0 : 0.5 - 0.5 * Math.cos((s / PERIODE) * Math.PI * 2)
  const i = heure < HEURES[1].h ? 0 : 1
  const a = HEURES[i], b = HEURES[i + 1]
  const k = THREE.MathUtils.smoothstep(heure, a.h, b.h)
  soleil.color.lerpColors(a.so, b.so, k)
  soleil.intensity = THREE.MathUtils.lerp(a.f, b.f, k)
  // le soleil glisse vers l'horizon, à l'ouest : les ombres s'allongent
  const y = THREE.MathUtils.lerp(a.y, b.y, k)
  soleil.position.set(-7 - (10 - y) * 0.45, y, 6 - (10 - y) * 0.2)
  ciel.color.lerpColors(a.ch, b.ch, k)
  ciel.groundColor.lerpColors(a.cb, b.cb, k)
  ciel.intensity = THREE.MathUtils.lerp(a.ci, b.ci, k)
  FOND.copy(_c.lerpColors(a.fo, b.fo, k))
  scene.fog.color.copy(FOND)
}

// ---------- la promenade : une venelle pavée en S, qu'il parcourt en aller-retour
// le plan de l'îlot : la venelle traverse en arc doux ; tout ce qui est solide se tient en retrait,
// derrière les bordures, et rien ne se met en travers de sa route
const PLAN = {
  flamboyant: [-5.0, -5.0], palmier: [6.4, -4.7], palmier2: [9.8, -6.1],
  zem: [2.3, -2.5, 0.35], lampadaire: [3.7, -3.05, -1.25],
  seuil: [0.25, -4.1],
}
const TOUR = new THREE.CatmullRomCurve3([
  [-10, -3.2], [-6.5, -2.0], [-3, -0.9], [0.5, -0.4], [4, -1.0], [7, -2.2], [10.5, -3.8],
].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
const U_MIN = 0.2, U_MAX = 0.8
const LONG_TOUR = TOUR.getLength()

// ---------- le sol, peint comme un plan d'aménagement : dalles claires, venelle pavée bordée de crème,
// massifs taillés et fosses d'arbres (Cotonou d'aujourd'hui, pas une ruelle de terre)
const TAILLE = 48
const MASSIFS = [   // gazon taillé, bordure crème : [x, z, demi-largeur, demi-profondeur, arrondi]
  [0.6, 2.3, 3.0, 0.8, 0.5],
  [-2.0, -5.85, 1.15, 0.44, 0.2],
  [2.65, -5.85, 1.48, 0.44, 0.2],
]
const FOSSES = [[...PLAN.flamboyant, 1.9], [...PLAN.palmier, 1.25], [...PLAN.palmier2, 1.15]]   // [x, z, rayon]
function peintSol () {
  const W = mobile ? 1024 : 2048
  const c = document.createElement('canvas'); c.width = c.height = W
  const g = c.getContext('2d')
  const px = (x) => (x / TAILLE + 0.5) * W
  const m = (v) => v / TAILLE * W   // mètres -> pixels
  let graine = 11
  const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647)

  // dalles de béton clair, joints fins tous les 2 m, teinte qui varie d'une dalle à l'autre
  g.fillStyle = '#e7dcc9'; g.fillRect(0, 0, W, W)
  const D = m(2)
  for (let x = 0; x < W; x += D) for (let y = 0; y < W; y += D) {
    g.fillStyle = `rgba(${hasard() < 0.5 ? '255,250,240' : '196,178,152'},${0.03 + hasard() * 0.05})`
    g.fillRect(x, y, D, D)
  }
  g.strokeStyle = 'rgba(150,128,102,.11)'; g.lineWidth = Math.max(1, W / 1400)
  g.beginPath()
  for (let x = 0; x <= W; x += D) { g.moveTo(x, 0); g.lineTo(x, W) }
  for (let y = 0; y <= W; y += D) { g.moveTo(0, y); g.lineTo(W, y) }
  g.stroke()

  // Le seuil dessert la future vitrine. La baie du zém suit l'angle de la moto.
  function paveEspace (x, z, largeur, profondeur, angle, teinte, dalle) {
    g.save()
    g.translate(px(x), px(z))
    g.rotate(angle)
    const l = m(largeur), p = m(profondeur), pas = m(dalle)
    g.beginPath()
    g.roundRect(-l / 2, -p / 2, l, p, m(0.12))
    g.fillStyle = '#f3e8d4'; g.fill()
    g.beginPath()
    g.roundRect(-l / 2 + m(0.09), -p / 2 + m(0.09), l - m(0.18), p - m(0.18), m(0.06))
    g.clip()
    g.fillStyle = teinte; g.fillRect(-l / 2, -p / 2, l, p)
    for (let y = -p / 2, rang = 0; y < p / 2; y += pas, rang++) {
      for (let x = -l / 2 - (rang % 2) * pas; x < l / 2; x += pas * 2) {
        g.fillStyle = hasard() > 0.45 ? 'rgba(255,245,226,.20)' : 'rgba(93,78,65,.11)'
        g.fillRect(x + 0.5, y + 0.5, pas * 2 - 1, pas - 1)
      }
    }
    g.restore()
  }
  paveEspace(...PLAN.seuil, 1.8, 4.95, 0, '#b8aa98', 0.29)
  paveEspace(PLAN.zem[0], PLAN.zem[1], 2.6, 1.1, -PLAN.zem[2], '#aea295', 0.22)

  // la venelle : bande tracée le long du chemin
  g.lineCap = g.lineJoin = 'round'
  const points = TOUR.getSpacedPoints(200)
  const trace = (ctx, largeur, style, flou = 0) => {
    ctx.save(); if (flou) ctx.filter = `blur(${flou}px)`
    ctx.strokeStyle = style; ctx.lineWidth = m(largeur)
    ctx.beginPath(); points.forEach((p, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, px(p.x), px(p.z)))
    ctx.stroke(); ctx.restore()
  }
  const RUE = 2.3, BORD = 0.2
  trace(g, RUE + BORD * 2 + 0.25, 'rgba(120,98,76,.22)', m(0.12))   // ombre portée des bordures
  trace(g, RUE + BORD * 2, '#f2eadc')                                // bordures crème
  // pavés autobloquants en chevrons, gris chaud, posés dans un masque de la largeur de la rue
  const b = Math.max(2, m(0.1))   // petit côté d'un pavé
  const motif = document.createElement('canvas'); motif.width = motif.height = Math.round(b * 4)
  const mg = motif.getContext('2d'), T = motif.width
  mg.fillStyle = '#958e84'; mg.fillRect(0, 0, T, T)
  const joint = Math.max(0.6, b * 0.12)
  const pave = (x, y, w, h) => {
    const t = 168 + Math.floor(hasard() * 22)
    mg.fillStyle = `rgb(${t + 6},${t + 1},${t - 6})`
    for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) mg.fillRect(x + dx + joint / 2, y + dy + joint / 2, w - joint, h - joint)
  }
  for (let k = -2; k <= 2; k++) for (let n = -6; n <= 6; n++) {
    const x0 = (n + 4 * k) * b, y0 = n * b
    pave(((x0 % T) + T) % T, ((y0 % T) + T) % T, 2 * b, b)            // pavé couché
    pave(((x0 % T) + T) % T, (((y0 + b) % T) + T) % T, b, 2 * b)      // pavé debout
  }
  const masque = document.createElement('canvas'); masque.width = masque.height = W
  const mk = masque.getContext('2d'); mk.lineCap = mk.lineJoin = 'round'
  trace(mk, RUE, '#fff')
  mk.globalCompositeOperation = 'source-in'
  mk.fillStyle = mk.createPattern(motif, 'repeat'); mk.fillRect(0, 0, W, W)
  g.drawImage(masque, 0, 0)
  // la marche de la bordure : un filet d'ombre côté rue
  const filet = document.createElement('canvas'); filet.width = filet.height = W
  const fg = filet.getContext('2d'); fg.lineCap = fg.lineJoin = 'round'
  trace(fg, RUE, 'rgba(70,56,44,.35)')
  fg.globalCompositeOperation = 'destination-out'
  trace(fg, RUE - 0.12, '#000', m(0.03))
  g.drawImage(filet, 0, 0)

  // gazon taillé : bordure crème, herbe vert olive tachetée
  const herbe = (forme) => {
    g.save(); forme(); g.fillStyle = '#f2eadc'; g.fill(); g.restore()
    g.save(); forme(0.12); g.clip()
    g.fillStyle = '#8f9a55'; g.fillRect(0, 0, W, W)
    for (let i = 0; i < W * 3; i++) {
      g.fillStyle = hasard() < 0.5 ? 'rgba(70,84,38,.35)' : 'rgba(176,184,104,.35)'
      g.fillRect(hasard() * W, hasard() * W, Math.max(1, W / 1024), Math.max(1, W / 1024) * 2)
    }
    g.restore()
  }
  for (const [x, z, dx, dz, r] of MASSIFS) {
    herbe((retrait = 0) => { g.beginPath(); g.roundRect(px(x - dx + retrait), px(z - dz + retrait), m(2 * (dx - retrait)), m(2 * (dz - retrait)), m(r)) })
  }
  // fosses d'arbres : bordure crème, couvre-sol vert dense, quelques touffes plus sombres
  for (const [x, z, r] of FOSSES) {
    g.beginPath(); g.arc(px(x), px(z), m(r), 0, 7); g.fillStyle = '#f2eadc'; g.fill()
    g.save(); g.beginPath(); g.arc(px(x), px(z), m(r - 0.12), 0, 7); g.clip()
    g.fillStyle = '#86924c'; g.fillRect(0, 0, W, W)
    for (let i = 0; i < 260 * r * r; i++) {
      const a = hasard() * 7, d = Math.sqrt(hasard()) * (r - 0.12)
      g.fillStyle = hasard() < 0.6 ? 'rgba(96,112,52,.45)' : 'rgba(168,178,98,.4)'
      g.beginPath(); g.arc(px(x + Math.cos(a) * d), px(z + Math.sin(a) * d), m(0.08 + hasard() * 0.12), 0, 7); g.fill()
    }
    g.restore()
  }

  // grain
  const grain = g.getImageData(0, 0, W, W)
  for (let i = 0; i < grain.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 10
    grain.data[i] += n; grain.data[i + 1] += n; grain.data[i + 2] += n
  }
  g.putImageData(grain, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const sol = new THREE.Mesh(new THREE.PlaneGeometry(TAILLE, TAILLE).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ map: peintSol(), roughness: 1 }))
sol.receiveShadow = true
scene.add(sol)

// des ombres de nuages glissent lentement sur le sol (elles s'effacent quand le soleil se couche)
const nuages = { uNuages: { value: (() => {
  const W = 256, c = document.createElement('canvas'); c.width = c.height = W
  const g = c.getContext('2d')
  g.fillStyle = '#000'; g.fillRect(0, 0, W, W)
  let graine = 7
  const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 26; i++) {
    const x = hasard() * W, y = hasard() * W, r = 22 + hasard() * 46
    for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) {   // raccord sans couture
      const d = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r)
      d.addColorStop(0, 'rgba(255,255,255,0.55)'); d.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = d; g.fillRect(0, 0, W, W)
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
})() }, uDecal: { value: new THREE.Vector2() }, uOmbreNuage: { value: 0.32 } }
sol.material.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, nuages)
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vSol;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSol = (modelMatrix * vec4(position, 1.0)).xz;')
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vSol;\nuniform sampler2D uNuages;\nuniform vec2 uDecal;\nuniform float uOmbreNuage;')
    .replace('#include <map_fragment>', `#include <map_fragment>
      float nuage = texture2D(uNuages, vSol / 24.0 + uDecal).r;
      diffuseColor.rgb *= 1.0 - uOmbreNuage * smoothstep(0.3, 0.65, nuage);`)
}

// ---------- le vent : un balancement injecté dans les matières des arbres
const temps = { value: 0 }
function venteux (mesh, force, verdir = 0) {
  mesh.geometry.computeBoundingBox()
  const b = mesh.geometry.boundingBox
  const u = { uTemps: temps, uForce: { value: force }, uBas: { value: b.min.y }, uHaut: { value: b.max.y - b.min.y }, uSecousse: { value: 0 }, uVerdir: { value: verdir } }
  const injecte = (sh) => {
    Object.assign(sh.uniforms, u)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTemps, uForce, uBas, uHaut, uSecousse;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float h = clamp((position.y - uBas) / uHaut, 0.0, 1.0);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float w = h * h * uHaut * (uForce + uSecousse);
        transformed.x += w * (sin(uTemps * 1.2 + wp.x * 0.35) * 0.7 + sin(uTemps * 3.1 + wp.z * 1.7 + position.y * 2.0) * 0.18);
        transformed.z += w * (sin(uTemps * 0.9 + wp.x * 0.25 + 1.3) * 0.4);
        transformed.y += w * sin(uTemps * 2.3 + position.x * 3.0) * 0.08;`)
    // les feuilles olive tirent vers un vert plus frais ; le tronc (plus rouge que vert) n'est pas touché
    if (sh.fragmentShader) {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uVerdir;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float feuille = smoothstep(-0.01, 0.06, diffuseColor.g - diffuseColor.r) * uVerdir;
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.78, 1.04, 1.12), feuille);`)
    }
  }
  mesh.material = mesh.material.clone()
  mesh.material.onBeforeCompile = injecte
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  mesh.customDepthMaterial.onBeforeCompile = injecte
  return u
}

// ---------- les rafales : un front de vent traverse l'îlot d'ouest en est toutes les dix secondes environ,
// les arbres plient l'un après l'autre et les pétales posés au sol glissent devant lui
function rafale (x, t) {
  const phase = t * 0.095 - x * 0.038
  const f = phase - Math.floor(phase)
  const e = (f - 0.5) * 7
  return Math.exp(-(e * e)) * (0.65 + 0.35 * Math.sin(t * 0.23))
}

// ---------- où est un objet à l'écran, de -1 (gauche) à 1 (droite) : pour placer son bruit
const _ecran = new THREE.Vector3()
const panDe = (o) => _ecran.setFromMatrixPosition(o.matrixWorld).project(cam).x

// ---------- ressorts : chaque objet touché rebondit
const ressorts = []
function ressort (raideur = 140, amorti = 9) {
  const r = { x: 0, v: 0, raideur, amorti, coup (f) { this.v += f } }
  ressorts.push(r)
  return r
}

// ---------- chargement
const jauge = document.querySelector('.jauge i')
const gestion = new THREE.LoadingManager()
gestion.onProgress = (_, n, total) => { jauge.style.transform = `scaleX(${n / total})` }
const draco = new DRACOLoader(gestion)
if (typeof WebAssembly === 'object') draco.setDecoderPath(DRACO_GLTF_CONFIG)
const chargeur = new GLTFLoader(gestion).setDRACOLoader(draco.preload())
const charge = (nom) => new Promise((ok, ko) => chargeur.load(`/monde/${nom}.glb`, ok, undefined, ko))
const ombres = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })

const touchables = []   // { objet, quand }
const arbres = []
const ALLURE = Number(new URLSearchParams(location.search).get('allure')) || 1.5
let perso, melangeur, actions = {}, vitesseMarche = 0.9, piedBas = 0, piedHaut = 0.1

// versions web (reduit.py) : textures 512, sans relief, 12 000 à 18 000 faces ; ?lourd pour comparer aux originaux
const lourd = new URLSearchParams(location.search).has('lourd')
const MODELES = lourd ? ['perso-ilot', 'zem', 'palmier', 'flamboyant', 'lampadaire', 'lettres'] : ['perso-web', 'zem-web', 'palmier-web', 'flamboyant-web', 'lampadaire-web', 'lettres']
const [gPerso, gZem, gPalmier, gFlamboyant, gLampadaire, gLettres, gRue] = await Promise.all(
  [...MODELES, 'rue-atelier-web'].map(charge)
)

const rue = gRue.scene
ombres(rue)
rue.traverse((o) => { if (o.isMesh && o.material.transparent) o.castShadow = false })
scene.add(rue)
const portail = rue.getObjectByName('Portail_coulissant')
let portailOuvert = false
const entrer = document.querySelector('#entrer')
let visite, approche
async function basculePortail () {
  if (portailOuvert) return
  portailOuvert = true
  touches.clear()
  ctl.enabled = false
  entrer.disabled = true
  entrer.textContent = 'Ouverture…'
  cacheIndice()
  approche = { depart: cam.position.clone(), cible: ctl.target.clone(), temps: 0 }
  try {
    if (!visite) {
      const { creerVisite } = await import('./visite.js')
      visite = await creerVisite(charge, rendu, calme, sortir, gPerso)
    }
    approche.prete = true
  } catch (erreur) {
    console.error(erreur)
    sortir()
    entrer.textContent = 'Réessayer l’entrée ↗'
  }
}
function sortir () {
  cam.position.copy(approche.depart)
  ctl.target.copy(approche.cible)
  approche = null
  portailOuvert = false
  ctl.enabled = true
  cadre()
  entrer.hidden = entrer.disabled = false
  entrer.textContent = 'Entrer dans l’atelier ↗'
  canvas.inert = false
  entrer.focus()
}
entrer.addEventListener('click', basculePortail)
touchables.push({ objet: portail, quand: basculePortail })
const bache = rue.getObjectByName('Bache_kiosque')
const ventBache = { value: 0 }
const secoueBache = ressort(115, 5)
bache.traverse((o) => {
  if (!o.isMesh) return
  const plis = (shader) => {
    Object.assign(shader.uniforms, { uTemps: temps, uVentBache: ventBache })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTemps, uVentBache;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float libre = smoothstep(3.16, 4.12, position.z);
        float onde = sin(uTemps * 5.1 - position.x * 7.1) + 0.3 * sin(uTemps * 8.8 + position.x * 12.0);
        transformed.y += libre * libre * onde * uVentBache;`)
  }
  o.material = o.material.clone()
  o.material.onBeforeCompile = plis
  o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  o.customDepthMaterial.onBeforeCompile = plis
})
touchables.push({ objet: bache, quand: () => { if (!calme.matches) secoueBache.coup(1.2) } })

// les arbres
function poseArbre (gltf, x, z, echelle, rot, force, verdir = 0) {
  const a = gltf.scene.clone(true)
  a.position.set(x, 0, z); a.scale.setScalar(echelle); a.rotation.y = rot
  ombres(a)
  const vents = []
  a.traverse((m) => { if (m.isMesh) vents.push(venteux(m, force, verdir)) })
  const r = ressort(60, 4.5)
  arbres.push({ vents, r, force, x })
  touchables.push({ objet: a, quand: () => {
    r.coup(calme.matches ? 0 : 0.9); bruit('feuilles', { pan: panDe(a) })
    if (gltf === gFlamboyant && !calme.matches) faitTomber(10)
  } })
  scene.add(a)
  return a
}
const flamboyant = poseArbre(gFlamboyant, ...PLAN.flamboyant, 1, 0.4, 0.022)
const palmier = poseArbre(gPalmier, ...PLAN.palmier, 1, -0.6, 0.034, 1)
const palmier2 = poseArbre(gPalmier, ...PLAN.palmier2, 0.85, 1.9, 0.036, 1)

// le zém, garé derrière la bordure, le long de la venelle
const zem = gZem.scene
zem.position.set(PLAN.zem[0], 0, PLAN.zem[1])
zem.rotation.y = PLAN.zem[2]
ombres(zem)
scene.add(zem)
const rZem = ressort(220, 10)

// le lampadaire solaire, en retrait de la ruelle après le zém ; touché, il oscille sur son pied
// le modèle est centré sur l'ensemble mât + bras : on recale le pied du mât sur un pivot, pour qu'il
// tienne à l'endroit voulu et oscille autour de sa base ; tourné pour que le bras se penche vers la ruelle
const lampadaire = new THREE.Group()
gLampadaire.scene.position.set(-0.006, 0, 0.903)
lampadaire.add(gLampadaire.scene)
lampadaire.position.set(PLAN.lampadaire[0], 0, PLAN.lampadaire[1])
lampadaire.rotation.y = PLAN.lampadaire[2]
ombres(lampadaire)
scene.add(lampadaire)
const rLampe = ressort(90, 3.5)

// sa lampe : on la trouve dans le maillage (le bout du bras, en haut), on y pose une vitre qui brille,
// un halo, et une flaque de lumière chaude au sol. Aucune vraie lumière en plus : rien à payer sur téléphone.
const lumiere = (() => {
  lampadaire.updateMatrixWorld(true)
  let corps; lampadaire.traverse((o) => { if (o.isMesh) corps = o })
  const pos = corps.geometry.attributes.position
  const v = new THREE.Vector3(), pied = new THREE.Vector3(0, 0, 0)
  const pts = []
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); corps.localToWorld(v)
    pts.push({ p: v.clone(), d: Math.hypot(v.x - lampadaire.position.x, v.z - lampadaire.position.z) })
  }
  const loin = Math.max(...pts.filter((q) => q.p.y > 3).map((q) => q.d))
  const tete = pts.filter((q) => q.p.y > 3 && q.d > loin - 0.35)
  const centre = tete.reduce((c, q) => c.add(q.p), new THREE.Vector3()).divideScalar(tete.length)
  centre.y = Math.min(...tete.map((q) => q.p.y)) - 0.01

  const degrade = (c1, c2) => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, c1); r.addColorStop(1, c2)
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const additif = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })
  const vitre = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: '#fff1c9', transparent: true, opacity: 0, toneMapped: false }))
  vitre.rotation.x = Math.PI / 2
  vitre.position.copy(centre)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: degrade('rgba(255,214,150,0.9)', 'rgba(255,170,90,0)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }))
  halo.scale.setScalar(0.75)
  halo.position.copy(centre).y -= 0.05
  const flaque = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), additif(degrade('rgba(255,180,100,0.75)', 'rgba(255,150,80,0)')))
  flaque.rotation.x = -Math.PI / 2
  flaque.position.set(centre.x, 0.02, centre.z)
  // vitre et halo suivent l'oscillation du mât ; la flaque reste au sol
  for (const o of [vitre, halo]) lampadaire.worldToLocal(o.position)
  lampadaire.add(vitre, halo)
  scene.add(flaque)
  return { vitre, halo, flaque, centre }
})()
touchables.push({ objet: lampadaire, quand: () => rLampe.coup(calme.matches ? 0 : 1.6) })

// ---------- le nom, planté dans un massif de gazon devant la venelle : touché, il tombe à la renverse en vague
// à partir de la lettre touchée, reste couché (lisible d'en haut), puis se relève d'un ressort
const NOM = { x: 0.6, z: 2.25, echelle: 0.74 }
const encre = new THREE.MeshStandardMaterial({ color: '#2a2421', roughness: 0.42 })
const lettres = []
const nom = new THREE.Group()
nom.position.set(NOM.x, 0, NOM.z)
nom.rotation.y = -0.06
nom.scale.setScalar(NOM.echelle)
scene.add(nom)
for (const m of [...gLettres.scene.children].sort((a, b) => a.position.x - b.position.x)) {
  m.geometry.computeBoundingBox()
  const prof = m.geometry.boundingBox.max.z - m.geometry.boundingBox.min.z
  const pivot = new THREE.Group()               // le pivot est l'arête arrière du pied : elle tombe en arrière
  pivot.position.set(m.position.x, 0, -prof / 2)
  m.position.set(0, 0, prof / 2)
  m.material = encre
  m.castShadow = m.receiveShadow = true
  pivot.add(m)
  nom.add(pivot)
  const l = { pivot, a: 0, v: 0, etat: 0, attend: 0, repos: 0 }
  lettres.push(l)
  touchables.push({ objet: m, quand: () => renverse(lettres.indexOf(l)) })
}
function renverse (depuis) {
  if (calme.matches) return
  lettres.forEach((l, i) => {
    if (l.etat !== 0) return
    l.etat = 1; l.v = 0.6; l.attend = Math.abs(i - depuis) * 0.11
  })
}
function lettresAvancent (dt) {
  for (const l of lettres) {
    if (l.etat === 1) {                           // elle bascule, accélère, rebondit dans le gazon
      if ((l.attend -= dt) > 0) continue
      l.v += dt * 11 * Math.max(0.25, Math.sin(l.a + 0.3)); l.a += l.v * dt
      if (l.a >= Math.PI / 2) {
        l.a = Math.PI / 2
        if (l.v > 2) bruit('pas', { pan: panDe(l.pivot), volume: 0.8, hauteur: -0.35 })
        l.v *= -0.3
        if (Math.abs(l.v) < 0.35) { l.etat = 2; l.repos = 2.6 + lettres.indexOf(l) * 0.12 }
      }
    } else if (l.etat === 2) {                    // couchée, le temps de lire
      if ((l.repos -= dt) <= 0) { l.etat = 3; l.v = 0 }
    } else if (l.etat === 3) {                    // elle se relève d'un ressort, dépasse un peu, revient
      l.v += (-38 * l.a - 5.5 * l.v) * dt; l.a += l.v * dt
      if (Math.abs(l.a) < 0.004 && Math.abs(l.v) < 0.03) { l.a = 0; l.v = 0; l.etat = 0 }
    }
    l.pivot.rotation.x = -l.a
  }
  // Spynel qui marche dedans les fait tomber
  if (calme.matches) return
  lettres.forEach((l, i) => {
    if (l.etat !== 0) return
    l.pivot.getWorldPosition(_pied)
    if (Math.hypot(perso.position.x - _pied.x, perso.position.z - (_pied.z + 0.1)) < 0.5) renverse(i)
  })
}
const _pied = new THREE.Vector3()
touchables.push({ objet: zem, quand: () => { rZem.coup(calme.matches ? 0 : 4.2); bruit('klaxon', { pan: panDe(zem), hauteur: 0.03 }) } })

// Spynel
perso = gPerso.scene
ombres(perso)
scene.add(perso)
melangeur = new THREE.AnimationMixer(perso)
for (const clip of gPerso.animations) {
  // les doigts ne se voient pas à cette distance : on économise leur calcul
  clip.tracks = clip.tracks.filter((t) => !/(thumb|index|middle|ring|pinky)_0/.test(t.name))
  actions[clip.name] = melangeur.clipAction(clip)
}
const rPerso = ressort(260, 12)
touchables.push({ objet: perso, quand: () => {
  rPerso.coup(calme.matches ? 0 : 3); dire()
  if (!calme.matches && etat !== 'manuel') {
    if (joue === 'Interact') joue = null   // pour rejouer le geste depuis le début
    etat = 'salue'; minuteur = DUREE_GESTE + 0.3
  }
} })

// vitesse de marche lue dans l'animation, pour que les pieds ne glissent pas
{
  const clip = actions.Walk_Loop.getClip()
  const pied = perso.getObjectByName('foot_l')
  const v = new THREE.Vector3()
  let mn = Infinity, mx = -Infinity
  actions.Walk_Loop.play()
  piedBas = Infinity; piedHaut = -Infinity
  for (let i = 0; i <= 48; i++) {
    melangeur.setTime(clip.duration * i / 48)
    perso.updateMatrixWorld(true)
    perso.worldToLocal(pied.getWorldPosition(v))
    mn = Math.min(mn, v.z); mx = Math.max(mx, v.z)
    piedBas = Math.min(piedBas, v.y); piedHaut = Math.max(piedHaut, v.y)
  }
  actions.Walk_Loop.stop()
  melangeur.setTime(0)
  if (mx - mn > 0.05) vitesseMarche = 2 * (mx - mn) / clip.duration
  // retour du 20/12 : « trop lent ». On presse le pas plutôt que de faire glisser les pieds :
  // l'animation et l'avance accélèrent ensemble
  actions.Walk_Loop.timeScale = ALLURE
  vitesseMarche *= ALLURE
}

// ---------- les pétales du flamboyant
const NB_PETALES = mobile ? 40 : 90
const petales = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(0.09, 0.06),
  new THREE.MeshStandardMaterial({ color: '#e0492a', roughness: 0.8, side: THREE.DoubleSide }),
  NB_PETALES)
petales.castShadow = false
scene.add(petales)
const P = Array.from({ length: NB_PETALES }, () => ({ p: new THREE.Vector3(), r: new THREE.Euler(), vr: 0, pose: 0 }))
function lache (e, partout) {
  const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 3.4
  e.p.set(flamboyant.position.x + Math.cos(a) * d, partout ? Math.random() * 4.6 : 3.6 + Math.random() * 1.2, flamboyant.position.z + Math.sin(a) * d)
  e.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6)
  e.vr = 1 + Math.random() * 2
  e.pose = 0
}
P.forEach((e) => lache(e, true))
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _un = new THREE.Vector3(1, 1, 1)
function petalesAvancent (dt, t) {
  P.forEach((e, i) => {
    const g = rafale(e.p.x, t)
    if (e.p.y > 0.02) {
      e.p.y -= dt * (0.45 - g * 0.22)
      e.p.x += dt * (0.3 + g * 0.9 + Math.sin(t * 0.7 + i) * 0.25)
      e.r.x += dt * e.vr * g * 2
      e.p.z += dt * Math.sin(t * 1.3 + i * 2.1) * 0.2
      e.r.x += dt * e.vr; e.r.y += dt * e.vr * 0.7
    } else {
      // posé : la rafale le fait glisser et sautiller sur les pavés
      e.r.x = -Math.PI / 2
      if (g > 0.3) {
        e.p.x += dt * g * 0.7
        e.p.z += dt * g * 0.35 * Math.sin(i * 1.7)
        e.r.y += dt * g * 5 * (i % 2 ? 1 : -1)
        e.p.y = 0.012 + g * 0.05 * Math.abs(Math.sin(t * 11 + i))
      } else e.p.y = 0.012
      e.pose += dt
      if (e.pose > 6 + (i % 7) || e.p.x > flamboyant.position.x + 6.5) lache(e, false)
    }
    _m.compose(e.p, _q.setFromEuler(e.r), _un)
    petales.setMatrixAt(i, _m)
  })
  petales.instanceMatrix.needsUpdate = true
}

// le flamboyant secoué lâche une poignée de pétales
function faitTomber (n) {
  const enHaut = P.filter((e) => e.p.y <= 0.02).slice(0, n)
  for (const e of enHaut) lache(e, false)
}

// ---------- la poussière dorée dans le soleil, puis les papillons de nuit autour de la lampe
const NB_POUSSIERE = mobile ? 90 : 180, NB_PAPILLONS = 12
const airs = { uTemps: temps, uJour: { value: 1 }, uLampe: { value: 0 }, uTete: { value: lumiere.centre.clone() }, uPixel: { value: rendu.getPixelRatio() } }
const poussiere = (() => {
  const n = NB_POUSSIERE + NB_PAPILLONS
  const pos = new Float32Array(n * 3), graine = new Float32Array(n), papillon = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 22, 0.3 + Math.random() * 5.5, -9 + Math.random() * 13], i * 3)
    graine[i] = Math.random()
    papillon[i] = i >= NB_POUSSIERE ? 1 : 0
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aGraine', new THREE.BufferAttribute(graine, 1))
  g.setAttribute('aPapillon', new THREE.BufferAttribute(papillon, 1))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: airs,
    vertexShader: `uniform float uTemps, uJour, uLampe, uPixel; uniform vec3 uTete; attribute float aGraine, aPapillon; varying float vA; varying vec3 vC;
      void main () {
        vec3 p = position; float t = uTemps;
        if (aPapillon > 0.5) {
          // des orbites nerveuses sous la lampe, chacun à son rythme
          float a = t * (2.0 + aGraine * 3.0) + aGraine * 40.0;
          float r = 0.25 + 0.35 * fract(aGraine * 7.3) + 0.08 * sin(t * 9.0 + aGraine * 50.0);
          p = uTete + vec3(cos(a) * r, -0.15 - 0.45 * fract(aGraine * 3.1) + 0.12 * sin(t * 5.0 + aGraine * 20.0), sin(a * 1.3) * r);
          vA = uLampe * (0.55 + 0.45 * sin(t * 17.0 + aGraine * 90.0));
          vC = vec3(1.0, 0.93, 0.78);
        } else {
          // la poussière dérive avec l'air et monte doucement, en scintillant dans le soleil
          float v = 0.12 + aGraine * 0.1;
          p.x = mod(p.x + t * v * 2.5 + 11.0, 22.0) - 11.0;
          p.y = 0.3 + mod(p.y - 0.3 + t * v * 0.6, 5.5);
          p.x += sin(t * 0.7 + aGraine * 30.0) * 0.4; p.z += cos(t * 0.5 + aGraine * 12.0) * 0.4;
          vA = uJour * (0.25 + 0.75 * (0.5 + 0.5 * sin(t * (1.5 + aGraine * 2.0) + aGraine * 40.0)));
          vC = vec3(1.0, 0.86, 0.58);
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (aPapillon > 0.5 ? 5.5 : 3.0 + aGraine * 4.0) * uPixel * (14.0 / -mv.z);
      }`,
    fragmentShader: `varying float vA; varying vec3 vC;
      void main () { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC, vA * (1.0 - smoothstep(0.05, 0.5, d)) * 0.9); }`,
  })
  const pts = new THREE.Points(g, m)
  pts.frustumCulled = false
  scene.add(pts)
  return pts
})()

// ---------- ce qu'on ne traverse pas : troncs, zém, mât (des cercles au sol)
const OBSTACLES = []
const CORPS = 0.24
function ajouteBord (x1, z1, x2, z2, r) {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.35))
  const bord = Array.from({ length: n + 1 }, (_, i) => ({
    x: THREE.MathUtils.lerp(x1, x2, i / n),
    z: THREE.MathUtils.lerp(z1, z2, i / n),
    r,
  }))
  OBSTACLES.push(...bord)
  return bord
}
// Empreintes des constructions dans le modèle Blender, avec un passage au centre du muret.
ajouteBord(-7.85, -6.42, -0.63, -6.42, 0.19)
ajouteBord(1.17, -6.42, 8.02, -6.42, 0.19)
const obstaclePortail = ajouteBord(-0.52, -6.49, 1.02, -6.49, 0.09)
const portailFerme = obstaclePortail.map(({ x }) => x)
for (const [x, z, largeur, profondeur] of [[0.25, -7.55, 5.44, 3.7], [-5.15, -8.05, 4.56, 3.27], [5.75, -8.38, 4.56, 3.27]]) {
  const g = x - largeur / 2, d = x + largeur / 2
  ajouteBord(g, z, d, z, 0.17)
  ajouteBord(g, z, g, z - profondeur, 0.17)
  ajouteBord(d, z, d, z - profondeur, 0.17)
}
ajouteBord(-5.01, 2.44, -3.29, 2.44, 0.24)
ajouteBord(3.54, 2.47, 4.74, 2.47, 0.33)
for (const z of [2.18, 2.58, 2.98]) ajouteBord(5.42, z, 6.88, z, 0.30)
ajouteBord(5.26, 3.55, 5.26, 3.55, 0.25)
{
  OBSTACLES.push({ x: flamboyant.position.x, z: flamboyant.position.z, r: 0.5 })
  OBSTACLES.push({ x: palmier.position.x, z: palmier.position.z, r: 0.32 })
  OBSTACLES.push({ x: palmier2.position.x, z: palmier2.position.z, r: 0.3 })
  OBSTACLES.push({ x: lampadaire.position.x, z: lampadaire.position.z, r: 0.2 })
  // le zém : sa boîte mesurée à plat, puis une file de cercles le long de sa longueur
  const rot = zem.rotation.y
  zem.rotation.y = 0; zem.updateMatrixWorld(true)
  const b = new THREE.Box3().setFromObject(zem)
  zem.rotation.y = rot; zem.updateMatrixWorld(true)
  const lx = b.max.x - b.min.x, lz = b.max.z - b.min.z, long = lx > lz
  const cx = (b.max.x + b.min.x) / 2 - zem.position.x, cz = (b.max.z + b.min.z) / 2 - zem.position.z
  const r = Math.min(lx, lz) / 2, n = 4
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1) - 0.5) * (Math.max(lx, lz) - 2 * r)
    const x = cx + (long ? t : 0), z = cz + (long ? 0 : t)
    OBSTACLES.push({ x: zem.position.x + x * Math.cos(rot) + z * Math.sin(rot), z: zem.position.z - x * Math.sin(rot) + z * Math.cos(rot), r })
  }
}
// repousse un point hors des obstacles : il glisse le long, comme on contourne un arbre
function degage (p) {
  for (const o of OBSTACLES) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = o.r + CORPS
    if (d >= min) continue
    if (d < 1e-4) { p.x = o.x + min; continue }
    p.x = o.x + dx / d * min; p.z = o.z + dz / d * min
  }
  return p
}
// face à un obstacle droit devant, il prend le côté le plus court au lieu de buter
function contourne (d) {
  for (const o of OBSTACLES) {
    const ox = o.x - perso.position.x, oz = o.z - perso.position.z, dist = Math.hypot(ox, oz)
    if (dist > o.r + CORPS + 0.5) continue
    const devant = (ox * d.x + oz * d.z) / dist
    if (devant < 0.85) continue
    const cote = Math.sign(ox * d.z - oz * d.x) || 1
    d.set(d.x * 0.3 + cote * -d.z * 0.95, 0, d.z * 0.3 + cote * d.x * 0.95).normalize()
  }
  return d
}

// ---------- la promenade de Spynel
let etat = 'balade'      // balade, bout, arret, aller, attente, rejoint, manuel, salue
let sens = 1
let u = 0, minuteur = 0, joue = null
const cible = new THREE.Vector3()
const dir = new THREE.Vector3()
let cap = 0
// le point du tour le plus proche du zém : il s'y arrête pour lui parler
const uZem = (() => {
  let best = 0, d = Infinity
  for (let i = 0; i < 200; i++) {
    const q = TOUR.getPointAt(i / 200).distanceTo(zem.position)
    if (q < d) { d = q; best = i / 200 }
  }
  return best
})()
let dejaArrete = false

// gestes joués une fois (la main tendue), les autres en boucle
for (const nom of ['Interact']) { actions[nom].setLoop(THREE.LoopOnce, 1); actions[nom].clampWhenFinished = true }
const DUREE_GESTE = actions.Interact.getClip().duration
let geste = 0
function anime (nom, fondu = 0.3) {
  if (joue === nom) return
  const a = actions[nom]
  a.reset().setEffectiveWeight(1).fadeIn(fondu).play()
  if (joue) actions[joue].fadeOut(fondu)
  joue = nom
}
function tourneVers (x, z, dt, vite = 7) {
  const voulu = Math.atan2(x - perso.position.x, z - perso.position.z)
  let d = voulu - cap
  d = Math.atan2(Math.sin(d), Math.cos(d))
  cap += d * Math.min(1, dt * vite)
  perso.rotation.y = cap
  return Math.abs(d)
}
function marcheVers (x, z, dt) {
  const ecart = tourneVers(x, z, dt)
  dir.set(x - perso.position.x, 0, z - perso.position.z)
  const reste = dir.length()
  // il ralentit dans les virages serrés, comme quelqu'un qui marche
  const pas = Math.min(reste, vitesseMarche * dt * (ecart > 1.2 ? 0.35 : 1))
  perso.position.addScaledVector(contourne(dir.normalize()), pas)
  return reste
}
const plusProcheU = (p) => {
  let best = 0, d = Infinity
  for (let i = 0; i < 120; i++) {
    const q = TOUR.getPointAt(i / 120).distanceToSquared(p)
    if (q < d) { d = q; best = i / 120 }
  }
  return best
}

u = 0.32
perso.position.copy(TOUR.getPointAt(u))
anime(calme.matches ? 'Idle_Loop' : 'Walk_Loop', 0)

const touches = new Set()
function spynelAvance (dt) {
  if (calme.matches && etat === 'balade') { anime('Idle_Loop'); return }
  if (touches.size) etat = 'manuel'
  switch (etat) {
    case 'balade': {
      anime('Walk_Loop')
      const avant = u
      u += sens * vitesseMarche * dt / LONG_TOUR
      if (u > U_MAX || u < U_MIN) {
        u = THREE.MathUtils.clamp(u, U_MIN, U_MAX); sens = -sens; etat = 'bout'
        // au bout, il fait quelque chose : sous le flamboyant il s'accroupit vers les pétales,
        // de l'autre côté il esquisse quelques pas de danse si la musique joue
        const sousArbre = u < 0.5
        geste = sousArbre ? (Math.random() < 0.75 ? 1 : 0) : (sonActif() && Math.random() < 0.6 ? 2 : 0)
        minuteur = geste === 1 ? 4 : geste === 2 ? 6 : 2.4
      }
      const p = TOUR.getPointAt(u)
      const loin = TOUR.getPointAt(THREE.MathUtils.clamp(u + sens * 0.015, 0, 1))
      tourneVers(loin.x, loin.z, dt, 5)
      perso.position.lerp(p, Math.min(1, dt * 6))
      const passe = (avant - uZem) * (u - uZem) <= 0
      if (passe && !dejaArrete) { etat = 'arret'; minuteur = DUREE_GESTE + 2.4; dejaArrete = true }
      if (Math.abs(u - uZem) > 0.08) dejaArrete = false
      break
    }
    case 'bout': {
      if (geste === 1 && minuteur > 0.9) {
        anime('Crouch_Idle_Loop', 0.45)
        tourneVers(flamboyant.position.x, flamboyant.position.z, dt, 2)
      } else if (geste === 2 && minuteur > 0.6) {
        anime('Dance_Loop', 0.5)
        tourneVers(cam.position.x, cam.position.z, dt, 2)
      } else {
        anime('Idle_Loop', 0.4)
        const loin = TOUR.getPointAt(THREE.MathUtils.clamp(u + sens * 0.03, 0, 1))
        tourneVers(loin.x, loin.z, dt, 2)
      }
      if ((minuteur -= dt) <= 0) etat = 'balade'
      break
    }
    case 'arret': {
      // il pose la main sur son zém, puis lui parle
      anime(minuteur > 2.4 ? 'Interact' : 'Idle_Talking_Loop', 0.35)
      tourneVers(zem.position.x, zem.position.z, dt, 3)
      if ((minuteur -= dt) <= 0) etat = 'balade'
      break
    }
    case 'aller': {
      anime('Walk_Loop')
      if (marcheVers(cible.x, cible.z, dt) < 0.08) { etat = 'attente'; minuteur = 5 }
      break
    }
    case 'attente': {
      anime('Idle_Loop', 0.4)
      if ((minuteur -= dt) <= 0) { u = THREE.MathUtils.clamp(plusProcheU(perso.position), U_MIN, U_MAX); etat = 'rejoint' }
      break
    }
    case 'rejoint': {
      anime('Walk_Loop')
      const p = TOUR.getPointAt(u)
      if (marcheVers(p.x, p.z, dt) < 0.1) etat = 'balade'
      break
    }
    case 'salue': {
      // touché : il se tourne vers toi et te tend la main, puis reprend sa route
      tourneVers(cam.position.x, cam.position.z, dt, 6)
      anime('Interact', 0.25)
      if ((minuteur -= dt) <= 0) { u = THREE.MathUtils.clamp(plusProcheU(perso.position), U_MIN, U_MAX); etat = 'rejoint' }
      break
    }
    case 'manuel': {
      if (!touches.size) { anime('Idle_Loop', 0.25); etat = 'attente'; minuteur = 6; break }
      // les flèches suivent la caméra
      const av = new THREE.Vector3().subVectors(ctl.target, cam.position).setY(0).normalize()
      const dr = new THREE.Vector3(-av.z, 0, av.x)
      const m = new THREE.Vector3()
      if (touches.has('haut')) m.add(av)
      if (touches.has('bas')) m.sub(av)
      if (touches.has('droite')) m.add(dr)
      if (touches.has('gauche')) m.sub(dr)
      if (m.lengthSq() < 1e-4) break
      anime('Walk_Loop', 0.2)
      m.normalize()
      tourneVers(perso.position.x + m.x, perso.position.z + m.z, dt, 10)
      perso.position.addScaledVector(contourne(m), vitesseMarche * dt)
      break
    }
  }
  // il reste sur l'îlot, et ne traverse rien
  const r = Math.hypot(perso.position.x, perso.position.z)
  if (r > 11) perso.position.multiplyScalar(11 / r)
  degage(perso.position)
}

// ---------- les pas : un bruit quand un pied se pose, seulement s'il marche vraiment
const pieds = ['foot_l', 'foot_r'].map((n) => ({ os: perso.getObjectByName(n), leve: false }))
const _p = new THREE.Vector3()
function ecouteLesPas () {
  if (!sonActif() || !actions.Walk_Loop.isRunning() || actions.Walk_Loop.getEffectiveWeight() < 0.6) return
  const course = piedHaut - piedBas
  for (const f of pieds) {
    perso.worldToLocal(f.os.getWorldPosition(_p))
    const h = (_p.y - piedBas) / course
    if (h > 0.45) f.leve = true
    else if (f.leve && h < 0.15) { f.leve = false; bruit('pas', { pan: panDe(perso) * 0.6, hauteur: 0.12 }) }
  }
}

// ---------- le son : un bouton, et le choix d'avant repris au premier geste
const boutonSon = document.getElementById('son')
function montreSon (oui) {
  boutonSon.setAttribute('aria-pressed', String(oui))
  boutonSon.querySelector('span').textContent = oui ? 'Couper le son' : 'Mettre le son'
}
boutonSon.addEventListener('click', () => { const oui = !sonActif(); active(oui); montreSon(oui) })
if (prefere()) {
  montreSon(true)
  const reprend = () => { if (prefere() && !sonActif()) active(true); removeEventListener('pointerdown', reprend); removeEventListener('keydown', reprend) }
  addEventListener('pointerdown', reprend)
  addEventListener('keydown', reprend)
}

// ---------- toucher, cliquer, flèches
const indice = document.getElementById('indice')
indice.textContent = mobile ? 'Touche le sol pour me faire marcher' : 'Clique le sol, ou marche avec les flèches'
let indiceVu = false
// le rayon part de la caméra telle qu'on la voit, respiration comprise : le clic tombe là où on vise
function viseDepuis (s) {
  cam.position.add(respire); cam.updateMatrixWorld()
  rayon.setFromCamera(s, cam)
  cam.position.sub(respire); cam.updateMatrixWorld()
}
function cacheIndice () { if (!indiceVu) { indiceVu = true; setTimeout(() => indice.classList.remove('visible'), 900) } }
function dire () { /* réservé au son : un petit « Yo ! » quand on le touche */ }

const rayon = new THREE.Raycaster()
const souris = new THREE.Vector2()
let appui = null
canvas.addEventListener('pointerdown', (e) => { appui = { x: e.clientX, y: e.clientY, t: performance.now() } })
canvas.addEventListener('pointerup', (e) => {
  if (portailOuvert || !appui) return
  const bouge = Math.hypot(e.clientX - appui.x, e.clientY - appui.y)
  const long = performance.now() - appui.t
  appui = null
  if (bouge > 8 || long > 500) return
  souris.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  viseDepuis(souris)
  // le plus proche gagne : un arbre derrière le zém ne doit pas voler le toucher
  let pres = null, dPres = Infinity
  for (const t of touchables) {
    const h = rayon.intersectObject(t.objet, true)[0]
    if (h && h.distance < dPres) { dPres = h.distance; pres = t }
  }
  const sur = rayon.intersectObject(sol)[0]
  if (pres && (!sur || dPres < sur.distance)) { pres.quand(); cacheIndice(); return }
  if (sur) {
    cible.copy(sur.point).setY(0)
    const r = Math.hypot(cible.x, cible.z)
    if (r > 10.5) cible.multiplyScalar(10.5 / r)
    degage(cible)
    etat = 'aller'
    marque(cible)
    cacheIndice()
  }
})
canvas.addEventListener('pointermove', (e) => {
  if (mobile || portailOuvert) return
  souris.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  viseDepuis(souris)
  canvas.style.cursor = touchables.some((t) => rayon.intersectObject(t.objet, true).length) ? 'pointer' : 'default'
})
const FLECHES = { ArrowUp: 'haut', KeyW: 'haut', KeyZ: 'haut', ArrowDown: 'bas', KeyS: 'bas', ArrowLeft: 'gauche', KeyA: 'gauche', KeyQ: 'gauche', ArrowRight: 'droite', KeyD: 'droite' }
addEventListener('keydown', (e) => {
  if (portailOuvert) return
  if (e.code === 'KeyP' && !e.repeat && !e.altKey && !e.metaKey && !e.ctrlKey && document.activeElement === canvas) {
    basculePortail()
    return
  }
  if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement === canvas) { e.preventDefault(); renverse(0); cacheIndice(); return }
  const f = FLECHES[e.code]
  if (!f || e.altKey || e.metaKey || e.ctrlKey) return
  if (document.activeElement !== canvas && document.activeElement !== document.body) return
  e.preventDefault()
  touches.add(f)
  cacheIndice()
})
addEventListener('keyup', (e) => { const f = FLECHES[e.code]; if (f) touches.delete(f) })
addEventListener('blur', () => touches.clear())

// la marque au sol, là où il va
const anneau = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 40).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#90563a', transparent: true, opacity: 0, depthWrite: false }))
anneau.position.y = 0.015
scene.add(anneau)
let vieAnneau = 0
function marque (p) { anneau.position.set(p.x, 0.015, p.z); vieAnneau = 1 }

// ---------- cadrage : l'îlot tient dans l'écran, portrait compris
let portrait = false
function cadre () {
  const w = innerWidth, h = innerHeight
  rendu.setSize(w, h, false)
  cam.aspect = w / h
  // en portrait, on recule et on prend un peu plus de hauteur
  cam.fov = w / h < 0.8 ? 38 : 30
  cam.updateProjectionMatrix()
  // il faut voir la ruelle en largeur et la couronne du flamboyant en hauteur
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)
  portrait = cam.aspect < 0.8
  // en portrait on serre sur Spynel et la caméra le suit de plus près
  const d = portrait ? Math.max(15.6, 3.1 / (t * cam.aspect)) : Math.max(12, 7.4 / (t * cam.aspect), 6.15 / t)
  scene.fog.near = d * 1.05
  scene.fog.far = d * 2.15
  ctl.minDistance = d * 0.6
  ctl.maxDistance = d * 1.25
  const dirCam = cam.position.clone().sub(ctl.target).normalize()
  cam.position.copy(ctl.target).addScaledVector(dirCam, d)
}
addEventListener('resize', cadre)
cadre()

// ---------- la boucle
const horloge = new THREE.Timer()
horloge.connect(document)
const suivi = new THREE.Vector3()
// ?mesure : un compteur discret pour juger la fluidité sur un vrai téléphone (médiane et pire image sur 5 s)
const mesure = new URLSearchParams(location.search).has('mesure') && document.body.appendChild(Object.assign(document.createElement('output'), {
  style: 'position:fixed;z-index:9;left:.6rem;bottom:.6rem;font:12px/1.3 ui-monospace,monospace;background:#1d1a17cc;color:#fff;padding:.35rem .5rem;border-radius:6px;pointer-events:none;white-space:pre'
}))
const durees = []
let tPrec = 0
function compte (t) {
  if (tPrec) durees.push(t - tPrec)
  tPrec = t
  if (durees.length < 150) return
  const tri = [...durees].sort((x, y) => x - y)
  const med = tri[tri.length >> 1], pire = tri[Math.floor(tri.length * 0.95)]
  const gl = rendu.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info')
  mesure.textContent = `${Math.round(1000 / med)} i/s · 95 % < ${pire.toFixed(0)} ms\n${innerWidth}×${innerHeight} ×${rendu.getPixelRatio()} · ${rendu.info.render.triangles} tri\n${ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''}`
  durees.length = 0
}

const respire = new THREE.Vector3(), pointeur = new THREE.Vector2(), lisse = new THREE.Vector2()
if (!mobile) addEventListener('pointermove', (e) => pointeur.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1))
function boucle (t) {
  horloge.update(t)
  if (mesure) compte(t)
  const d0 = horloge.getDelta()
  const dt = Number.isFinite(d0) ? Math.min(d0, 1 / 20) : 0
  const s = horloge.getElapsed()
  const doux = !calme.matches
  if (approche?.dedans) {
    visite.dessine(dt, s)
    return
  }
  const positionPortail = portailOuvert ? 1.85 : 0
  portail.position.x = doux ? THREE.MathUtils.damp(portail.position.x, positionPortail, 5, dt) : positionPortail
  obstaclePortail.forEach((o, i) => { o.x = portailFerme[i] + portail.position.x })
  ventBache.value = doux ? 0.018 + 0.038 * rafale(6.15, s) + secoueBache.x * 0.09 : 0
  if (doux) temps.value = s
  regleHeure(s)
  // la lampe s'allume à la tombée du jour, en douceur
  const allume = THREE.MathUtils.smoothstep(heure, 0.55, 0.8)
  lumiere.vitre.material.opacity = allume
  lumiere.halo.material.opacity = allume * 0.6
  lumiere.flaque.material.opacity = allume * 0.6
  airs.uLampe.value = doux ? allume : 0
  airs.uJour.value = doux ? 1 - THREE.MathUtils.smoothstep(heure, 0.5, 0.9) : 0
  poussiere.visible = doux
  if (doux) nuages.uDecal.value.set(s * 0.024, s * 0.009)
  nuages.uOmbreNuage.value = 0.32 * (1 - THREE.MathUtils.smoothstep(heure, 0.4, 0.9))

  for (const r of ressorts) {
    r.v += (-r.raideur * r.x - r.amorti * r.v) * dt
    r.x += r.v * dt
  }
  // le zém se tasse et rebondit, l'arbre frissonne, Spynel sursaute
  zem.scale.set(1 + rZem.x * 0.05, 1 - rZem.x * 0.12, 1 + rZem.x * 0.05)
  zem.position.y = Math.max(0, -rZem.x) * 0.22
  lampadaire.rotation.x = -rLampe.x * 0.35
  lettresAvancent(dt)
  for (const a of arbres) {
    const sec = a.r.x * 0.05
    const g = doux ? rafale(a.x, s) : 0
    for (const v of a.vents) { v.uSecousse.value = sec; v.uForce.value = doux ? a.force * (1 + 1.7 * g) : 0 }
  }
  spynelAvance(dt)
  if (!portailOuvert && Math.abs(perso.position.x - 0.25) < 0.65 && perso.position.z < -5.95) basculePortail()
  perso.scale.set(1 - rPerso.x * 0.06, 1 + rPerso.x * 0.12, 1 - rPerso.x * 0.06)
  melangeur.update(dt)
  ecouteLesPas()
  if (doux) petalesAvancent(dt, s)
  petales.visible = doux

  if (vieAnneau > 0) {
    vieAnneau = Math.max(0, vieAnneau - dt * 0.7)
    anneau.material.opacity = vieAnneau * 0.9
    anneau.scale.setScalar(1 + (1 - vieAnneau) * 0.6)
  }

  if (approche) {
    approche.temps += dt
    const k = doux ? THREE.MathUtils.smootherstep(approche.temps, 0, 1.85) : 1
    cam.position.lerpVectors(approche.depart, new THREE.Vector3(0.25, 1.43, -6.92), k)
    cam.lookAt(approche.cible.clone().lerp(new THREE.Vector3(0.25, 1.47, -8.55), k))
    rendu.render(scene, cam)
    if (k === 1 && approche.prete) {
      approche.dedans = true
      entrer.hidden = true
      canvas.inert = true
      visite.ouvre()
    }
    return
  }
  // la caméra accompagne Spynel sans le coller
  suivi.set(perso.position.x * (portrait ? 0.85 : 0.35), 0, perso.position.z * (portrait ? 0.5 : 0.25)).add(VISEE)
  if (portrait) suivi.y += 0.22
  const avant = ctl.target.clone()
  ctl.target.lerp(suivi, Math.min(1, dt * 1.5))
  cam.position.add(ctl.target.clone().sub(avant))
  ctl.update()
  // la caméra respire, comme tenue à la main, et suit un peu la souris
  if (doux) {
    lisse.lerp(pointeur, Math.min(1, dt * 2))
    respire.set(Math.sin(s * 0.21) * 0.16 + lisse.x * 0.45, Math.sin(s * 0.17 + 1) * 0.07 - lisse.y * 0.22, Math.cos(s * 0.13) * 0.1)
  } else respire.set(0, 0, 0)
  cam.position.add(respire)
  rendu.render(scene, cam)
  cam.position.sub(respire)
}

// première image prête : on lève le rideau
// préparer la carte graphique sans figer la page : shaders compilés en parallèle, puis une texture
// à la fois, en rendant la main entre deux (sur téléphone, tout d'un bloc gelait la page une seconde)
const souffle = () => new Promise((r) => setTimeout(r, 0))
await rendu.compileAsync(scene, cam)
const textures = new Set([nuages.uNuages.value])
scene.traverse((o) => {
  for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v && v.isTexture) textures.add(v)
})
for (const t of textures) { rendu.initTexture(t); await souffle() }
if (mobile) {
  // Les programmes des ombres et les tampons de géométrie sont créés au premier dessin.
  // Les préparer par lots derrière le rideau évite de tout payer sur la première image visible.
  const objets = []
  scene.traverseVisible((o) => { if (o.isMesh || o.isPoints) objets.push(o) })
  rendu.setViewport(0, 0, 8, 8)
  for (const o of objets) o.visible = false
  const tailleLot = 6
  for (let i = 0; i < objets.length; i += tailleLot) {
    const lot = objets.slice(i, i + tailleLot)
    for (const o of lot) o.visible = true
    rendu.render(scene, cam)
    for (const o of lot) o.visible = false
    await souffle()
  }
  for (const o of objets) o.visible = true
  rendu.setViewport(0, 0, innerWidth, innerHeight)
}
rendu.setAnimationLoop(boucle)
requestAnimationFrame(() => {
  document.querySelector('.chargement').classList.add('fini')
  setTimeout(() => indice.classList.add('visible'), 1400)
  setTimeout(() => cacheIndice(), 9000)
})
window.ilot = { OBSTACLES, degage, aller (x, z) { cible.set(x, 0, z); degage(cible); etat = 'aller'; marque(cible) }, lettres, renverse, nom, nuages, airs, poussiere, petales, get geste () { return geste }, bilan, scene, perso, zem, lampadaire, lumiere, get heure () { return heure }, cam, ctl, actions, get etat () { return etat }, vitesseMarche: () => vitesseMarche }
