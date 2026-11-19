import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'
import { TRAVAUX } from './travaux.js'
import './visite.css'

const niveaux = [
  ['RDC', 'L’imprimerie', 'affiches'],
  ['1er', 'L’atelier des marques', 'identites'],
  ['2e', 'La salle des écrans', 'sites'],
  ['3e', 'La projection', 'films'],
  ['Toit', 'La terrasse']
].map(([numero, titre, cle]) => ({
  numero, titre, projets: (TRAVAUX[cle] || []).filter(p => p.f)
}))
const chemin = (p, miniature = false) => `/${p.dos || 'travaux'}/${miniature ? 'fil/' : ''}${p.f}.webp`

export async function creerVisite (charge, rendu, calme, sortir, personnage) {
  const maison = (await charge('coupe')).scene
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#efe8da')
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 65)
  const soleil = new THREE.DirectionalLight('#ffdfb6', 2.4)
  soleil.position.set(5, 13, 9)
  soleil.castShadow = true
  soleil.shadow.mapSize.setScalar(2048)
  Object.assign(soleil.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 40 })
  soleil.shadow.normalBias = 0.018
  soleil.shadow.bias = -0.0003
  soleil.target.position.y = 6
  const lampe = new THREE.PointLight('#ffbd76', 5, 5)
  scene.add(maison, soleil, soleil.target, lampe, new THREE.HemisphereLight('#fff8ec','#dfb893', 1.85))
  const hote = clone(personnage.scene)
  hote.position.set(1.3, 13.06, 0.76)
  hote.rotation.set(0, 0.24, 0)
  hote.scale.setScalar(1)
  scene.add(hote)
  const animation = new THREE.AnimationMixer(hote)
  animation.clipAction(personnage.animations.find(c => c.name === 'Idle_Talking_Loop')).play()
  const cadres = []
  const textures = new THREE.TextureLoader()
  maison.traverse(o => {
    if (!o.isMesh) return
    o.receiveShadow = o.castShadow = true
    const projet = niveaux.flatMap(n => n.projets).find(p => p.f === o.name)
    if (!projet) return
    const map = textures.load(chemin(projet, true))
    map.colorSpace = THREE.SRGBColorSpace
    map.flipY = false
    o.material = new THREE.MeshBasicMaterial({ map, toneMapped: false })
    o.userData.projet = projet
    cadres.push(o)
  })
  const vue = document.createElement('section')
  vue.id = 'visite'
  vue.hidden = true
  vue.innerHTML = `
    <button class="retour">← Rue</button>
    <div class="defile" tabindex="0" aria-label="Défile pour monter dans la maison">
      ${niveaux.map(() => '<div></div>').join('')}
    </div>
    <div class="catalogue">
      <small></small><h2 aria-live="polite"></h2>
      <div class="projets"></div>
      <nav aria-label="Étages">${niveaux.map(n => `<button aria-label="${n.numero} · ${n.titre}">${n.numero}</button>`).join('')}</nav>
      <p>Défile pour changer d’étage</p>
    </div>
    <dialog aria-labelledby="titre-projet">
      <button class="fermer">Fermer ×</button><div class="media"></div>
      <footer><button aria-label="Projet précédent">←</button>
      <div><h2 id="titre-projet"></h2><span></span></div>
      <button aria-label="Projet suivant">→</button></footer>
    </dialog>`
  document.body.append(vue)
  const trouve = s => vue.querySelector(s)
  const defile = trouve('.defile')
  const liste = trouve('.projets')
  const boutons = [...vue.querySelectorAll('nav button')]
  const fiche = trouve('dialog')
  const media = trouve('.media')
  let niveau = -1, position = 0, selection = 0
  function voir (index) {
    const projets = niveaux[niveau].projets
    selection = (index + projets.length) % projets.length
    const p = projets[selection]
    trouve('#titre-projet').textContent = p.titre
    trouve('footer span').innerHTML = p.nature + (p.lien ? ` · <a href="${p.lien}" target="_blank" rel="noopener">Voir le site ↗</a>` : '')
    media.innerHTML = p.film
      ? `<video controls playsinline autoplay poster="${chemin(p)}" src="/travaux/films/${p.film}.mp4"></video>`
      : `<img alt="${p.titre}" src="${chemin(p)}">`
    if (!fiche.open) fiche.showModal()
  }
  trouve('.fermer').onclick = () => fiche.close()
  fiche.onclose = () => media.replaceChildren()
  trouve('footer button:first-child').onclick = () => voir(selection - 1)
  trouve('footer button:last-child').onclick = () => voir(selection + 1)
  function affiche (i) {
    niveau = i
    const n = niveaux[i]
    trouve('small').textContent = n.numero === 'Toit' ? 'Contact' : n.numero + (i ? ' étage' : '')
    trouve('.catalogue h2').textContent = n.titre
    boutons.forEach((b,j) => b.setAttribute('aria-current', j === i ? 'step' : 'false'))
    liste.replaceChildren()
    if (!n.projets.length) {
      liste.innerHTML = '<p>Spynel Kouton<br>Designer et développeur à Cotonou</p><a href="mailto:kspynel@gmail.com">kspynel@gmail.com ↗</a>'
    }
    n.projets.forEach((p,j) => {
      const b = document.createElement('button')
      b.innerHTML = `<img src="${chemin(p,true)}" alt=""><span>${p.titre}</span>`
      b.onclick = () => voir(j)
      liste.append(b)
    })
  }
  const destination = () => defile.scrollTop / Math.max(1, defile.clientHeight)
  function va (i) {
    defile.scrollTo({ top: THREE.MathUtils.clamp(i,0,4)*defile.clientHeight, behavior: calme.matches ? 'instant' : 'smooth' })
  }
  boutons.forEach((b,i) => { b.onclick = () => va(i) })
  trouve('.retour').onclick = () => {
    vue.hidden = true
    document.body.classList.remove('dedans')
    sortir()
  }
  window.addEventListener('keydown', e => {
    if (vue.hidden) return
    if (fiche.open) {
      if (e.key === 'ArrowLeft') voir(selection - 1)
      if (e.key === 'ArrowRight') voir(selection + 1)
      return
    }
    if (e.key === 'Escape') trouve('.retour').click()
    const cible = { ArrowDown: niveau+1, PageDown: niveau+1, ArrowUp: niveau-1, PageUp: niveau-1, Home: 0, End: 4 }[e.key]
    if (cible !== undefined) { e.preventDefault(); va(cible) }
  })
  // Regrouper les événements d'inertie du pavé tactile en un seul changement d'étage.
  let cumul = 0, dernier = 0, verrou = 0
  vue.addEventListener('wheel', e => {
    if (fiche.open || vue.hidden || e.ctrlKey || !e.deltaY) return
    e.preventDefault()
    const maintenant = performance.now()
    if (maintenant - dernier > 180 || cumul * e.deltaY < 0) cumul = 0
    dernier = maintenant
    if (maintenant < verrou) return
    cumul += e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? defile.clientHeight : 1)
    if (Math.abs(cumul) >= 35) {
      va(niveau + Math.sign(cumul))
      cumul = 0
      verrou = maintenant + 550
    }
  }, { passive: false })
  let depart
  vue.addEventListener('touchstart', e => {
    depart = !fiche.open && e.touches.length === 1 ? e.touches[0] : null
  }, { passive: true })
  vue.addEventListener('touchend', e => {
    if (!depart || fiche.open) return
    const fin = e.changedTouches[0]
    const dy = depart.clientY - fin.clientY
    if (Math.abs(dy) > Math.max(36, Math.abs(depart.clientX - fin.clientX))) va(niveau + Math.sign(dy))
    depart = null
  })
  defile.onclick = e => {
    rayon.setFromCamera({ x: e.clientX/innerWidth*2-1, y: 1-e.clientY/innerHeight*2 }, camera)
    const hit = rayon.intersectObjects(cadres)[0]
    const i = niveaux[niveau].projets.indexOf(hit?.object.userData.projet)
    if (i >= 0) voir(i)
  }
  return {
    ouvre () {
      vue.hidden = false
      document.body.classList.add('dedans')
      position = defile.scrollTop = 0
      affiche(0)
      defile.focus({ preventScroll: true })
    },
    dessine (dt, s) {
      const cible = THREE.MathUtils.clamp(destination(),0,4)
      position = calme.matches ? Math.round(cible) : THREE.MathUtils.damp(position,cible,10,dt)
      if (Math.round(position) !== niveau && !fiche.open) affiche(Math.round(position))
      const aspect = innerWidth / innerHeight
      const portrait = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches
      const largeur = portrait ? Math.max(8.6,aspect*10.7) : Math.max(12.8,aspect*6.3)
      const hauteur = largeur/aspect
      const dx = portrait ? 0 : largeur * 0.155
      const dy = portrait ? -hauteur*0.135 : 0
      Object.assign(camera,{ left:-largeur/2+dx,right:largeur/2+dx,top:hauteur/2+dy,bottom:-hauteur/2+dy })
      camera.updateProjectionMatrix()
      const y = 1.45+position*3.26-0.55*THREE.MathUtils.smoothstep(position,3,4)
      const souffle = calme.matches ? 0 : Math.sin(s*0.38)*0.24
      camera.position.set(7+souffle,y+2.35+1.95*THREE.MathUtils.smoothstep(position,3,4),16)
      camera.lookAt(0,y,0)
      lampe.position.set(0.6,y+0.62,0.45)
      lampe.intensity = 4.3+souffle
      animation.update(calme.matches ? 0 : dt)
      rendu.render(scene,camera)
    }
  }
}
