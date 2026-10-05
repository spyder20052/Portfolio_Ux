/**
 * Les fiches.
 *
 * La vue en details d'un travail : une phrase, ou les faits sont des
 * pastilles collees et les visuels glisses entre les mots ; dessous, les
 * visuels en grand, le film, le lien. Elle s'ouvre depuis le ruban — qui
 * demande « fiche:ouvrir » avec l'identifiant de la fiche et l'element
 * d'ou l'on vient — dans une boite modale qui garde le monde de la
 * matiere, a la teinte du travail. On la referme par Echap ou le bouton :
 * la fiche retourne a sa place, le defilement reprend, le focus revient
 * d'ou il etait parti. Le ruban n'a pas bouge.
 *
 * Sans script : les fiches sont une annexe apres la planche, et chaque
 * legende y mene par son ancre. Avec le script, ces ancres ouvrent la
 * boite aussi (la planche reste quand le mouvement est reduit).
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { stopScroll, startScroll } from '../lib/scroll.js';

const SORTIE = 180;   // ms, le fondu de fermeture

export default defineSection('fiches', '[data-fiches]', () => {
  const boite = document.querySelector('[data-fiche-boite]');
  if (!boite || typeof boite.showModal !== 'function') return;
  const corps = boite.querySelector('[data-fiche-corps]');
  const murImg = boite.querySelector('[data-fiche-mur] img');
  const fermer = boite.querySelector('[data-fiche-fermer]');
  // VP9 seulement si le navigateur dit « probablement » : sinon la source
  // H.264 ecrite dans la page.
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  let ouverte = null;   // la fiche dans la boite
  let place = null;     // la marque laissee a sa place dans l'annexe
  let depuis = null;    // l'element qui l'a ouverte : le focus y revient
  let minuteur = 0;

  function ouvre(id, origine) {
    const fiche = id ? document.getElementById(id) : null;
    if (!fiche?.classList.contains('fiche')) return false;
    if (ouverte) range();
    clearTimeout(minuteur);
    boite.removeAttribute('data-sort');
    place = document.createComment(` ${id} `);
    fiche.before(place);
    corps.append(fiche);
    corps.scrollTop = 0;
    boite.style.setProperty('--teinte', fiche.style.getPropertyValue('--teinte'));
    boite.setAttribute('aria-labelledby', `${id}-nom`);
    if (murImg) {
      if (fiche.dataset.mur) murImg.src = fiche.dataset.mur;
      else murImg.removeAttribute('src');
    }
    for (const v of fiche.querySelectorAll('video[data-film]')) {
      if (vp9 && !v.getAttribute('src')) v.src = `${v.dataset.film}.webm`;
      if (!v.dataset.secours) {
        v.dataset.secours = '';
        // Le WebM ne passe pas : on repasse en H.264.
        v.addEventListener('error', () => {
          if (!v.getAttribute('src')?.endsWith('.webm')) return;
          v.src = `${v.dataset.film}.mp4`; v.load();
          if (v.hasAttribute('data-boucle')) v.play().catch(() => {});
        });
      }
    }
    // Une boucle (le chargement de Curious.) se joue d'elle-meme, muette.
    for (const v of fiche.querySelectorAll('video[data-boucle]')) v.play().catch(() => {});
    ouverte = fiche;
    depuis = origine || null;
    stopScroll();
    boite.showModal();
    return true;
  }

  /** La fiche retourne a sa place, ses films a l'arret. */
  function range() {
    if (!ouverte) return;
    for (const v of ouverte.querySelectorAll('video')) v.pause();
    if (place) place.replaceWith(ouverte);
    ouverte = null; place = null;
  }

  function ferme() {
    if (!boite.open || boite.hasAttribute('data-sort')) return;
    if (env.reduced) { boite.close(); return; }
    boite.setAttribute('data-sort', '');
    minuteur = setTimeout(() => boite.close(), SORTIE);
  }

  const auFerme = () => {
    clearTimeout(minuteur);
    boite.removeAttribute('data-sort');
    range();
    startScroll();
    const d = depuis; depuis = null;
    if (d?.isConnected && typeof d.focus === 'function') d.focus({ preventScroll: true });
  };
  // Echap : le fondu d'abord, la fermeture ensuite.
  const auCancel = (e) => { e.preventDefault(); ferme(); };
  // Les petits visuels de la phrase menent aux grands : on defile la
  // boite, pas la page.
  const auClicCorps = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const cible = corps.querySelector(a.getAttribute('href'));
    if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: env.reduced ? 'auto' : 'smooth', block: 'start' });
  };
  const auDemande = (e) => { if (ouvre(e.detail?.id, e.detail?.depuis)) e.preventDefault(); };
  // Les ancres de la planche, avant que le defilement ne les prenne.
  const auClicPage = (e) => {
    const a = e.target.closest?.('a[href^="#fiche-"]');
    if (!a || boite.contains(a)) return;
    if (ouvre(a.getAttribute('href').slice(1), a)) e.preventDefault();
  };

  boite.addEventListener('close', auFerme);
  boite.addEventListener('cancel', auCancel);
  fermer?.addEventListener('click', ferme);
  corps.addEventListener('click', auClicCorps);
  addEventListener('fiche:ouvrir', auDemande);
  document.addEventListener('click', auClicPage, true);

  return () => {
    boite.removeEventListener('close', auFerme);
    boite.removeEventListener('cancel', auCancel);
    fermer?.removeEventListener('click', ferme);
    corps.removeEventListener('click', auClicCorps);
    removeEventListener('fiche:ouvrir', auDemande);
    document.removeEventListener('click', auClicPage, true);
    clearTimeout(minuteur);
    if (boite.open) boite.close();
    range();
  };
});
