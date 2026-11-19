// node serre.mjs entree.glb sortie.glb qpos qnorm qtex avifQualite
// 1) pistes d'animation constantes ET égales à la pose de repos du nœud : retirées (le mixeur laisse l'os au repos)
// 2) clés redondantes retirées, données inutiles purgées
// 3) textures en AVIF ; 4) Draco réencodé avec la même précision qu'à la sortie de Blender
import { createRequire } from 'node:module'
const req = createRequire('/Users/kspynel/.npm/_npx/39bd747c6932aaf5/node_modules/')
const { NodeIO } = req('@gltf-transform/core')
const { ALL_EXTENSIONS, KHRDracoMeshCompression } = req('@gltf-transform/extensions')
const { resample, prune, dedup, textureCompress } = req('@gltf-transform/functions')
const draco3d = req('draco3dgltf'), sharp = req('sharp')
const [entree, sortie, qpos = 11, qnorm = 8, qtex = 11, qavif = 60] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() })
const doc = await io.read(entree)
const proche = (a, b, e) => a.every((v, i) => Math.abs(v - b[i]) < e)
let retirees = 0
for (const anim of doc.getRoot().listAnimations()) {
  for (const ch of anim.listChannels()) {
    const s = ch.getSampler(), out = s.getOutput().getArray(), n = ch.getTargetNode(), chemin = ch.getTargetPath()
    if (!n || chemin === 'weights') continue
    const k = chemin === 'rotation' ? 4 : 3
    const repos = chemin === 'rotation' ? n.getRotation() : chemin === 'translation' ? n.getTranslation() : n.getScale()
    let constante = true
    for (let i = 0; i < out.length; i += k) {
      const v = Array.from(out.slice(i, i + k))
      // un quaternion q et -q sont la même rotation
      const ok = proche(v, repos, 1e-4) || (k === 4 && proche(v.map((x) => -x), repos, 1e-4))
      if (!ok) { constante = false; break }
    }
    if (constante) { ch.dispose(); s.dispose(); retirees++ }
  }
}
await doc.transform(resample(), dedup(), prune(),
  ...(Number(qavif) ? [textureCompress({ encoder: sharp, targetFormat: 'avif', quality: Number(qavif) })] : []))
doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({
  method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER, encodeSpeed: 0, decodeSpeed: 5,
  quantizationBits: { POSITION: Number(qpos), NORMAL: Number(qnorm), TEX_COORD: Number(qtex), COLOR: 8, GENERIC: 10 } })
await io.write(sortie, doc)
const fs = await import('node:fs')
console.log(sortie, 'pistes retirées', retirees, Math.round(fs.statSync(entree).size / 1024), '->', Math.round(fs.statSync(sortie).size / 1024), 'Ko')
