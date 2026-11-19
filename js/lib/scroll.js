/**
 * scroll — le moteur de defilement et ce qui en depend.
 *
 * Lenis est charge seulement si le mouvement n'est pas reduit. Le
 * defilement reste natif et reactif : pas d'inertie lourde, pas de
 * detournement de la molette.
 */
import { env } from './env.js';

let lenis = null;

export async function initScroll() {
  if (env.reduced) return null;

  const { default: Lenis } = await import('lenis');
  lenis = new Lenis({
    duration: 0.9,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false, // le tactile garde son defilement natif
  });

  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);

  // Les ancres passent par le moteur pour rester coherentes.
  document.addEventListener('click', (e) => {
    // Une section qui a deja repondu au clic (le bloc « Ce que je fais »
    // demande un travail au ruban) garde la main : on ne va pas a l'ancre.
    if (e.defaultPrevented) return;
    const link = e.target.closest?.('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    // Une section a sa propre marge haute (et le ruban doit arriver
    // colle) : on y va pile. Ailleurs, on degage la barre.
    const offset = target.matches('main > section') ? 0
      : -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0) * 16;
    lenis.scrollTo(target, { offset });
  });

  return lenis;
}

/** Aller a une position de la page, par le moteur s'il est la. */
export function scrollTo(y, duration = 1.1, onComplete) {
  if (lenis) lenis.scrollTo(y, { duration, onComplete });
  else { window.scrollTo({ top: y, behavior: 'smooth' }); if (onComplete) setTimeout(onComplete, duration * 1000); }
}

export function stopScroll() { lenis?.stop(); }
export function startScroll() { lenis?.start(); }

/** Position courante, que Lenis soit actif ou non. */
export function scrollY() { return lenis ? lenis.scroll : window.scrollY; }

/**
 * Barre de navigation : se retire vers le bas, revient vers le haut,
 * devient opaque des qu'on a quitte le hero.
 */
export function initNavState() {
  const root = document.documentElement;
  let last = scrollY();
  let ticking = false;

  const update = () => {
    const y = scrollY();
    const goingDown = y > last && y > 240;
    root.dataset.nav = goingDown ? 'hidden' : (y > 80 ? 'solid' : 'top');
    last = y;
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  update();
  return () => window.removeEventListener('scroll', onScroll);
}
