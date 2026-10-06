/**
 * Les fiches, legeres.
 *
 * La vue en details d'un travail, dans une boite modale qui prend
 * l'ecran : le film en grand, muet, sans commandes ; la phrase a
 * pastilles ; toutes les images. D'une fiche a l'autre sans fermer : les
 * fleches, les touches gauche et droite, un balayage au doigt — le
 * contenu s'efface et revient, le compteur roule, la teinte change. A
 * la fermeture, le ruban rejoint le travail qu'on lisait, et le focus
 * revient d'ou il est parti.
 *
 * Le ruban demande l'ouverture par « fiche:ouvrir » (l'identifiant, et
 * l'element d'ou l'on vient). Sans script : les fiches sont une annexe
 * apres la planche, et chaque legende y mene. Avec le script, ces
 * ancres ouvrent la boite aussi (la planche reste quand le mouvement
 * est reduit).
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { stopScroll, startScroll } from '../lib/scroll.js';

const SORTIE = 180;    // ms, le fondu de fermeture
const BASCULE = 230;   // ms, le contenu qui s'efface avant la fiche suivante
const RETOUR = 450;    // ms, le contenu qui revient

export default defineSection('fiches', '[data-fiches]', (root) => {
  const boite = document.querySelector('[data-fiche-boite]');
  if (!boite || typeof boite.showModal !== 'function') return;
  const html = document.documentElement;
  const fiches = [...root.querySelectorAll('.fiche')];
  const corps = boite.querySelector('[data-fiche-corps]');
  const fermer = boite.querySelector('[data-fiche-fermer]');
  const compte = boite.querySelector('[data-fiche-compte]');
  const nature = boite.querySelector('[data-fiche-nature]');
  const lien = boite.querySelector('[data-fiche-lien]');
  const prec = boite.querySelector('[data-fiche-prec]');
  const suiv = boite.querySelector('[data-fiche-suiv]');
  const annonce = boite.querySelector('[data-fiche-annonce]');
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  let ouverte = null;    // la fiche dans la boite
  let place = null;      // la marque laissee a sa place dans l'annexe
  let depuis = null;     // l'element qui l'a ouverte : le focus y revient
  let enCours = false;   // un passage a une autre fiche
  const minuteurs = new Set();
  const plusTard = (fn, ms) => { const t = setTimeout(() => { minuteurs.delete(t); fn(); }, ms); minuteurs.add(t); return t; };
  const annule = () => { for (const t of minuteurs) clearTimeout(t); minuteurs.clear(); };

  /* ── Le compteur roule, comme le nom dans le ruban ─────────────── */
  function roule(el, texte) {
    if (!el || el.dataset.mot === texte) return;
    el.dataset.mot = texte;
    for (const vieille of el.querySelectorAll('.roule[data-dehors]')) vieille.remove();
    const vieux = el.firstElementChild;
    const neuf = document.createElement('span');
    neuf.className = 'roule';
    [...texte].forEach((ch, i) => {
      const l = document.createElement('span');
      l.className = 'roule__l';
      l.style.setProperty('--i', i);
      l.textContent = ch;
      neuf.append(l);
    });
    el.append(neuf);
    if (env.reduced) { neuf.dataset.dedans = ''; vieux?.remove(); return; }
    requestAnimationFrame(() => { neuf.dataset.dedans = ''; });
    if (vieux) { vieux.dataset.dehors = ''; plusTard(() => vieux.remove(), 700); }
  }

  /* ── Les films : muets, en boucle, VP9 quand il passe ──────────── */
  function lanceFilms(fiche) {
    for (const v of fiche.querySelectorAll('video')) {
      if (v.dataset.film && vp9 && !v.getAttribute('src')) v.src = `${v.dataset.film}.webm`;
      if (!v.dataset.pret) {
        v.dataset.pret = '';
        v.addEventListener('error', () => {
          if (!v.dataset.film || !v.getAttribute('src')?.endsWith('.webm')) return;
          v.src = `${v.dataset.film}.mp4`; v.load(); v.play().catch(() => {});
        });
      }
      v.muted = true; v.loop = true;
      v.play().catch(() => {});
    }
  }

  /* ── Poser une fiche dans la boite ──────────────────────────────── */
  function pose(fiche) {
    place = document.createComment(` ${fiche.id} `);
    fiche.before(place);
    corps.append(fiche);
    corps.scrollTop = 0;
    const i = fiches.indexOf(fiche);
    boite.style.setProperty('--teinte', fiche.style.getPropertyValue('--teinte'));
    boite.setAttribute('aria-labelledby', `${fiche.id}-nom`);
    roule(compte, String(i + 1).padStart(2, '0'));
    if (nature) nature.textContent = fiche.dataset.nature || '';
    if (lien) {
      lien.hidden = !fiche.dataset.lien;
      if (fiche.dataset.lien) {
        lien.href = fiche.dataset.lien;
        const proto = fiche.dataset.lien.includes('figma.com');
        lien.firstChild.textContent = proto ? 'Le prototype' : 'Voir le site';
        lien.setAttribute('aria-label', `${proto ? 'Le prototype' : 'Voir le site'} ${fiche.dataset.titre || ''}`);
      }
    }
    if (annonce) annonce.textContent = `Fiche ${i + 1} sur ${fiches.length} : ${fiche.dataset.titre || ''}`;
    lanceFilms(fiche);
    ouverte = fiche;
  }

  /** La fiche retourne a sa place, ses films a l'arret. */
  function range() {
    if (!ouverte) return;
    for (const v of ouverte.querySelectorAll('video')) v.pause();
    if (place) place.replaceWith(ouverte);
    ouverte = null; place = null;
  }

  function ouvre(id, origineFocus) {
    const fiche = id ? document.getElementById(id) : null;
    if (!fiche?.classList.contains('fiche') || !fiches.includes(fiche)) return false;
    if (ouverte) range();
    annule();
    boite.removeAttribute('data-sort');
    corps.removeAttribute('data-sort'); corps.removeAttribute('data-entre');
    enCours = false;
    pose(fiche);
    depuis = origineFocus || null;
    html.setAttribute('data-fiche', '');   // le ruban met ses films en pause
    stopScroll();
    boite.showModal();
    return true;
  }

  /* ── D'une fiche a l'autre ─────────────────────────────────────── */
  function va(sens) {
    if (!ouverte || enCours) return;
    const i = fiches.indexOf(ouverte);
    const suivante = fiches[(i + sens + fiches.length) % fiches.length];
    if (env.reduced) { range(); pose(suivante); return; }
    enCours = true;
    corps.setAttribute('data-sort', '');
    plusTard(() => {
      range();
      corps.removeAttribute('data-sort');
      pose(suivante);
      corps.setAttribute('data-entre', '');
    }, BASCULE);
    plusTard(() => { corps.removeAttribute('data-entre'); enCours = false; }, BASCULE + RETOUR);
  }

  function ferme() {
    if (!boite.open || boite.hasAttribute('data-sort')) return;
    if (env.reduced) { boite.close(); return; }
    boite.setAttribute('data-sort', '');
    plusTard(() => boite.close(), SORTIE);
  }

  const auFerme = () => {
    annule();
    boite.removeAttribute('data-sort');
    corps.removeAttribute('data-sort'); corps.removeAttribute('data-entre');
    enCours = false;
    const lue = ouverte ? fiches.indexOf(ouverte) : -1;
    const titre = ouverte?.dataset.titre || '';
    range();
    html.removeAttribute('data-fiche');
    startScroll();
    const d = depuis; depuis = null;
    if (d?.isConnected && typeof d.focus === 'function') d.focus({ preventScroll: true });
    // Le ruban rejoint le travail qu'on lisait, s'il n'y est pas deja.
    const cartes = [...document.querySelectorAll('#realisations [data-carte]')];
    const visee = cartes.findIndex((c) => c.hasAttribute('data-vise'));
    if (lue >= 0 && lue !== visee) dispatchEvent(new CustomEvent('ruban:aller', { detail: { titre, index: lue }, cancelable: true }));
  };
  const auCancel = (e) => { e.preventDefault(); ferme(); };
  // Les petits visuels de la phrase menent aux grands : on defile la
  // boite, pas la page.
  const auClicCorps = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const cible = corps.querySelector(a.getAttribute('href'));
    if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: env.reduced ? 'auto' : 'smooth', block: 'center' });
  };
  const auClavier = (e) => {
    if (!boite.open || e.altKey || e.metaKey || e.ctrlKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); va(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); va(-1); }
  };
  let doigt = null;
  const auDoigtBas = (e) => { if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const auDoigtHaut = (e) => {
    if (!doigt || e.pointerType !== 'touch') return;
    const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y, dt = performance.now() - doigt.t;
    doigt = null;
    if (dt < 700 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) va(dx < 0 ? 1 : -1);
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
  boite.addEventListener('keydown', auClavier);
  fermer?.addEventListener('click', ferme);
  prec?.addEventListener('click', () => va(-1));
  suiv?.addEventListener('click', () => va(1));
  corps.addEventListener('click', auClicCorps);
  corps.addEventListener('pointerdown', auDoigtBas, { passive: true });
  corps.addEventListener('pointerup', auDoigtHaut, { passive: true });
  addEventListener('fiche:ouvrir', auDemande);
  document.addEventListener('click', auClicPage, true);

  return () => {
    boite.removeEventListener('close', auFerme);
    boite.removeEventListener('cancel', auCancel);
    boite.removeEventListener('keydown', auClavier);
    fermer?.removeEventListener('click', ferme);
    corps.removeEventListener('click', auClicCorps);
    corps.removeEventListener('pointerdown', auDoigtBas);
    corps.removeEventListener('pointerup', auDoigtHaut);
    removeEventListener('fiche:ouvrir', auDemande);
    document.removeEventListener('click', auClicPage, true);
    annule();
    if (boite.open) boite.close();
    range();
    html.removeAttribute('data-fiche');
  };
});
