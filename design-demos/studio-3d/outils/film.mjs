// Film à vitesse réelle (enregistre le canevas : le screencast sans écran tombe à 10 i/s et ralentit).
// node outils/film.mjs <heure 0..1> <durée ms> <sortie.webm> [url]
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
const puppeteer = createRequire(fileURLToPath(new URL('../../../package.json', import.meta.url)))('puppeteer-core')
const [heure = '0.15', duree = '20000', sortie = 'film.webm', U = 'http://localhost:5195/ilot.html'] = process.argv.slice(2)
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await nav.newPage()
await p.setViewport({ width: 1280, height: 800 })
await p.goto(`${U}?heure=${heure}`, { waitUntil: 'networkidle0' })
await p.waitForFunction(() => window.ilot, { timeout: 30000 })
await new Promise((r) => setTimeout(r, 3500))
const b64 = await p.evaluate(async (ms) => {
  const rec = new MediaRecorder(document.querySelector('canvas').captureStream(30), { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 10e6 })
  const morceaux = []; rec.ondataavailable = (e) => morceaux.push(e.data)
  rec.start(); await new Promise((r) => setTimeout(r, ms)); rec.stop(); await new Promise((r) => (rec.onstop = r))
  const buf = new Uint8Array(await new Blob(morceaux).arrayBuffer())
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(s)
}, +duree)
writeFileSync(sortie, Buffer.from(b64, 'base64')); await nav.close()
console.log('écrit', sortie, '(convertir : ffmpeg -i film.webm -c:v libx264 -pix_fmt yuv420p -crf 20 film.mp4)')
