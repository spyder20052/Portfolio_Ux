// Film à vitesse réelle du plan-séquence (enregistre le canevas ; le texte HTML n'y figure pas).
// node outils/film-sequence.mjs <sortie.webm> [url] [largeur] [hauteur]
// Scénario : on regarde (le pointeur bouge, Spynel le suit des yeux), on touche le zém puis l'arbre, puis on
// défile jusqu'au bout du tableau 1 et on revient.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
const puppeteer = createRequire(fileURLToPath(new URL('../../../package.json', import.meta.url)))('puppeteer-core')
const [sortie = 'film.webm', U = 'http://localhost:5197/sequence.html', L = '1280', H = '720'] = process.argv.slice(2)
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await nav.newPage()
await p.setViewport({ width: +L, height: +H })
p.on('pageerror', (e) => console.log('ERREUR page', e.message))
await p.goto(U, { waitUntil: 'networkidle0' })
await p.waitForFunction(() => window.sequence, { timeout: 30000 })
await new Promise((r) => setTimeout(r, 600))
const dort = (ms) => new Promise((r) => setTimeout(r, ms))
const enregistre = p.evaluate(async () => {
  const rec = new MediaRecorder(document.querySelector('canvas').captureStream(30), { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 12e6 })
  const morceaux = []; rec.ondataavailable = (e) => morceaux.push(e.data)
  rec.start(); window.arreteFilm = () => rec.stop(); await new Promise((r) => (rec.onstop = r))
  const buf = new Uint8Array(await new Blob(morceaux).arrayBuffer())
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(s)
})
// le regard : le pointeur glisse de gauche à droite
for (let i = 0; i <= 60; i++) { await p.mouse.move(200 + i * 15, 300 + Math.sin(i / 9) * 120); await dort(50) }
await dort(1500)
// toucher le zém, puis le flamboyant (positions projetées depuis la scène)
const ecran = (nom) => p.evaluate((nom) => {
  const { scene, cam } = window.sequence; const o = scene.children.find((c) => c.name === nom) || window.sequence[nom]
  const v = o.getWorldPosition(o.position.clone()); v.y += nom === 'flamboyant' ? 3 : 0.6; v.project(cam)
  return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]
}, nom)
for (const nom of ['zem', 'flamboyant']) {
  const [x, y] = await ecran(nom)
  await p.mouse.move(x, y); await dort(250); await p.mouse.down(); await p.mouse.up(); await dort(2400)
}
// le défilement, doux, à la main : jusqu'au bout du tableau 1, puis retour
await p.evaluate(async () => {
  const max = (document.documentElement.scrollHeight - innerHeight) * 0.6
  const va = (de, a, ms) => new Promise((ok) => { const t0 = performance.now(); const f = (t) => { const k = Math.min((t - t0) / ms, 1); scrollTo(0, de + (a - de) * (0.5 - 0.5 * Math.cos(k * Math.PI))); k < 1 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) })
  await va(0, max, 5000); await new Promise((r) => setTimeout(r, 1800)); await va(max, 0, 3500); await new Promise((r) => setTimeout(r, 1500))
})
await p.evaluate(() => window.arreteFilm())
writeFileSync(sortie, Buffer.from(await enregistre, 'base64')); await nav.close()
console.log('écrit', sortie)
