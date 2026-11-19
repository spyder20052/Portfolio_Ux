// Les cinq captures exigées avant toute annonce : bureau, crépuscule, 390 px, clavier, mouvement réduit.
// node outils/captures.mjs ilot-v12-nom [url]   (url par défaut : la version de production servie sur 5195)
// Sorties : research_notes/da-3d/experience/<préfixe>-{bureau,crepuscule,390,clavier,calme}.jpg
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const puppeteer = createRequire(fileURLToPath(new URL('../../../package.json', import.meta.url)))('puppeteer-core')
const R = fileURLToPath(new URL('../../../research_notes/da-3d/experience/', import.meta.url))
const [prefixe = 'ilot-essai', U = 'http://localhost:5195/ilot.html'] = process.argv.slice(2)
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const dort = (ms) => new Promise((r) => setTimeout(r, ms))
const ouvre = async (q, l, h, mobile = false, calme = false) => {
  const p = await nav.newPage()
  await p.setViewport({ width: l, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile })
  if (calme) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  p.on('console', (m) => { if (m.type() === 'error') console.log('ERREUR', m.text()) })
  p.on('pageerror', (e) => console.log('ERREUR page', e.message))
  await p.goto(U + q, { waitUntil: 'networkidle0' })
  await p.waitForFunction(() => window.ilot && document.querySelector('canvas'), { timeout: 30000 })
  await dort(4000)
  return p
}
const nom = (s) => R + prefixe + '-' + s + '.jpg'
let p = await ouvre('?heure=0.15', 1440, 900)
await p.mouse.move(900, 400)
await p.screenshot({ path: nom('bureau'), quality: 86 }); await p.close()
p = await ouvre('?heure=1', 1440, 900)
await p.screenshot({ path: nom('crepuscule'), quality: 86 }); await p.close()
p = await ouvre('?heure=0.3', 390, 844, true)
await p.screenshot({ path: nom('390'), quality: 86 }); await p.close()
// clavier : Tab met le focus sur le canevas, Entrée fait tomber les lettres
p = await ouvre('', 1440, 900)
await p.keyboard.press('Tab')
const focus = await p.evaluate(() => (document.activeElement?.id || document.activeElement?.className) + ' / ' + document.activeElement?.getAttribute('aria-label'))
await p.keyboard.press('Enter'); await dort(900)
await p.screenshot({ path: nom('clavier'), quality: 86 })
console.log('clavier', focus.slice(0, 60), '| lettres', await p.evaluate(() => ilot.lettres.map((l) => l.etat).join('')))
await p.close()
// mouvement réduit : rien ne doit bouger (poussière cachée, nuages figés, caméra stable, lettres debout)
p = await ouvre('', 1440, 900, false, true)
await p.evaluate(() => ilot.renverse(0))
const a = await p.evaluate(() => [ilot.poussiere.visible, ilot.nuages.uDecal.value.x, ilot.cam.position.x])
await dort(3000)
const b = await p.evaluate(() => [ilot.poussiere.visible, ilot.nuages.uDecal.value.x, ilot.cam.position.x, ilot.lettres.map((l) => l.etat).join('')])
await p.screenshot({ path: nom('calme'), quality: 86 })
console.log('calme avant', a, 'après 3 s', b)
await p.close(); await nav.close()
