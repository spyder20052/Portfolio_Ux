/**
 * 00 — Cinematique de lancement.
 *
 * Une ligne de commande s'ecrit, puis les douze blocs de code du mur
 * se compilent en visuels, un par un. C'est exactement ce que fait
 * Spynel, montre dans le bon ordre.
 *
 * Il n'y a ni voile ni ecran de chargement : ce sont les vraies tuiles
 * du hero qui se retournent. Sans JavaScript, le mur est deja compile
 * et la page est complete.
 *
 * Contrat : ne jamais bloquer, ne rien exiger, une fois par session.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { startScroll, stopScroll } from '../lib/scroll.js';
import { splitLines } from '../lib/reveal.js';

const KEY = 'kspynel:boot-seen';
const GUARD = 4600;
const CMD = 'kspynel ~ % build --portfolio';

export default defineSection('boot', '[data-wall]', (wall) => {
  const html = document.documentElement;
  const title = document.querySelector('.hero__title');
  const cmdLine = document.querySelector('[data-hero-cmd]');
  const cmdText = document.querySelector('[data-cmd-text]');
  const lead = document.querySelector('[data-hero-lead]');
  const actions = document.querySelector('[data-hero-actions]');
  const navItems = [...document.querySelectorAll('.nav__inner > *')];
  const skip = document.querySelector('[data-boot-skip]');
  const cells = [...wall.querySelectorAll('[data-cell]')];

  let done = false;
  let tl = null;
  let guard = 0;

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(guard);
    tl?.progress(1);
    html.dataset.boot = 'done';
    [...navItems, cmdLine, title, lead, actions].forEach((el) => el && (el.style.opacity = ''));
    cells.forEach((c) => { c.style.opacity = ''; });
    startScroll();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    document.dispatchEvent(new CustomEvent('boot:done'));
  };

  if (html.dataset.boot !== 'running') { finish(); return; }

  stopScroll();
  guard = setTimeout(finish, GUARD);

  const lines = title ? splitLines(title).querySelectorAll('.line > span') : [];

  (async () => {
    const { gsap } = await import('gsap');
    if (done) return;

    const arts = cells.map((c) => c.querySelector('.tile__art'));
    const codes = cells.map((c) => c.querySelector('.tile__code'));
    const tiles = cells.map((c) => c.querySelector('.tile'));

    // Etat de depart : tout est en code, rien n'est encore compile.
    gsap.set(arts, { opacity: 0, filter: 'blur(10px)' });
    gsap.set(codes, { opacity: 1 });
    gsap.set(cells, { opacity: 0, y: 26 });
    gsap.set(tiles, { scale: 0.96 });
    gsap.set([title, lead, actions].filter(Boolean), { opacity: 0, y: 20 });
    gsap.set(navItems, { opacity: 0, y: -12 });
    gsap.set(lines, { yPercent: 106 });
    if (cmdLine) cmdLine.style.opacity = '1';

    tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });

    // 1. La barre d'abord : le visiteur sait ou il est.
    tl.to(navItems, { opacity: 1, y: 0, duration: 0.6, stagger: 0.04 }, 0);

    // 2. La commande s'ecrit, caractere par caractere.
    tl.to({ i: 0 }, {
      i: CMD.length, duration: 0.62, ease: 'none',
      onUpdate() { if (cmdText) cmdText.textContent = CMD.slice(0, Math.round(this.targets()[0].i)); },
    }, 0.1);

    // 3. Les blocs de code arrivent, encore non compiles.
    tl.to(cells, { opacity: 1, y: 0, duration: 0.7, stagger: { each: 0.028, from: 'start' } }, 0.5);

    // 4. La compilation : chaque bloc devient son visuel. C'est le
    //    coeur de la scene, et c'est le geste que le survol rejoue
    //    plus tard dans l'autre sens.
    tl.to(codes, { opacity: 0, duration: 0.34, stagger: { each: 0.045, from: 'start' } }, 0.92)
      .to(arts, { opacity: 1, filter: 'blur(0px)', duration: 0.5, stagger: { each: 0.045, from: 'start' } }, 0.94)
      .to(tiles, { scale: 1, duration: 0.6, stagger: { each: 0.045, from: 'start' } }, 0.94);

    // 5. Le titre se pose par-dessus pendant que le mur finit.
    tl.set(title, { opacity: 1, y: 0 }, 1.02)
      .to(lines, { yPercent: 0, duration: 1, stagger: 0.08 }, 1.02)
      .to(lead, { opacity: 1, y: 0, duration: 0.7 }, 1.32)
      .to(actions, { opacity: 1, y: 0, duration: 0.7 }, 1.44);

    // On rend la main au CSS : le survol repart d'un etat propre.
    tl.add(() => {
      gsap.set([...arts, ...codes, ...tiles, ...cells], { clearProps: 'all' });
    });
  })();

  /** Accelerer, c'est la meme scene plus vite. */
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
