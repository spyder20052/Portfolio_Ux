// Le son de l'îlot : ta musique, l'ambiance du quartier, et peu de bruitages, bas.
// Rien ne joue avant un geste du visiteur ; le choix est gardé d'une visite à l'autre.

const FICHIERS = { musique: '/son/musique.m4a', ambiance: '/son/ambiance.m4a', pas: '/son/pas.m4a', klaxon: '/son/klaxon.m4a', feuilles: '/son/feuilles.m4a' }
// niveaux de départ, à régler à l'oreille
const NIVEAU = { musique: 0.34, ambiance: 0.5, ambianceSousMusique: 0.28, pas: 0.16, klaxon: 0.3, feuilles: 0.36 }
const SILENCE_ENTRE_MUSIQUES = 26 // secondes d'ambiance seule avant que la musique revienne

let ctx = null, maitre = null, busAmbiance = null, busMusique = null
const tampons = {}
let actif = false, pret = null, minuteurMusique = 0
const compte = {}

function cree () {
  ctx = new AudioContext()
  maitre = ctx.createGain(); maitre.gain.value = 0; maitre.connect(ctx.destination)
  busAmbiance = ctx.createGain(); busAmbiance.gain.value = NIVEAU.ambiance; busAmbiance.connect(maitre)
  busMusique = ctx.createGain(); busMusique.gain.value = 0; busMusique.connect(maitre)
  pret = Promise.all(Object.entries(FICHIERS).map(async ([nom, url]) => {
    const b = await fetch(url).then((r) => r.arrayBuffer())
    tampons[nom] = await ctx.decodeAudioData(b)
  })).then(() => {
    // l'ambiance tourne en boucle, en sautant le rembourrage de l'encodeur aux deux bouts
    const a = ctx.createBufferSource()
    a.buffer = tampons.ambiance; a.loop = true
    a.loopStart = 0.03; a.loopEnd = tampons.ambiance.duration - 0.03
    a.connect(busAmbiance); a.start(0, 0.03)
    lanceMusique(1.5)
  })
}

// la musique passe en entier, jamais coupée : elle se tait, l'ambiance remonte, puis elle revient
function lanceMusique (delai = 0) {
  clearTimeout(minuteurMusique)
  minuteurMusique = setTimeout(() => {
    if (!ctx) return
    const t = ctx.currentTime
    const m = ctx.createBufferSource()
    m.buffer = tampons.musique
    m.connect(busMusique)
    m.start(t)
    busMusique.gain.cancelScheduledValues(t)
    busMusique.gain.setValueAtTime(0, t)
    busMusique.gain.linearRampToValueAtTime(NIVEAU.musique, t + 2.5)
    busAmbiance.gain.setTargetAtTime(NIVEAU.ambianceSousMusique, t, 1.2)
    m.onended = () => {
      busAmbiance.gain.setTargetAtTime(NIVEAU.ambiance, ctx.currentTime, 1.5)
      lanceMusique(SILENCE_ENTRE_MUSIQUES * 1000)
    }
  }, delai * 1000)
}

export function sonActif () { return actif }

export async function active (oui) {
  actif = oui
  try { localStorage.setItem('ilot-son', oui ? '1' : '0') } catch {}
  if (oui && !ctx) cree()
  if (!ctx) return
  if (oui && ctx.state === 'suspended') await ctx.resume()
  maitre.gain.setTargetAtTime(oui ? 1 : 0, ctx.currentTime, oui ? 0.6 : 0.15)
}

export function prefere () {
  try { return localStorage.getItem('ilot-son') === '1' } catch { return false }
}

// un bruitage ponctuel, placé à gauche ou à droite selon l'écran, un peu varié à chaque fois
export function joue (nom, { pan = 0, volume = 1, hauteur = 0.08 } = {}) {
  if (!actif || !ctx || !tampons[nom]) return
  const s = ctx.createBufferSource()
  s.buffer = tampons[nom]
  s.playbackRate.value = 1 + (Math.random() * 2 - 1) * hauteur
  const g = ctx.createGain()
  g.gain.value = NIVEAU[nom] * volume * (0.85 + Math.random() * 0.3)
  const p = ctx.createStereoPanner()
  p.pan.value = Math.max(-0.8, Math.min(0.8, pan))
  s.connect(g).connect(p).connect(maitre)
  s.start()
  compte[nom] = (compte[nom] || 0) + 1
}

// onglet caché : on coupe ; retour : on reprend
document.addEventListener('visibilitychange', () => {
  if (!ctx) return
  if (document.hidden) ctx.suspend()
  else if (actif) ctx.resume()
})

// contrôle : état du son (lu par les tests, sans effet sur la page)
export function bilan () {
  return { etat: ctx?.state ?? 'absent', charges: Object.keys(tampons), joues: { ...compte }, maitre: maitre?.gain.value ?? 0, musique: busMusique?.gain.value ?? 0, ambiance: busAmbiance?.gain.value ?? 0 }
}
