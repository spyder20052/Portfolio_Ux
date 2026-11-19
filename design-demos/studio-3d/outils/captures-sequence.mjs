// Les captures exigées avant toute annonce, pour le plan-séquence : bureau, défilé, 390 px, clavier, mouvement réduit.
// node outils/captures-sequence.mjs <préfixe> [url]   → research_notes/da-3d/sequence/captures/<préfixe>-*.jpg
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
const puppeteer = createRequire(fileURLToPath(new URL('../../../package.json', import.meta.url)))('puppeteer-core')
const R = fileURLToPath(new URL('../../../research_notes/da-3d/sequence/captures/', import.meta.url))
mkdirSync(R, { recursive: true })
const [prefixe = 't1', U = 'http://localhost:5197/sequence.html'] = process.argv.slice(2)
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const dort = (ms) => new Promise((r) => setTimeout(r, ms))
let erreurs = 0
const ouvre = async (l, h, mobile = false, calme = false) => {
  const p = await nav.newPage()
  await p.setViewport({ width: l, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile })
  if (calme) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  p.on('console', (m) => { if (m.type() === 'error') { erreurs++; console.log('ERREUR', m.text()) } })
  p.on('pageerror', (e) => { erreurs++; console.log('ERREUR page', e.message) })
  await p.goto(U, { waitUntil: 'networkidle0' })
  await p.waitForFunction(() => window.sequence, { timeout: 30000 })
  await dort(3500)
  return p
}
const nom = (s) => R + prefixe + '-' + s + '.jpg'
let p = await ouvre(1440, 900)
await p.mouse.move(1000, 380); await dort(800)
await p.screenshot({ path: nom('bureau'), quality: 86 })
await p.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.6)); await dort(2000)
await p.screenshot({ path: nom('defile'), quality: 86 }); await p.close()
p = await ouvre(390, 844, true)
await p.screenshot({ path: nom('390'), quality: 86 })
console.log('390 débordement', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.close()
// clavier : Tab met le focus sur le monde, Entrée le fait saluer ; puis Tab va au bouton du son
p = await ouvre(1440, 900)
await p.keyboard.press('Tab')
const f1 = await p.evaluate(() => document.activeElement.id + ' · ' + document.activeElement.getAttribute('aria-label'))
await p.keyboard.press('Enter'); await dort(900)
const salut = await p.evaluate(() => sequence.actions.Interact.isRunning())
await p.screenshot({ path: nom('clavier'), quality: 86 })
await p.keyboard.press('Tab')
const f2 = await p.evaluate(() => document.activeElement.id + ' · ' + document.activeElement.getAttribute('aria-label'))
await p.screenshot({ path: nom('clavier-son'), quality: 86 })
console.log('clavier :', f1.slice(0, 50), '| salue', salut, '| puis', f2)
await p.close()
// mouvement réduit : rien ne bouge seul ; deux images à une seconde d'écart doivent être identiques
p = await ouvre(1440, 900, false, true)
const a = await p.screenshot({ type: 'png' }); await dort(1000); const b = await p.screenshot({ type: 'png' })
await p.screenshot({ path: nom('calme'), quality: 86 })
console.log('calme : images identiques', Buffer.compare(a, b) === 0)
await p.close(); await nav.close()
console.log('erreurs console', erreurs)
