// Le plan-séquence. Un seul mouvement de caméra, guidé par le défilement, à travers des tableaux composés.
// Tableau 1 « Le flamboyant » : Spynel sous son arbre, son zém derrière lui, en fin d'après-midi.
// Le sol et ses ombres sont cuits dans Blender (blender/tableau1.py) ; ici, les modèles, le vent, la vie et la caméra.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js'
import { active, joue as bruit, prefere, sonActif } from './son.js'

const params = new URLSearchParams(location.search)
// rend la main au navigateur entre deux étapes lourdes : aucune tâche ne bloque longtemps la page
const cede = () => new Promise((r) => (globalThis.scheduler?.yield ? scheduler.yield().then(r) : setTimeout(r, 0)))
const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700
const calme = params.has('calme') ? { matches: true } : matchMedia('(prefers-reduced-motion: reduce)')
const HORIZON = new THREE.Color('#e9d3b4')

// ---------- rendu
const canvas = document.getElementById('monde')
const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
rendu.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2))
// Neutral garde la saturation des modèles (le rouge du flamboyant, le jaune du zém) ; ?ton=agx pour comparer
rendu.toneMapping = params.get('ton') === 'agx' ? THREE.AgXToneMapping : THREE.NeutralToneMapping
rendu.toneMappingExposure = Number(params.get('expo')) || 1.0
rendu.shadowMap.enabled = true
rendu.shadowMap.type = THREE.PCFSoftShadowMap
const scene = new THREE.Scene()
scene.fog = new THREE.Fog(HORIZON, 16, 58)
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200)

// ---------- la composition, écrite par Blender (même repère, déjà converti)
const plan = await fetch('/sequence/tableau1.json').then((r) => r.json())
await cede()
const VERS_SOLEIL = new THREE.Vector3(...plan.soleil.dir).normalize()

