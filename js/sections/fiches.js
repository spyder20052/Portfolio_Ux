/**
 * Les fiches : la carte qui s'ouvre.
 *
 * La fiche, c'est la carte visee du ruban qui grandit jusqu'a remplir
 * la bande libre de l'ecran, dans le meme monde. Son film reprend la ou
 * la carte en etait ; le reste — trois lignes, puis toutes les images —
 * vient dessous, en defilant dans la vue. D'une fiche a l'autre, c'est
 * le ruban qui bouge : la carte se referme, le ruban avance d'une carte
 * (son nom roule, sa couleur balaie), la suivante s'ouvre. Fleches en
 * haut a droite, touches gauche et droite, balayage au doigt, et la
 * regle du ruban. Fermer : le bouton « La fiche » du ruban, ou Echap ;
 * le focus revient d'ou il est parti.
 *
 * Le ruban demande l'ouverture par « fiche:ouvrir » (l'identifiant de
 * la fiche, l'element d'ou l'on vient) et, quand une fiche est ouverte,
 * remet a cette section les clics de sa regle (« fiche:aller »). Sans
 * script ou en mouvement reduit : les fiches sont une annexe apres la
 * planche, et chaque legende y mene.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { stopScroll, startScroll } from '../lib/scroll.js';

const OUVRE = 550;     // ms, la carte qui grandit
const FERME = 380;     // ms, la carte qui se referme
const VOYAGE = 0.85;   // s, le ruban qui avance d'une carte
const POSE = 140;      // ms, le temps que le ruban se pose avant d'ouvrir la suivante

export default defineSection('fiches', '[data-fiches]', (root) => {
  const ruban = document.querySelector('#realisations');
  const vue = ruban?.querySelector('[data-fiche-vue]');
  if (!ruban || !vue) return;
  const html = document.documentElement;
  const corps = vue.querySelector('[data-fiche-corps]');
  const prec = vue.querySelector('[data-fiche-prec]');
  const suiv = vue.querySelector('[data-fiche-suiv]');
  const annonce = vue.querySelector('[data-fiche-annonce]');
  const bouton = ruban.querySelector('[data-ruban-fiche]');
  const fiches = [...root.querySelectorAll('.fiche')];
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  let ouverte = null;    // la fiche dans la vue
  let place = null;      // la marque laissee a sa place dans l'annexe
  let depuis = null;     // l'element qui l'a ouverte : le focus y revient
  let enCours = false;   // une ouverture, une fermeture ou un voyage
  let jeton = 0;         // pour ignorer ce qui finit apres une annulation
  const minuteurs = new Set();
  const plusTard = (fn, ms) => { const t = setTimeout(() => { minuteurs.delete(t); fn(); }, ms); minuteurs.add(t); return t; };
  const annule = () => { for (const t of minuteurs) clearTimeout(t); minuteurs.clear(); jeton++; };

  /** La carte visee du ruban, et le rectangle de son image a l'ecran. */
  const carteVisee = () => ruban.querySelector('[data-carte][data-vise]');
  const rectCarte = (carte) => carte?.querySelector('figure > img')?.getBoundingClientRect() || null;

  function prepareFilms(fiche) {
    for (const v of fiche.querySelectorAll('video[data-film]')) {
      if (vp9 && !v.getAttribute('src')) v.src = `${v.dataset.film}.webm`;
      if (v.dataset.pret) continue;
      v.dataset.pret = '';
      v.addEventListener('error', () => {
        if (!v.getAttribute('src')?.endsWith('.webm')) return;
        v.src = `${v.dataset.film}.mp4`; v.load(); v.play().catch(() => {});
      });
    }
  }

  /* ── Ouvrir : la carte grandit jusqu'a sa place ────────────────── */
  function ouvre(id, origineFocus) {
    const fiche = id ? document.getElementById(id) : null;
    if (!fiche?.classList.contains('fiche') || !fiches.includes(fiche) || enCours) return false;
    const carte = carteVisee();
    const depart = rectCarte(carte);
    const mien = ++jeton;
    enCours = true;
    // La fiche vient dans la vue ; la carte videe de ses voisines.
    place = document.createComment(` ${id} `);
    fiche.before(place);
    corps.append(fiche);
    ouverte = fiche;
    depuis = origineFocus || null;
    vue.hidden = false;
    corps.scrollTop = 0;   // apres l'avoir montree : cache, un defilement ne se remet pas a zero
    ruban.setAttribute('data-fiche', '');
    html.setAttribute('data-fiche', '');
    const i = fiches.indexOf(fiche);
    prec?.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
    suiv?.setAttribute('aria-disabled', i === fiches.length - 1 ? 'true' : 'false');
    bouton?.setAttribute('aria-label', `Fermer la fiche de ${fiche.dataset.titre || ''}`);
    if (annonce) annonce.textContent = `Fiche ${i + 1} sur ${fiches.length} : ${fiche.dataset.titre || ''}`;
    stopScroll();
    // Le film reprend la ou la carte en etait, muet ; ses commandes
    // viennent une fois la carte ouverte.
    prepareFilms(fiche);
    const film = fiche.querySelector('.fiche__video');
    const filmCarte = carte?.querySelector('.carte__video');
    if (film) {
      film.muted = true; film.loop = true;
      try { film.currentTime = filmCarte && !filmCarte.paused ? filmCarte.currentTime : 0; } catch { /* pas encore charge */ }
      film.play().catch(() => {});
    }
    for (const v of fiche.querySelectorAll('video[data-boucle]')) v.play().catch(() => {});
    // De la carte a sa place : la transformation inverse, posee d'un
    // coup, puis relachee en transition.
    const media = fiche.querySelector('[data-fiche-media]');
    const arrivee = media?.getBoundingClientRect();
    if (media && depart && arrivee?.width && !env.reduced) {
      media.removeAttribute('data-vole');
      media.style.transition = 'none';
      media.style.transform = `translate(${(depart.left - arrivee.left).toFixed(1)}px, ${(depart.top - arrivee.top).toFixed(1)}px) scale(${(depart.width / arrivee.width).toFixed(4)}, ${(depart.height / arrivee.height).toFixed(4)})`;
      void media.offsetWidth;
      media.style.transition = '';
      media.setAttribute('data-vole', '');
      media.style.transform = '';
    }
    bouton?.focus({ preventScroll: true });
    plusTard(() => {
      if (mien !== jeton) return;
      fiche.setAttribute('data-ouverte', '');
      media?.removeAttribute('data-vole');
      if (film) film.controls = true;
      enCours = false;
    }, env.reduced ? 0 : OUVRE);
    return true;
  }

  /* ── Fermer : la carte se referme ──────────────────────────────── */
  function ferme(apres) {
    if (!ouverte || enCours) return false;
    const fiche = ouverte;
    const mien = ++jeton;
    enCours = true;
    fiche.removeAttribute('data-ouverte');
    const film = fiche.querySelector('.fiche__video');
    if (film) film.controls = false;
    // La carte se referme sur sa place, d'ou que le media soit (la fiche
    // a pu defiler) ; le ruban reprendra son film la ou la fiche en est.
    const carte = carteVisee();
    const filmCarte = carte?.querySelector('.carte__video');
    const media = fiche.querySelector('[data-fiche-media]');
    const depart = rectCarte(carte);
    const ici = media?.getBoundingClientRect();
    corps.scrollTop = 0;
    if (media && depart && ici?.width && !env.reduced) {
      media.style.transition = 'none';
      media.style.transform = '';
      const base = media.getBoundingClientRect();
      media.style.transform = `translate(${(ici.left - base.left).toFixed(1)}px, ${(ici.top - base.top).toFixed(1)}px)`;
      void media.offsetWidth;
      media.style.transition = `transform ${FERME}ms var(--e-out)`;
      media.style.transform = `translate(${(depart.left - base.left).toFixed(1)}px, ${(depart.top - base.top).toFixed(1)}px) scale(${(depart.width / base.width).toFixed(4)}, ${(depart.height / base.height).toFixed(4)})`;
    }
    ruban.removeAttribute('data-fiche');
    plusTard(() => {
      if (mien !== jeton) return;
      html.removeAttribute('data-fiche');
      if (filmCarte && film) { try { filmCarte.currentTime = film.currentTime; } catch { /* rien */ } }
      range();
      enCours = false;
      apres?.();
    }, env.reduced ? 0 : FERME);
    return true;
  }

  /** La fiche retourne a sa place, ses films a l'arret, la vue vide. */
  function range() {
    if (!ouverte) return;
    for (const v of ouverte.querySelectorAll('video')) v.pause();
    const media = ouverte.querySelector('[data-fiche-media]');
    if (media) { media.removeAttribute('data-vole'); media.style.transform = ''; media.style.transition = ''; }
    ouverte.removeAttribute('data-ouverte');
    if (place) place.replaceWith(ouverte);
    ouverte = null; place = null;
    vue.hidden = true;
    bouton?.setAttribute('aria-label', `La fiche de ${ruban.querySelector('[data-carte][data-vise] b')?.textContent || ''}`);
  }

  function fermeEtRend() {
    const d = depuis; depuis = null;
    if (!ferme(() => {
      startScroll();
      if (d?.isConnected && typeof d.focus === 'function') d.focus({ preventScroll: true });
    })) depuis = d;
  }

  /* ── D'une fiche a l'autre : le ruban voyage ───────────────────── */
  function va(index) {
    if (!ouverte || enCours) return;
    const cible = fiches[index];
    if (!cible || cible === ouverte) return;
    const d = depuis;
    ferme(() => {
      startScroll();
      const mien = jeton;
      let parti = false;
      const arrive = () => {
        if (parti || mien !== jeton) return;
        parti = true;
        // Le ruban se pose (son rendu suit le defilement d'un souffle),
        // puis la carte s'ouvre.
        plusTard(() => { if (mien === jeton && ouvre(cible.id, d)) depuis = d; }, POSE);
      };
      // Le ruban amene la carte au point de mire, a son rythme.
      const ev = new CustomEvent('ruban:aller', { detail: { index, titre: cible.dataset.titre, duree: VOYAGE, apres: arrive }, cancelable: true });
      dispatchEvent(ev);
      if (!ev.defaultPrevented) arrive();
      plusTard(arrive, VOYAGE * 1000 + 400);   // au cas ou le moteur ne rappelle pas
    });
  }
  const vaSuiv = () => { if (ouverte) va(fiches.indexOf(ouverte) + 1); };
  const vaPrec = () => { if (ouverte) va(fiches.indexOf(ouverte) - 1); };

  /* ── Les evenements ─────────────────────────────────────────────── */
  const auDemande = (e) => {
    if (env.reduced) return;
    if (ouverte) { fermeEtRend(); e.preventDefault(); return; }
    if (ouvre(e.detail?.id, e.detail?.depuis)) e.preventDefault();
  };
  const auAller = (e) => { if (ouverte) { e.preventDefault(); va(e.detail?.index); } };
  const auClavier = (e) => {
    if (!ouverte || e.altKey || e.metaKey || e.ctrlKey) return;
    const t = e.target;
    if (t && (t.tagName === 'VIDEO' || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape') { e.preventDefault(); fermeEtRend(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); vaSuiv(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); vaPrec(); }
  };
  let doigt = null;
  const auDoigtBas = (e) => { if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const auDoigtHaut = (e) => {
    if (!doigt || e.pointerType !== 'touch') return;
    const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y, dt = performance.now() - doigt.t;
    doigt = null;
    if (dt < 700 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) (dx < 0 ? vaSuiv : vaPrec)();
  };

  addEventListener('fiche:ouvrir', auDemande);
  addEventListener('fiche:aller', auAller);
  document.addEventListener('keydown', auClavier);
  prec?.addEventListener('click', vaPrec);
  suiv?.addEventListener('click', vaSuiv);
  corps.addEventListener('pointerdown', auDoigtBas, { passive: true });
  corps.addEventListener('pointerup', auDoigtHaut, { passive: true });

  return () => {
    removeEventListener('fiche:ouvrir', auDemande);
    removeEventListener('fiche:aller', auAller);
    document.removeEventListener('keydown', auClavier);
    prec?.removeEventListener('click', vaPrec);
    suiv?.removeEventListener('click', vaSuiv);
    corps.removeEventListener('pointerdown', auDoigtBas);
    corps.removeEventListener('pointerup', auDoigtHaut);
    annule();
    ruban.removeAttribute('data-fiche'); html.removeAttribute('data-fiche');
    range();
    startScroll();
  };
});
