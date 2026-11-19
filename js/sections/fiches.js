/**
 * Les fiches, legeres.
 *
 * La vue en details d'un travail, dans un panneau modal qui sort du bas
 * et monte a 92 % de l'ecran (on le tire vers le bas, ou on clique a
 * cote, pour le fermer) : le film en grand, muet, sans commandes ; la phrase a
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

const SORTIE = 320;    // ms, le panneau qui redescend
const BASCULE = 230;   // ms, le contenu qui s'efface avant la fiche suivante
const RETOUR = 450;    // ms, le contenu qui revient
const H0 = { large: 300, etroit: 170 };   // px, la hauteur de rangee visee par la mosaique
const RANGEE = { min: 0.5, max: 2.3 };    // ... et ce qu'une rangee peut s'en ecarter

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
  const haut = boite.querySelector('[data-fiche-haut]');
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

  /* ── La mosaique : des rangees qui remplissent exactement la largeur ──
   * Chaque image pese son format. On choisit ou couper les rangees pour
   * que chacune, mise a la largeur, ait une hauteur proche de la cible
   * (programmation dynamique sur les coupes, cout quadratique) ; la
   * derniere rangee est une rangee comme les autres : elle remplit
   * aussi. Les pages entieres (`data-longue`) prennent leur rangee.   */
  function dispose(fiche) {
    const ul = fiche.querySelector('.fiche__images');
    if (!ul) return;
    // La largeur reelle, entiere par defaut : un pixel de trop et la
    // derniere image de chaque rangee passe a la suivante, en cascade.
    const W = Math.floor(ul.getBoundingClientRect().width) - 1;
    if (W <= 0) return;
    const ecart = parseFloat(getComputedStyle(ul).getPropertyValue('--ecart')) || 10;
    const h0 = W < 700 ? H0.etroit : H0.large;
    const lis = [...ul.children].filter((li) => !li.classList.contains('fiche__cale') && !li.hasAttribute('data-longue'));
    const r = lis.map((li) => parseFloat(li.style.getPropertyValue('--ar')) || 1);
    const n = r.length;
    const parRangee = W < 700 ? 3 : 7;
    const hauteur = (i, j) => { let sr = 0; for (let k = i; k < j; k++) sr += r[k]; return (W - ecart * (j - i - 1)) / sr; };
    // best[j] : le meilleur cout pour placer les j premieres images.
    const best = new Array(n + 1).fill(Infinity), coupe = new Array(n + 1).fill(-1);
    best[0] = 0;
    for (let j = 1; j <= n; j++) {
      for (let i = Math.max(0, j - parRangee); i < j; i++) {
        if (best[i] === Infinity) continue;
        const h = hauteur(i, j);
        if (h < h0 * RANGEE.min || h > h0 * RANGEE.max) continue;
        const c = best[i] + Math.pow((h - h0) / h0, 2);
        if (c < best[j]) { best[j] = c; coupe[j] = i; }
      }
    }
    // Les rangees, de la fin au debut ; si aucune coupe ne convient (une
    // image hors norme), on prend ce qu'on peut.
    const rangees = [];
    if (best[n] < Infinity) {
      for (let j = n; j > 0; j = coupe[j]) rangees.unshift([coupe[j], j]);
    } else {
      for (let i = 0; i < n; i += parRangee) rangees.push([i, Math.min(n, i + parRangee)]);
    }
    for (const [i, j] of rangees) {
      const h = Math.min(hauteur(i, j), h0 * RANGEE.max);
      let reste = W - ecart * (j - i - 1);
      for (let k = i; k < j; k++) {
        const w = k === j - 1 ? Math.max(1, Math.floor(reste)) : Math.floor(r[k] * h);
        reste -= w;
        lis[k].style.width = `${w}px`;
        const m = lis[k].querySelector('img, video');
        if (m) m.style.height = `${Math.round(h)}px`;
      }
    }
    ul.setAttribute('data-dispose', '');
    // Les pages entieres : leur cadre, sa place dans la fenetre, et la
    // course de l'image dedans. Une page qui tient dans le cadre n'est
    // pas epinglee : elle se montre entiere.
    epingles = [];
    const corpsH = corps.clientHeight;
    for (const li of ul.querySelectorAll('li[data-longue]')) {
      const fig = li.querySelector('figure'), img = li.querySelector('img');
      if (!fig || !img) continue;
      const w = +img.getAttribute('width') || 1, h = +img.getAttribute('height') || 1;
      const imgH = Math.floor(li.getBoundingClientRect().width) * h / w;
      const cadre = Math.min(Math.round(corpsH * 0.72), Math.round(imgH));
      const course = Math.max(0, Math.round(imgH - cadre));
      li.removeAttribute('data-court'); li.removeAttribute('data-epingle');
      li.style.height = ''; fig.style.height = ''; li.style.removeProperty('--haut'); li.style.removeProperty('--d');
      if (course < 40) { li.setAttribute('data-court', ''); continue; }
      li.setAttribute('data-epingle', '');
      fig.style.height = `${cadre}px`;
      li.style.setProperty('--haut', `${Math.round((corpsH - cadre) / 2)}px`);
      // Ou commence le cadre dans sa case : sous la legende. On ne lit pas
      // `offsetTop` du cadre : colle, il inclut son decalage.
      const leg = li.querySelector('.fiche__legende');
      const figOff = leg ? leg.offsetTop + leg.offsetHeight + (parseFloat(getComputedStyle(leg).marginBottom) || 0) : 0;
      li.style.height = `${Math.round(figOff + imgH)}px`;   // la legende au-dessus, puis toute la course
      epingles.push({ li, fig, img, course, figOff, haut: Math.round((corpsH - cadre) / 2) });
    }
    recule();
  }
  let epingles = [];   // les pages entieres epinglees, et leur course
  const deDispose = (fiche) => {
    const ul = fiche.querySelector('.fiche__images');
    if (!ul) return;
    ul.removeAttribute('data-dispose');
    for (const li of ul.children) { li.style.width = ''; const m = li.querySelector('img, video'); if (m) m.style.height = ''; }
    for (const li of ul.querySelectorAll('li[data-longue]')) {
      li.removeAttribute('data-court'); li.removeAttribute('data-epingle');
      li.style.height = ''; li.style.removeProperty('--haut'); li.style.removeProperty('--d');
      const fig = li.querySelector('figure'); if (fig) fig.style.height = '';
    }
    epingles = [];
  };
  let minuteurRedim = 0;
  const auRedim = () => { clearTimeout(minuteurRedim); minuteurRedim = setTimeout(() => { if (ouverte) dispose(ouverte); }, 120); };

  /* ── Le visuel en haut recule a mesure qu'on descend ───────────── */
  let rafP = 0;
  function recule() {
    rafP = 0;
    if (!ouverte) return;
    const hero = ouverte.querySelector('[data-fiche-hero]');
    if (!hero) return;
    const p = Math.min(1, Math.max(0, corps.scrollTop / Math.max(1, hero.offsetHeight)));
    hero.style.setProperty('--p', p.toFixed(3));
    // Les pages entieres : quand le cadre atteint sa place et s'y colle,
    // la suite du defilement fait defiler l'image dedans.
    if (!epingles.length) return;
    const base = corps.getBoundingClientRect().top;
    for (const e of epingles) {
      const depart = e.li.getBoundingClientRect().top - base + e.figOff;   // ou serait le cadre sans etre colle
      const d = Math.min(e.course, Math.max(0, e.haut - depart));
      e.li.style.setProperty('--d', d.toFixed(1));
    }
  }
  const auDefile = () => { if (!rafP) rafP = requestAnimationFrame(recule); };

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
    fiche.querySelector('[data-fiche-hero]')?.style.setProperty('--p', '0');
    // La mosaique attend que la mise en page soit faite.
    requestAnimationFrame(() => { if (ouverte === fiche) dispose(fiche); });
  }

  /** La fiche retourne a sa place, ses films a l'arret. */
  function range() {
    if (!ouverte) return;
    for (const v of ouverte.querySelectorAll('video')) v.pause();
    deDispose(ouverte);
    ouverte.querySelector('[data-fiche-hero]')?.style.removeProperty('--p');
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
    corps.scrollTop = 0;   // apres l'ouverture : fermee, la boite ne remet pas son defilement a zero
    recule();
    return true;
  }

  /* ── D'une fiche a l'autre ─────────────────────────────────────── */
  function va(sens) {
    if (!ouverte || enCours) return;
    const i = fiches.indexOf(ouverte);
    const suivante = fiches[(i + sens + fiches.length) % fiches.length];
    if (env.reduced) { range(); pose(suivante); corps.focus({ preventScroll: true }); return; }
    enCours = true;
    corps.setAttribute('data-sort', '');
    plusTard(() => {
      range();
      corps.removeAttribute('data-sort');
      pose(suivante);
      corps.setAttribute('data-entre', '');
      corps.focus({ preventScroll: true });   // le focus etait dans la fiche partie : il reste dans la boite
    }, BASCULE);
    plusTard(() => { corps.removeAttribute('data-entre'); enCours = false; }, BASCULE + RETOUR);
  }

  function ferme() {
    if (!boite.open || boite.hasAttribute('data-sort')) return;
    if (env.reduced) { boite.close(); return; }
    boite.setAttribute('data-sort', '');
    plusTard(() => boite.close(), SORTIE);
  }

  /* ── Tirer le panneau vers le bas ──────────────────────────────────
   * Par sa bande du haut (la poignee, le compteur). Il suit la main ;
   * lache au-dela d'un quart de sa hauteur, ou d'un geste vif, il
   * redescend et se ferme ; sinon il remonte a sa place.            */
  let tire = null;
  const auTireBas = (e) => {
    if (e.button !== 0 || e.target.closest('button, a') || boite.hasAttribute('data-sort')) return;
    tire = { y: e.clientY, t: performance.now(), dy: 0, id: e.pointerId };
    haut.setPointerCapture(e.pointerId);
    boite.removeAttribute('data-lache');
    boite.setAttribute('data-tire', '');
  };
  const auTire = (e) => {
    if (!tire || e.pointerId !== tire.id) return;
    tire.dy = Math.max(0, e.clientY - tire.y);
    boite.style.translate = `0 ${tire.dy.toFixed(1)}px`;
  };
  const auLache = (e) => {
    if (!tire || e.pointerId !== tire.id) return;
    const { dy, t } = tire; tire = null;
    const vite = dy / Math.max(1, performance.now() - t) > 0.6;
    boite.removeAttribute('data-tire');
    if (dy > boite.clientHeight * 0.25 || (vite && dy > 30)) {
      // Il repart d'ou la main l'a laisse.
      boite.style.setProperty('--tire', `${dy.toFixed(1)}px`);
      boite.style.removeProperty('translate');
      ferme();
    } else {
      boite.setAttribute('data-lache', '');
      boite.style.removeProperty('translate');
      plusTard(() => boite.removeAttribute('data-lache'), 320);
    }
  };
  // Un clic sur le fond assombri : la cible est la boite elle-meme, hors
  // de son rectangle.
  const auPose = (e) => { if (e.target === boite && e.animationName === 'fiche-sort') boite.setAttribute('data-pose', ''); };
  const auClicFond = (e) => {
    if (e.target !== boite) return;
    const r = boite.getBoundingClientRect();
    if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) ferme();
  };

  const auFerme = () => {
    annule();
    boite.removeAttribute('data-sort');
    boite.removeAttribute('data-tire'); boite.removeAttribute('data-lache'); boite.removeAttribute('data-pose');
    boite.style.removeProperty('--tire'); boite.style.removeProperty('translate');
    tire = null;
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
  boite.addEventListener('click', auClicFond);
  boite.addEventListener('animationend', auPose);
  haut?.addEventListener('pointerdown', auTireBas);
  haut?.addEventListener('pointermove', auTire);
  haut?.addEventListener('pointerup', auLache);
  haut?.addEventListener('pointercancel', auLache);
  fermer?.addEventListener('click', ferme);
  prec?.addEventListener('click', () => va(-1));
  suiv?.addEventListener('click', () => va(1));
  corps.addEventListener('click', auClicCorps);
  corps.addEventListener('pointerdown', auDoigtBas, { passive: true });
  corps.addEventListener('pointerup', auDoigtHaut, { passive: true });
  corps.addEventListener('scroll', auDefile, { passive: true });
  addEventListener('resize', auRedim);
  addEventListener('fiche:ouvrir', auDemande);
  document.addEventListener('click', auClicPage, true);

  return () => {
    boite.removeEventListener('close', auFerme);
    boite.removeEventListener('cancel', auCancel);
    boite.removeEventListener('keydown', auClavier);
    boite.removeEventListener('click', auClicFond);
    boite.removeEventListener('animationend', auPose);
    haut?.removeEventListener('pointerdown', auTireBas);
    haut?.removeEventListener('pointermove', auTire);
    haut?.removeEventListener('pointerup', auLache);
    haut?.removeEventListener('pointercancel', auLache);
    fermer?.removeEventListener('click', ferme);
    corps.removeEventListener('click', auClicCorps);
    corps.removeEventListener('pointerdown', auDoigtBas);
    corps.removeEventListener('pointerup', auDoigtHaut);
    corps.removeEventListener('scroll', auDefile);
    removeEventListener('resize', auRedim);
    cancelAnimationFrame(rafP);
    removeEventListener('fiche:ouvrir', auDemande);
    document.removeEventListener('click', auClicPage, true);
    annule();
    if (boite.open) boite.close();
    range();
    html.removeAttribute('data-fiche');
  };
});