// ---------- le ciel : sauge en haut, or à l'horizon, une lueur chaude du côté du soleil
const ciel = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uHaut: { value: new THREE.Color('#a9c6c4') }, uBas: { value: HORIZON.clone() }, uSoleil: { value: new THREE.Color('#ffc488') }, uDir: { value: VERS_SOLEIL } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
  fragmentShader: `uniform vec3 uHaut, uBas, uSoleil, uDir; varying vec3 vD;
    void main(){
      vec3 d = normalize(vD);
      float h = smoothstep(-0.02, 0.42, d.y);
      vec3 c = mix(uBas, uHaut, pow(h, 0.8));
      float s = max(dot(d, normalize(uDir)), 0.0);
      c += uSoleil * (pow(s, 6.0) * 0.28 + pow(s, 60.0) * 0.35) * (1.0 - h * 0.6);
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
}))
ciel.material.toneMapped = false
ciel.renderOrder = -1
scene.add(ciel)

// ---------- la lumière, accordée à la cuisson : soleil bas en contre-jour, ciel sauge, sol chaud
const hemi = new THREE.HemisphereLight('#cddbd5', '#d2b38c', 1.35)
scene.add(hemi)
const soleil = new THREE.DirectionalLight('#ffc488', 3.4)
soleil.castShadow = true
soleil.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
Object.assign(soleil.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 })
soleil.shadow.bias = -0.0005
soleil.shadow.normalBias = 0.035
soleil.shadow.radius = 4
const centreOmbres = new THREE.Vector3(0, 0, -4)
soleil.position.copy(centreOmbres).addScaledVector(VERS_SOLEIL, 30)
soleil.target.position.copy(centreOmbres)
scene.add(soleil, soleil.target)

// ---------- chargement
const jauge = document.querySelector('.jauge i')
const gestion = new THREE.LoadingManager()
gestion.onProgress = (_, n, total) => { jauge.style.transform = `scaleX(${n / total})` }
const draco = new DRACOLoader(gestion)
draco.setDecoderPath(DRACO_GLTF_CONFIG)
const chargeur = new GLTFLoader(gestion).setDRACOLoader(draco.preload())
const charge = (nom) => new Promise((ok, ko) => chargeur.load(`/monde/${nom}.glb`, ok, undefined, ko))
const texture = new THREE.TextureLoader(gestion).loadAsync(mobile ? '/sequence/sol-t1-1024.webp' : '/sequence/sol-t1.webp')
const [gPerso, gZem, gPalmier, gFlamboyant, gLampadaire, tSol] = await Promise.all(
  ['perso-web', 'zem-web', 'palmier-web', 'flamboyant-web', 'lampadaire-web'].map(charge).concat(texture))

await cede()
// ---------- le sol cuit : la lumière y est déjà, on l'affiche telle quelle (déjà passée par AgX dans Blender)
tSol.colorSpace = THREE.SRGBColorSpace
tSol.anisotropy = rendu.capabilities.getMaxAnisotropy()
const C = plan.sol.cote
const sol = new THREE.Mesh(new THREE.PlaneGeometry(C, C).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tSol, toneMapped: false }))
sol.position.set(...plan.sol.centre)
scene.add(sol)
// au-delà du carré cuit, la même teinte jusqu'à l'horizon, mangée par la brume
const carre = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#bf9f7e', toneMapped: false }))
carre.position.set(sol.position.x, -0.02, sol.position.z)
scene.add(carre)
// l'ombre de Spynel seul, en temps réel, sur un disque sous ses pieds (les autres sont cuites)
const ombreSol = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#5a3d2a', opacity: 0.42 }))
ombreSol.receiveShadow = true
ombreSol.position.y = 0.004
scene.add(ombreSol)

const ombres = (o, porte = true) => o.traverse((m) => { if (m.isMesh) { m.castShadow = porte; m.receiveShadow = true } })

// ---------- le vent : un balancement injecté dans les matières des arbres
const temps = { value: 0 }
function venteux (mesh, force) {
  mesh.geometry.computeBoundingBox()
  const b = mesh.geometry.boundingBox
  const u = { uTemps: temps, uForce: { value: force }, uBas: { value: b.min.y }, uHaut: { value: b.max.y - b.min.y }, uSecousse: { value: 0 } }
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
  }
  mesh.material = mesh.material.clone()
  mesh.material.onBeforeCompile = injecte
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  mesh.customDepthMaterial.onBeforeCompile = injecte
  return u
}
// un front de vent traverse la scène toutes les dix secondes environ : les arbres plient l'un après l'autre
function rafale (x, t) {
  const f = (t * 0.095 - x * 0.038) % 1
  const e = (f - 0.5) * 7
  return Math.exp(-(e * e)) * (0.65 + 0.35 * Math.sin(t * 0.23))
}
// les ressorts : tout ce qu'on touche rebondit
const ressorts = []
const ressort = (raideur = 140, amorti = 9) => { const r = { x: 0, v: 0, raideur, amorti, coup (f) { this.v += f } }; ressorts.push(r); return r }

const touchables = []
const arbres = []
function pose (gltf, { pos, rot, ech }, porte = true) {
  const o = gltf.scene.clone(true)
  o.position.set(...pos); o.rotation.y = rot; o.scale.setScalar(ech)
  ombres(o, porte)
  scene.add(o)
  return o
}
function poseArbre (gltf, p, force) {
  // au loin, pas d'ombre portée calculée : elles sont cuites, et la brume les mange
  const proche = Math.hypot(p.pos[0], p.pos[2] + 4) < 12
  const a = pose(gltf, p, proche)
  const vents = []
  a.traverse((m) => { if (m.isMesh) vents.push(venteux(m, force)) })
  const r = ressort(60, 4.5)
  arbres.push({ vents, r, force, x: p.pos[0] })
  if (proche) touchables.push({ objet: a, quand: () => { r.coup(calme.matches ? 0 : 0.9); bruit('feuilles', { pan: panDe(a) }); if (gltf === gFlamboyant) faitTomber(14) } })
  return a
}
const [pFlamboyant, ...autresFlamboyants] = plan.objets.flamboyant
const flamboyant = poseArbre(gFlamboyant, pFlamboyant, 0.02)
autresFlamboyants.forEach((p) => poseArbre(gFlamboyant, p, 0.02))
plan.objets.palmier.forEach((p) => poseArbre(gPalmier, p, 0.034))

await cede()
const zem = pose(gZem, plan.objets.zem[0])
const rZem = ressort(220, 10)
touchables.push({ objet: zem, quand: () => { rZem.coup(calme.matches ? 0 : 1.4); bruit('klaxon', { pan: panDe(zem) }) } })

// le lampadaire : posé comme dans Blender ; il oscille autour du pied de son mât
const pL = plan.objets.lampadaire[0]
const lampadaire = new THREE.Group()
const piedMat = new THREE.Vector3(0.006, 0, -0.903).applyAxisAngle(THREE.Object3D.DEFAULT_UP, pL.rot)
lampadaire.position.set(...pL.pos).add(piedMat)
lampadaire.rotation.y = pL.rot
gLampadaire.scene.position.set(-0.006, 0, 0.903)
lampadaire.add(gLampadaire.scene)
ombres(lampadaire)
scene.add(lampadaire)
const rLampe = ressort(90, 3.5)
touchables.push({ objet: lampadaire, quand: () => rLampe.coup(calme.matches ? 0 : 1.6) })

await cede()
// ---------- Spynel
const perso = gPerso.scene
perso.position.set(...plan.perso.pos)
perso.rotation.y = 0
perso.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false } })
scene.add(perso)
ombreSol.position.x = perso.position.x; ombreSol.position.z = perso.position.z
const melangeur = new THREE.AnimationMixer(perso)
const actions = Object.fromEntries(gPerso.animations.map((c) => [c.name, melangeur.clipAction(c)]))
actions.Interact.setLoop(THREE.LoopOnce, 1)
actions.Interact.clampWhenFinished = true
let joue = null
function anime (nom, fondu = 0.35) {
  if (joue === nom) return
  actions[nom].reset().setEffectiveWeight(1).fadeIn(fondu).play()
  if (joue) actions[joue].fadeOut(fondu)
  joue = nom
}
anime('Idle_Loop', 0)
melangeur.update(0.4)   // la pose de repos d'emblée, même quand rien ne doit bouger (mouvement réduit)
const rPerso = ressort(260, 12)
let geste = 0, prochainGeste = 7
function salue () {
  anime('Interact', 0.25)
  geste = actions.Interact.getClip().duration + 0.2
  rPerso.coup(calme.matches ? 0 : 0.8)
}
touchables.push({ objet: perso, quand: salue })
// sa tête suit le regard du visiteur (le pointeur), sans dépasser ce qu'un cou permet
const tete = perso.getObjectByName('Head')
// la pose de la tête donnée par l'animation : le regard s'y ajoute sans jamais se cumuler d'une image à l'autre
const teteBase = tete ? tete.quaternion.clone() : null
const regard = new THREE.Vector2(), regardLisse = new THREE.Vector2()
const _qp = new THREE.Quaternion(), _qm = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion()
const _droite = new THREE.Vector3()
function tourneTete () {
  if (!tete) return
  tete.parent.getWorldQuaternion(_qp)
  tete.getWorldQuaternion(_qm)
  _droite.set(Math.cos(perso.rotation.y), 0, -Math.sin(perso.rotation.y))
  _qa.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, regardLisse.x * 0.55)
  _qb.setFromAxisAngle(_droite, regardLisse.y * 0.22)
  _qm.premultiply(_qb).premultiply(_qa)
  tete.quaternion.copy(_qp.invert().multiply(_qm))
}

await cede()
// ---------- les pétales du flamboyant
// un pétale : un ovale à peine creusé, pas un carré
const NB_PETALES = mobile ? 40 : 80
const formePetale = new THREE.CircleGeometry(0.042, 7).scale(1, 0.62, 1)
formePetale.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 2) a[i] = (a[i - 2] ** 2) * 6 })
formePetale.computeVertexNormals()
const petales = new THREE.InstancedMesh(formePetale, new THREE.MeshStandardMaterial({ color: '#e8501f', emissive: '#7a1a05', roughness: 0.75, side: THREE.DoubleSide }), NB_PETALES)
petales.frustumCulled = false
scene.add(petales)
const P = Array.from({ length: NB_PETALES }, () => ({ p: new THREE.Vector3(), r: new THREE.Euler(), vr: 0, pose: 0 }))
function lache (e, partout) {
  const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 3.6
  e.p.set(flamboyant.position.x + Math.cos(a) * d, partout ? Math.random() * 5 : 4 + Math.random() * 1.4, flamboyant.position.z + Math.sin(a) * d)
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
      e.p.y -= dt * (0.42 - g * 0.2)
      e.p.x += dt * (0.1 + g * 0.55 + Math.sin(t * 0.7 + i) * 0.22)
      e.p.z += dt * (0.05 + Math.sin(t * 1.3 + i * 2.1) * 0.18)
      e.r.x += dt * e.vr * (1 + g * 2); e.r.y += dt * e.vr * 0.7
    } else {
      e.r.x = -Math.PI / 2
      if (g > 0.3) {
        e.p.x += dt * g * 0.7; e.p.z += dt * g * 0.35 * Math.sin(i * 1.7)
        e.r.y += dt * g * 5 * (i % 2 ? 1 : -1)
        e.p.y = 0.012 + g * 0.05 * Math.abs(Math.sin(t * 11 + i))
      } else e.p.y = 0.012
      e.pose += dt
      if (e.pose > 7 + (i % 7)) lache(e, false)
    }
    _m.compose(e.p, _q.setFromEuler(e.r), _un)
    petales.setMatrixAt(i, _m)
  })
  petales.instanceMatrix.needsUpdate = true
}
function faitTomber (n) { if (!calme.matches) P.filter((e) => e.p.y <= 0.02).slice(0, n).forEach((e) => lache(e, false)) }

// ---------- la poussière dorée dans le contre-jour : sous le niveau des yeux, elle scintille sur le sol, jamais dans le ciel
const NB_POUSSIERE = mobile ? 70 : 140
const airs = { uTemps: temps, uPixel: { value: rendu.getPixelRatio() } }
const poussiere = (() => {
  const pos = new Float32Array(NB_POUSSIERE * 3), graine = new Float32Array(NB_POUSSIERE)
  for (let i = 0; i < NB_POUSSIERE; i++) {
    pos.set([-7 + Math.random() * 15, 0.15 + Math.random() * 1.1, -10 + Math.random() * 12], i * 3)
    graine[i] = Math.random()
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aGraine', new THREE.BufferAttribute(graine, 1))
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: airs,
    vertexShader: `uniform float uTemps, uPixel; attribute float aGraine; varying float vA;
      void main () {
        vec3 p = position; float t = uTemps; float v = 0.1 + aGraine * 0.1;
        p.x = mod(p.x + 7.0 + t * v * 2.0, 15.0) - 7.0;
        p.y = 0.15 + mod(p.y - 0.15 + t * v * 0.3, 1.1);
        p.x += sin(t * 0.7 + aGraine * 30.0) * 0.4; p.z += cos(t * 0.5 + aGraine * 12.0) * 0.4;
        vA = 0.2 + 0.8 * (0.5 + 0.5 * sin(t * (1.5 + aGraine * 2.0) + aGraine * 40.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = min((2.0 + aGraine * 3.0) * (10.0 / -mv.z), 5.0) * uPixel;
        vA *= smoothstep(1.5, 4.0, -mv.z);
      }`,
    fragmentShader: `varying float vA;
      void main () { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.8, 0.5, vA * (1.0 - smoothstep(0.05, 0.5, d)) * 0.5); }`,
  }))
  pts.frustumCulled = false
  scene.add(pts)
  return pts
})()

// ---------- la caméra : des plans clés le long du défilement, une seule courbe d'accélération
// p = 0 : le tableau 1, composé dans Blender ; p = 1 : la caméra s'est approchée, entre Spynel et son zém
const V = (a) => new THREE.Vector3(...a)
const CLES = [
  { pos: V(plan.camera.pos), cible: V(plan.camera.cible) },
  { pos: V([1.9, 1.2, 3.2]), cible: V([-0.6, 1.05, -3.4]) },
]
// le téléphone voit étroit : on se place derrière l'épaule du cadre, Spynel devant, le flamboyant derrière lui
const CLES_PORTRAIT = [
  { pos: V([4.7, 1.2, 6.9]), cible: V([0.2, 0.35, -5.5]) },
  { pos: V([2.5, 1.2, 4.4]), cible: V([-0.6, 1.1, -3.4]) },
]
const H_FOV = 2 * Math.atan(18 / 40)   // l'objectif de 40 mm de Blender, en largeur
const lisse = (x) => x * x * x * (x * (x * 6 - 15) + 10)
const frise = 'ScrollTimeline' in window ? new ScrollTimeline({ source: document.documentElement, axis: 'block' }) : null
function avancee () {
  const v = frise?.currentTime
  if (v && typeof v.value === 'number') return v.value / 100
  const max = document.documentElement.scrollHeight - innerHeight
  return max > 0 ? scrollY / max : 0
}
// la fin de la page appartient au tableau suivant : le tableau 1 occupe les 60 premiers pour cent
const FIN_T1 = 0.6
let portrait = false
function cadre () {
  const l = innerWidth, h = innerHeight
  rendu.setSize(l, h, false)
  cam.aspect = l / h
  portrait = cam.aspect < 1
  // en paysage, la largeur de champ de Blender ; en portrait, une hauteur de champ fixe et la visée recentrée
  const v = portrait ? THREE.MathUtils.degToRad(50) : 2 * Math.atan(Math.tan(H_FOV / 2) / cam.aspect)
  cam.fov = THREE.MathUtils.radToDeg(Math.min(v, THREE.MathUtils.degToRad(60)))
  cam.updateProjectionMatrix()
}
addEventListener('resize', cadre)
cadre()
const _pos = new THREE.Vector3(), _cible = new THREE.Vector3(), regardCam = new THREE.Vector3()
let p = avancee(), pLisse = p
function placeCamera (dt, s, doux) {
  p = avancee()
  pLisse = doux ? THREE.MathUtils.damp(pLisse, p, 6, dt) : p
  const k = lisse(THREE.MathUtils.clamp(pLisse / FIN_T1, 0, 1))
  const cles = portrait ? CLES_PORTRAIT : CLES
  _pos.lerpVectors(cles[0].pos, cles[1].pos, k)
  _cible.lerpVectors(cles[0].cible, cles[1].cible, k)
  if (doux) {
    // la caméra respire, et glisse à peine vers le pointeur
    _pos.x += Math.sin(s * 0.31) * 0.025 + regardLisse.x * 0.12
    _pos.y += Math.sin(s * 0.47 + 1.3) * 0.018 - regardLisse.y * 0.05
  }
  cam.position.copy(_pos)
  regardCam.copy(_cible)
  cam.lookAt(regardCam)
}

// ---------- le son
const boutonSon = document.getElementById('son')
const montreSon = (oui) => { boutonSon.setAttribute('aria-pressed', String(oui)); boutonSon.setAttribute('aria-label', oui ? 'Couper le son' : 'Mettre le son') }
montreSon(false)
boutonSon.addEventListener('click', () => { const oui = !sonActif(); active(oui); montreSon(oui) })
if (prefere()) {
  montreSon(true)
  const reprend = () => { if (prefere() && !sonActif()) active(true); removeEventListener('pointerdown', reprend); removeEventListener('keydown', reprend) }
  addEventListener('pointerdown', reprend)
  addEventListener('keydown', reprend)
}

// ---------- toucher et clavier
const rayon = new THREE.Raycaster()
const souris = new THREE.Vector2()
const _ecran = new THREE.Vector3()
const panDe = (o) => _ecran.setFromMatrixPosition(o.matrixWorld).project(cam).x
function touche (x, y) {
  souris.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1)
  rayon.setFromCamera(souris, cam)
  let pres = null, d = Infinity
  for (const t of touchables) {
    const h = rayon.intersectObject(t.objet, true)[0]
    if (h && h.distance < d) { d = h.distance; pres = t }
  }
  return pres
}
let appui = null
canvas.addEventListener('pointerdown', (e) => { appui = { x: e.clientX, y: e.clientY, t: performance.now() } })
canvas.addEventListener('pointerup', (e) => {
  if (!appui) return
  const net = Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < 8 && performance.now() - appui.t < 500
  appui = null
  if (net) touche(e.clientX, e.clientY)?.quand()
})
if (!mobile) {
  addEventListener('pointermove', (e) => {
    regard.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1)
    canvas.style.cursor = touche(e.clientX, e.clientY) ? 'pointer' : 'default'
  })
}
canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); salue() } })

// ---------- la boucle
const horloge = new THREE.Timer()
horloge.connect(document)
function boucle (t) {
  horloge.update(t)
  const d0 = horloge.getDelta()
  const dt = Number.isFinite(d0) ? Math.min(d0, 1 / 20) : 0
  const s = horloge.getElapsed()
  const doux = !calme.matches
  if (doux) temps.value = s

  for (const r of ressorts) { r.v += (-r.raideur * r.x - r.amorti * r.v) * dt; r.x += r.v * dt }
  for (const a of arbres) {
    const g = doux ? rafale(a.x, s) : 0
    for (const v of a.vents) { v.uSecousse.value = a.r.x * 0.05; v.uForce.value = doux ? a.force * (1 + 1.7 * g) : 0 }
  }
  zem.scale.set(1 + rZem.x * 0.05, 1 - rZem.x * 0.12, 1 + rZem.x * 0.05)
  zem.position.y = Math.max(0, -rZem.x) * 0.2
  lampadaire.rotation.x = -rLampe.x * 0.3
  perso.scale.set(1 - rPerso.x * 0.05, 1 + rPerso.x * 0.1, 1 - rPerso.x * 0.05)

  // Spynel : au repos il respire ; de temps en temps il parle tout seul, ou salue
  if (geste > 0) { geste -= dt; if (geste <= 0) anime('Idle_Loop') }
  else if (doux) {
    prochainGeste -= dt
    if (prochainGeste <= 0) {
      if (Math.random() < 0.35) salue()
      else { anime('Idle_Talking_Loop'); geste = 3.2 + Math.random() * 2 }
      prochainGeste = 9 + Math.random() * 7
    }
  }
  if (doux || geste > 0) { melangeur.update(dt); teteBase?.copy(tete.quaternion) } else tete?.quaternion.copy(teteBase)
  regardLisse.x = THREE.MathUtils.damp(regardLisse.x, doux ? regard.x : 0, 3, dt)
  regardLisse.y = THREE.MathUtils.damp(regardLisse.y, doux ? regard.y : 0, 3, dt)
  perso.updateMatrixWorld(true)
  tourneTete()

  petales.visible = poussiere.visible = doux
  if (doux) petalesAvancent(dt, s)
  placeCamera(dt, s, doux)
  rendu.render(scene, cam)
}

// le premier rendu compile tout avant de lever le rideau
await cede()
await rendu.compileAsync(scene, cam)
await cede()
rendu.setAnimationLoop(boucle)
requestAnimationFrame(() => {
  document.querySelector('.chargement').classList.add('fini')
  canvas.classList.add('pret')
  // il accueille le visiteur d'un signe de la main
  if (!calme.matches) setTimeout(salue, 1300)
})

// contrôle : lu par les outils de vérification, sans effet sur la page
window.sequence = { scene, cam, rendu, perso, zem, flamboyant, actions, avancee: () => p, salue }
