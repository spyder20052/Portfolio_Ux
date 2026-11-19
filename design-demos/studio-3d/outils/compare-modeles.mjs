// Gros plans de contrôle d'un ou plusieurs modèles dans voir.html (serveur de dev sur 5191).
// node outils/compare-modeles.mjs <dossier-sortie> <modèle> [modèle…]   ex. perso-web zz-avant-perso
// Pour comparer avant/après : copier l'ancien fichier en public/monde/zz-avant-<nom>.glb, puis le supprimer.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const puppeteer = createRequire(fileURLToPath(new URL('../../../package.json', import.meta.url)))('puppeteer-core')
const [sortie, ...modeles] = process.argv.slice(2)
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] })
for (const m of modeles) {
  const p = await nav.newPage(); await p.setViewport({ width: 700, height: 700 })
  p.on('pageerror', (e) => console.log(m, 'ERREUR', e.message))
  await p.goto(`http://localhost:5191/voir.html?m=${m}&fixe&anim=Idle_Loop`, { waitUntil: 'networkidle0' })
  await p.waitForFunction(() => window.vue && document.title.startsWith('Contrôle ·'), { timeout: 30000 })
  await new Promise((r) => setTimeout(r, 1500))
  await p.screenshot({ path: `${sortie}/${m}-loin.png` })
  await p.evaluate(() => { vue.cam.position.lerp(vue.ctl.target, 0.55) })
  await new Promise((r) => setTimeout(r, 1200))
  await p.screenshot({ path: `${sortie}/${m}-pres.png` })
  await p.close()
}
await nav.close()
