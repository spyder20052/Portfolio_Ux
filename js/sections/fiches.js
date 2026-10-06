/**
 * Les fiches.
 *
 * La vue en details d'un travail, dans le monde du ruban : le mur a la
 * teinte du travail, le film en grand dessus avec son reflet sur le sol
 * — la presentation —, la phrase a pastilles, puis **toutes** les images
 * du travail, a leur format, en rangees. Elles sortent du film au
 * defilement, comme on deballe un dossier : chacune part du centre du
 * film et vole a sa place quand sa rangee approche.
 *
 * On passe d'une fiche a l'autre sans fermer : les fleches, les touches
 * gauche et droite, un balayage au doigt. La couleur du travail suivant
 * balaie l'ecran en vague — celle du ruban —, le compteur roule, et la
 * fiche suivante arrive derriere la vague. A la fermeture, le ruban
 * rejoint le travail qu'on lisait.
 *
 * Le ruban demande l'ouverture par « fiche:ouvrir » (l'identifiant, et
 * l'element d'ou l'on vient : le focus y revient). Sans script : les
 * fiches sont une annexe apres la planche, et chaque legende y mene.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { clamp } from '../lib/courbe.js';
import { stopScroll, startScroll } from '../lib/scroll.js';
import { creeMatiere } from '../lib/matiere.js';

const SORTIE = 180;    // ms, le fondu de fermeture
const VAGUE = 900;     // ms, la vague d'une fiche a l'autre
const BASCULE = 430;   // ms, quand la vague couvre tout : on change la fiche
const PORTEE = 0.3;    // hauteurs d'ecran : la distance sur laquelle une image vole a sa place
const DU_FILM = 0.7;   // hauteurs d'ecran sous le film : jusque-la les images en sortent ; plus bas, elles montent du sol
const PENTES = [-7, 5, -4, 8, -6, 3, -8, 6];   // degres : l'inclinaison de depart des images, dans le tas

export default defineSection('fiches', '[data-fiches]', (root) => {
  const boite = document.querySelector('[data-fiche-boite]');
  if (!boite || typeof boite.showModal !== 'function') return;
  const fiches = [...root.querySelectorAll('.fiche')];
  const corps = boite.querySelector('[data-fiche-corps]');
  const murImg = boite.querySelector('[data-fiche-mur] img');
  const vague = boite.querySelector('[data-fiche-vague]');
  const fermer = boite.querySelector('[data-fiche-fermer]');
  const compte = boite.querySelector('[data-fiche-compte]');
  const nature = boite.querySelector('[data-fiche-nature]');
  const lien = boite.querySelector('[data-fiche-lien]');
  const prec = boite.querySelector('[data-fiche-prec]');
  const suiv = boite.querySelector('[data-fiche-suiv]');
  const annonce = boite.querySelector('[data-fiche-annonce]');
  const marque = boite.querySelector('[data-fiche-marque]');
  const goo = boite.querySelector('[data-fiche-goo]');
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  let ouverte = null;    // la fiche dans la boite
  let place = null;      // la marque laissee a sa place dans l'annexe
  let depuis = null;     // l'element qui l'a ouverte : le focus y revient
  let indexOuvert = -1;  // la fiche ouverte au depart : si on en a change, le ruban suit
  let enCours = false;   // une vague passe
  const minuteurs = new Set();
  const plusTard = (fn, ms) => { const t = setTimeout(() => { minuteurs.delete(t); fn(); }, ms); minuteurs.add(t); return t; };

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

  /* ── La matiere, vivante dans la boite ─────────────────────────── */
  let matiere = null, rafVie = 0, avant = 0, cageW = 0, cageH = 0, matiereT = 0;
  let mx = 0, my = 0, mt = 0, vMain = 0;
  function vie(now) {
    rafVie = 0;
    if (!boite.open || env.reduced || !matiere || !marque) { avant = 0; return; }
    const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 0.016;
    avant = now;
    const r = marque.getBoundingClientRect();
    if (r.width) {
      const pres = mx > r.left - 240 && mx < r.right + 240 && my > r.top - 200 && my < r.bottom + 200;
      matiereT += dt;
      // Loin de la main, trois fois moins souvent : le filtre de fusion est
      // ce qu'il y a de plus cher a redessiner.
      if (pres || matiereT >= 0.055) {
        const pas = matiereT; matiereT = 0;
        if (Math.abs(r.width - cageW) > 0.5 || Math.abs(r.height - cageH) > 0.5) { cageW = r.width; cageH = r.height; matiere.cage(cageW, cageH); }
        const dedans = mx > r.left - 120 && mx < r.right + 120 && my > r.top - 90 && my < r.bottom + 90;
        matiere.pas(pas, { x: mx - r.left, y: my - r.top, v: vMain, dedans: dedans && mt > 0 });
      }
    }
    if (!document.hidden) rafVie = requestAnimationFrame(vie);
  }
  const auPointeur = (e) => {
    const now = performance.now();
    const dt = mt ? Math.min(0.1, (now - mt) / 1000) : 0.016;
    vMain += (Math.hypot(e.clientX - mx, e.clientY - my) / dt - vMain) * 0.4;
    mx = e.clientX; my = e.clientY; mt = now;
  };
  function reveille() {
    if (env.reduced || !goo) return;
    if (!matiere) matiere = creeMatiere(goo);
    if (!rafVie) rafVie = requestAnimationFrame(vie);
  }
  function endort() { cancelAnimationFrame(rafVie); rafVie = 0; avant = 0; }

  /* ── Le deballage : les images sortent du film ─────────────────── */
  let images = [];   // { el, dx, dy, r, haut, h, fini }
  let origine = null, rafDeal = 0;
  function prepareDeballage() {
    images = [];
    if (!ouverte || env.reduced) return;
    const base = corps.getBoundingClientRect();
    const sy = corps.scrollTop;
    const foyer = ouverte.querySelector('.fiche__video') || ouverte.querySelector('.fiche__phrase');
    if (!foyer) return;
    const f = foyer.getBoundingClientRect();
    origine = { x: f.left - base.left + f.width / 2, y: f.top - base.top + sy + f.height / 2 };
    const lis = [...ouverte.querySelectorAll('.fiche__images > li:not(.fiche__cale)')];
    const H = corps.clientHeight;
    const basFoyer = f.bottom - base.top + sy;
    lis.forEach((li, i) => {
      li.style.transform = ''; li.style.opacity = '';
      const r = li.getBoundingClientRect();
      const haut = r.top - base.top + sy;
      // Les premieres rangees sortent du film ; les suivantes, trop loin,
      // montent du sol — d'un peu plus bas que leur place.
      const duFilm = haut < basFoyer + H * DU_FILM;
      const dx = duFilm ? origine.x - (r.left - base.left + r.width / 2) : 0;
      const dy = duFilm ? origine.y - (haut + r.height / 2) : H * 0.22;
      images.push({ el: li, dx, dy, k0: duFilm ? 0.3 : 0.86, r: PENTES[i % PENTES.length] * (duFilm ? 1 : 0.4), haut, h: r.height, fini: false });
      li.style.willChange = 'transform, opacity';
    });
    deballe();
  }
  function deballe() {
    rafDeal = 0;
    if (!images.length) return;
    const H = corps.clientHeight, bas = corps.scrollTop + H;
    let reste = 0;
    for (const im of images) {
      if (im.fini) continue;
      // L'image vole des que sa rangee entre par le bas de l'ecran, et
      // est posee quand son haut atteint les deux tiers de la hauteur.
      const p = clamp((bas - im.haut) / (H * PORTEE), 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      if (p >= 1) {
        im.fini = true; im.el.style.transform = ''; im.el.style.opacity = ''; im.el.style.willChange = '';
        continue;
      }
      reste++;
      im.el.style.transform = `translate(${(im.dx * (1 - e)).toFixed(1)}px, ${(im.dy * (1 - e)).toFixed(1)}px) scale(${(im.k0 + (1 - im.k0) * e).toFixed(4)}) rotate(${(im.r * (1 - e)).toFixed(2)}deg)`;
      im.el.style.opacity = Math.min(1, e * 1.6).toFixed(3);
    }
    if (!reste) images = [];
  }
  const auDefile = () => {
    if (murImg) murImg.style.setProperty('--par', `${(corps.scrollTop * -0.07).toFixed(1)}px`);
    if (!rafDeal && images.length) rafDeal = requestAnimationFrame(deballe);
  };
  let minuteurRedim = 0;
  const auRedim = () => { clearTimeout(minuteurRedim); minuteurRedim = setTimeout(() => { if (boite.open) prepareDeballage(); }, 150); };

  /* ── Le film : son reflet suit la lecture (captureStream) ──────── */
  function prepareFilm(fiche) {
    for (const v of fiche.querySelectorAll('video[data-film]')) {
      if (vp9 && !v.getAttribute('src')) v.src = `${v.dataset.film}.webm`;
      if (v.dataset.pret) continue;
      v.dataset.pret = '';
      v.addEventListener('error', () => {
        if (!v.getAttribute('src')?.endsWith('.webm')) return;
        v.src = `${v.dataset.film}.mp4`; v.load();
        if (v.hasAttribute('data-boucle')) v.play().catch(() => {});
      });
    }
    const film = fiche.querySelector('[data-fiche-film]');
    const video = film?.querySelector('.fiche__video');
    if (video && !video.dataset.reflet) {
      video.dataset.reflet = '';
      video.addEventListener('playing', () => {
        film.setAttribute('data-joue', '');
        if (!video.captureStream) return;
        let rv = film.querySelector('.fiche__reflet--video');
        if (!rv) {
          rv = document.createElement('video');
          rv.className = 'fiche__reflet fiche__reflet--video';
          rv.muted = true; rv.playsInline = true; rv.setAttribute('aria-hidden', 'true');
          film.append(rv);
        }
        if (!rv.srcObject) rv.srcObject = video.captureStream();
        rv.play().catch(() => {});
      });
      video.addEventListener('pause', () => { film.removeAttribute('data-joue'); film.querySelector('.fiche__reflet--video')?.pause(); });
    }
    for (const v of fiche.querySelectorAll('video[data-boucle]')) v.play().catch(() => {});
  }

  /* ── Poser une fiche dans la boite ──────────────────────────────── */
  function pose(fiche) {
    place = document.createComment(` ${fiche.id} `);
    fiche.before(place);
    corps.append(fiche);
    corps.scrollTop = 0;
    if (murImg) murImg.style.setProperty('--par', '0px');
    const i = fiches.indexOf(fiche);
    boite.style.setProperty('--teinte', fiche.style.getPropertyValue('--teinte'));
    boite.setAttribute('aria-labelledby', `${fiche.id}-nom`);
    if (murImg) { if (fiche.dataset.mur) murImg.src = fiche.dataset.mur; else murImg.removeAttribute('src'); }
    roule(compte, String(i + 1).padStart(2, '0'));
    if (nature) nature.textContent = fiche.dataset.nature || '';
    if (lien) {
      lien.hidden = !fiche.dataset.lien;
      if (fiche.dataset.lien) { lien.href = fiche.dataset.lien; lien.setAttribute('aria-label', `Voir le site ${fiche.dataset.titre || ''}`); }
    }
    if (annonce) annonce.textContent = `Fiche ${i + 1} sur ${fiches.length} : ${fiche.dataset.titre || ''}`;
    prepareFilm(fiche);
    ouverte = fiche;
    // Les images attendent que la mise en page soit faite pour savoir
    // d'ou elles partent et ou elles vont.
    requestAnimationFrame(() => requestAnimationFrame(prepareDeballage));
  }

  /** La fiche retourne a sa place, ses films a l'arret. */
  function range() {
    if (!ouverte) return;
    for (const v of ouverte.querySelectorAll('video')) v.pause();
    for (const li of ouverte.querySelectorAll('.fiche__images > li')) { li.style.transform = ''; li.style.opacity = ''; li.style.willChange = ''; }
    images = [];
    if (place) place.replaceWith(ouverte);
    ouverte = null; place = null;
  }

  function ouvre(id, origineFocus) {
    const fiche = id ? document.getElementById(id) : null;
    if (!fiche?.classList.contains('fiche') || !fiches.includes(fiche)) return false;
    if (ouverte) range();
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    boite.removeAttribute('data-sort'); boite.removeAttribute('data-sens');
    corps.removeAttribute('data-sort'); corps.removeAttribute('data-entre');
    vague?.removeAttribute('data-passe');
    enCours = false;
    pose(fiche);
    indexOuvert = fiches.indexOf(fiche);
    depuis = origineFocus || null;
    stopScroll();
    boite.showModal();
    reveille();
    return true;
  }

  /* ── D'une fiche a l'autre : la vague ───────────────────────────── */
  function va(sens) {
    if (!ouverte || enCours) return;
    const i = fiches.indexOf(ouverte);
    const suivante = fiches[(i + sens + fiches.length) % fiches.length];
    if (env.reduced) { range(); pose(suivante); return; }
    enCours = true;
    const dir = sens > 0 ? 'suiv' : 'prec';
    boite.dataset.sens = dir;
    if (vague) {
      vague.style.setProperty('--teinte', suivante.style.getPropertyValue('--teinte'));
      vague.removeAttribute('data-passe');
      void vague.offsetWidth;   // relance l'animation
      vague.setAttribute('data-passe', '');
    }
    corps.setAttribute('data-sort', '');
    plusTard(() => {
      range();
      corps.removeAttribute('data-sort');
      pose(suivante);
      corps.setAttribute('data-entre', '');
    }, BASCULE);
    plusTard(() => {
      vague?.removeAttribute('data-passe');
      corps.removeAttribute('data-entre');
      enCours = false;
    }, VAGUE);
  }

  function ferme() {
    if (!boite.open || boite.hasAttribute('data-sort')) return;
    if (env.reduced) { boite.close(); return; }
    boite.setAttribute('data-sort', '');
    plusTard(() => boite.close(), SORTIE);
  }

  const auFerme = () => {
    for (const t of minuteurs) clearTimeout(t);
    minuteurs.clear();
    boite.removeAttribute('data-sort');
    vague?.removeAttribute('data-passe');
    enCours = false;
    const lue = ouverte ? fiches.indexOf(ouverte) : -1;
    endort();
    range();
    startScroll();
    const d = depuis; depuis = null;
    if (d?.isConnected && typeof d.focus === 'function') d.focus({ preventScroll: true });
    // On a change de fiche : le ruban rejoint le travail qu'on lisait.
    if (lue >= 0 && lue !== indexOuvert) {
      const titre = fiches[lue].dataset.titre || '';
      dispatchEvent(new CustomEvent('ruban:aller', { detail: { titre, index: lue }, cancelable: true }));
    }
  };
  const auCancel = (e) => { e.preventDefault(); ferme(); };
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
    if (t && (t.tagName === 'VIDEO' || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); va(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); va(-1); }
  };
  // Un balayage au doigt, d'un bord a l'autre.
  let doigt = null;
  const auDoigtBas = (e) => { if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const auDoigtHaut = (e) => {
    if (!doigt || e.pointerType !== 'touch') return;
    const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y, dt = performance.now() - doigt.t;
    doigt = null;
    if (dt < 700 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) va(dx < 0 ? 1 : -1);
  };
  const auDemande = (e) => { if (ouvre(e.detail?.id, e.detail?.depuis)) e.preventDefault(); };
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
  corps.addEventListener('scroll', auDefile, { passive: true });
  corps.addEventListener('pointerdown', auDoigtBas, { passive: true });
  corps.addEventListener('pointerup', auDoigtHaut, { passive: true });
  boite.addEventListener('pointermove', auPointeur, { passive: true });
  addEventListener('resize', auRedim);
  addEventListener('fiche:ouvrir', auDemande);
  document.addEventListener('click', auClicPage, true);

  return () => {
    boite.removeEventListener('close', auFerme);
    boite.removeEventListener('cancel', auCancel);
    boite.removeEventListener('keydown', auClavier);
    fermer?.removeEventListener('click', ferme);
    corps.removeEventListener('click', auClicCorps);
    corps.removeEventListener('scroll', auDefile);
    corps.removeEventListener('pointerdown', auDoigtBas);
    corps.removeEventListener('pointerup', auDoigtHaut);
    boite.removeEventListener('pointermove', auPointeur);
    removeEventListener('resize', auRedim);
    endort();
    removeEventListener('fiche:ouvrir', auDemande);
    document.removeEventListener('click', auClicPage, true);
    for (const t of minuteurs) clearTimeout(t);
    cancelAnimationFrame(rafDeal);
    if (boite.open) boite.close();
    range();
  };
});
