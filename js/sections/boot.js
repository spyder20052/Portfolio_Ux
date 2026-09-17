/**
 * 00 — Cinematique de lancement.
 *
 * Le hero s'assemble sous les yeux du visiteur. Les cartes des projets
 * arrivent des bords de l'ecran en tournant, se rangent en eventail,
 * puis le titre se pose ligne par ligne.
 *
 * Il n'y a pas de voile ni d'ecran de chargement : ce sont les vraies
 * cartes du hero qui bougent. Consequence voulue, sans JavaScript la
 * page est simplement deja assemblee, rien ne manque.
 *
 * Contrat, dans cet ordre de priorite :
 *   1. Ne jamais bloquer. Un filet libere la page quoi qu'il arrive.
 *   2. Ne rien exiger. On peut passer, accelerer, ou ne rien faire.
 *   3. Une seule fois par session.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { startScroll, stopScroll } from '../lib/scroll.js';
import { splitLines } from '../lib/reveal.js';

const KEY = 'kspynel:boot-seen';
const GUARD = 4800;

export default defineSection('boot', '[data-deck]', () => {
  const html = document.documentElement;
  const title = document.querySelector('.hero__title');
  const lead = document.querySelector('[data-hero-lead]');
  const actions = document.querySelector('[data-hero-actions]');
  const navItems = [...document.querySelectorAll('.nav__inner > *')];
  const headFoot = [...document.querySelectorAll('.hero__head > *, .hero__foot > *')];
  const skip = document.querySelector('[data-boot-skip]');
  const d = window.__deck;

  let done = false;
  let tl = null;
  let guard = 0;

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(guard);
    tl?.progress(1);
    html.dataset.boot = 'done';
    [...navItems, ...headFoot].forEach((el) => el && (el.style.opacity = ''));
    startScroll();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    document.dispatchEvent(new CustomEvent('boot:done'));
  };

  if (html.dataset.boot !== 'running' || !d) { finish(); return; }

  stopScroll();
  guard = setTimeout(finish, GUARD);

  // Le titre se revele ligne par ligne : on mesure les vraies lignes.
  const lines = title ? splitLines(title).querySelectorAll('.line > span') : [];

  (async () => {
    const { gsap } = await import('gsap');
    if (done) return;

    const slots = d.slots;
    const layout = d.layout();

    // Etat de depart : les cartes viennent de loin, hors cadre, en
    // tournant. Les angles sont fixes, jamais tires au hasard, pour
    // que la scene soit identique a chaque visite.
    const R = Math.max(innerWidth, innerHeight) * 1.15;
    slots.forEach((slot, i) => {
      const a = (-158 + (i * 296) / (slots.length - 1)) * (Math.PI / 180);
      gsap.set(slot, {
        x: Math.cos(a) * R,
        y: Math.abs(Math.sin(a)) * R * 0.75 + 120,   // toujours par le bas
        rotate: -52 + i * 15,
        scale: 0.82,
        opacity: 1,
      });
    });

    gsap.set([title, lead, actions].filter(Boolean), { opacity: 0, y: 26, filter: 'blur(6px)' });
    gsap.set(navItems, { opacity: 0, y: -14 });
    gsap.set(lines, { yPercent: 108 });

    tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });

    // 1. La barre arrive en premier : le visiteur sait tout de suite
    //    ou il est.
    tl.to(navItems, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05 }, 0);

    // 2. Les cartes se rangent en eventail, depuis le centre vers les
    //    bords, chacune vers la position calculee par le hero.
    tl.to(slots, {
      x: (i) => layout[i].dx,
      y: (i) => layout[i].dy,
      rotate: (i) => layout[i].rot,
      scale: (i) => layout[i].sc,
      duration: 1.25,
      stagger: { each: 0.06, from: 'center' },
    }, 0.12);

    // 3. Le titre se pose ligne par ligne pendant que l'eventail finit
    //    de se ranger. Les deux gestes se recouvrent : la page respire
    //    au lieu d'enchainer deux animations separees.
    tl.set(title, { opacity: 1, y: 0, filter: 'none' }, 0.62)
      .to(lines, { yPercent: 0, duration: 1.05, stagger: 0.09 }, 0.62)
      .to(lead, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8 }, 0.95)
      .to(actions, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8 }, 1.08);

    // Les transformations posees par GSAP remplacent celles du CSS.
    // On rend la main au CSS a la fin pour que le redimensionnement
    // et le survol repartent de la mise en place du hero.
    tl.add(() => {
      gsap.set(slots, { clearProps: 'transform' });
      d.apply();
    });
  })();

  /* ── Sortir ou accelerer, sans que rien ne soit exige ───────────── */
  /** Accelerer, c'est juste faire tourner la meme scene plus vite. */
  const speed = () => { if (tl && !done) tl.timeScale(4); };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); finish(); return; }
    if (e.key === 'Tab') return;
    speed();
  };
  const onPointer = (e) => { if (!e.target.closest('[data-boot-skip]')) speed(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', onPointer);
  skip?.addEventListener('click', (e) => { e.preventDefault(); finish(); });

  return () => {
    clearTimeout(guard);
    tl?.kill();
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onPointer);
  };
});
