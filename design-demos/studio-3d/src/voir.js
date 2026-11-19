// Visionneuse de contrôle : un modèle, notre lumière de fin d'après-midi, tour lent.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const p = new URLSearchParams(location.search)
const nom = p.get('m') || 'perso'
const canvas = document.getElementById('vue')
const rendu = new THREE.WebGLRenderer({ canvas, antialias: true })
rendu.setPixelRatio(Math.min(devicePixelRatio, 2))
rendu.toneMapping = THREE.NeutralToneMapping
rendu.shadowMap.enabled = true
rendu.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene()
scene.background = new THREE.Color('#efe6da')
const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 100)
cam.position.set(1.6, 1.5, 4.2)
const ctl = new OrbitControls(cam, canvas)
ctl.target.set(0, 0.9, 0)
ctl.autoRotate = !p.has('fixe')
ctl.autoRotateSpeed = 1.2
ctl.enableDamping = true
window.vue = { cam, ctl }
scene.add(new THREE.HemisphereLight('#ffeedd', '#c9a57e', 1.05))
const soleil = new THREE.DirectionalLight('#ffcf8f', 3.1)
soleil.position.set(-3, 4, 2.5)
soleil.castShadow = true
soleil.shadow.mapSize.set(2048, 2048)
soleil.shadow.camera.left = soleil.shadow.camera.bottom = -2
soleil.shadow.camera.right = soleil.shadow.camera.top = 2
soleil.shadow.bias = 0
soleil.shadow.normalBias = 0.02
scene.add(soleil)
const sol = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: '#e3d3bf', roughness: 1 }))
sol.receiveShadow = true
scene.add(sol)

const draco = new DRACOLoader()
const chargeur = new GLTFLoader().setDRACOLoader(draco)
chargeur.load(`/monde/${nom}.glb`, (g) => {
  g.scene.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = true
    o.receiveShadow = true
    if (p.has('sansrelief')) o.material.normalMap = null
    if (p.has('sanscouleur')) o.material.map = null
  })
  scene.add(g.scene)
  const b = new THREE.Box3().setFromObject(g.scene)
  const H = b.max.y - b.min.y
  const k = Math.max(H, b.max.x - b.min.x, b.max.z - b.min.z) / 1.75
  ctl.target.set(0, H * 0.52, 0)
  if (k > 1.2) {
    // grand objet (arbre) : caméra, sol et ombre à son échelle
    cam.position.multiplyScalar(k)
    sol.scale.setScalar(k)
    soleil.position.multiplyScalar(k)
    const c = soleil.shadow.camera
    c.left = c.bottom = -2 * k; c.right = c.top = 2 * k; c.far = 50 * k
    c.updateProjectionMatrix()
  }
  document.title = `Contrôle · ${nom} · ${rendu.info.render.triangles}`
  if (g.animations.length) {
    melangeur = new THREE.AnimationMixer(g.scene)
    const voulu = p.get('anim') || 'Walk_Loop'
    const clip = g.animations.find((a) => a.name === voulu) || g.animations[0]
    melangeur.clipAction(clip).play()
    window.clips = g.animations.map((a) => a.name)
    window.joue = (nom, t) => {
      melangeur.stopAllAction()
      const a = melangeur.clipAction(g.animations.find((x) => x.name === nom))
      a.play()
      if (t !== undefined) { a.paused = true; a.time = t }
    }
  }
  window.pret = true
  window.scene = scene
})

function taille () {
  const w = innerWidth, h = innerHeight
  rendu.setSize(w, h, false)
  cam.aspect = w / h
  cam.updateProjectionMatrix()
}
addEventListener('resize', taille)
taille()
const horloge = new THREE.Timer()
horloge.connect(document)
let melangeur = null
// écart des bras : le buste de figurine est plus large que celui du mannequin des animations
const ECART = THREE.MathUtils.degToRad(Number(p.get('ecart') ?? 0))
const _qp = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _r = new THREE.Quaternion()
const AXE = new THREE.Vector3(0, 0, 1)
function ecarteBras (racine) {
  for (const [nom, signe] of [['upperarm_l', 1], ['upperarm_r', -1]]) {
    const os = racine.getObjectByName(nom)
    if (!os) continue
    os.parent.getWorldQuaternion(_qp)
    os.getWorldQuaternion(_qb)
    _r.setFromAxisAngle(AXE, signe * ECART)
    os.quaternion.copy(_qp.invert().multiply(_r.multiply(_qb)))
  }
}
rendu.setAnimationLoop((t) => {
  horloge.update(t)
  if (melangeur) { melangeur.update(horloge.getDelta()); ecarteBras(scene) }
  ctl.update()
  rendu.render(scene, cam)
})
