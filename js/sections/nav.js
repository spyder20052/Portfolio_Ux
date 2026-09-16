/**
 * 01 — Navigation.
 * Etat de la barre gere dans lib/scroll. Ici : le menu mobile et le
 * lien actif selon la section a l'ecran.
 */
import { defineSection } from '../lib/section.js';

export default defineSection('nav', '[data-nav-root]', (root) => {
  const toggle = root.querySelector('[data-nav-toggle]');
  const panel = root.querySelector('[data-nav-panel]');
  const links = [...root.querySelectorAll('a[href^="#"]')];

  const setOpen = (open) => {
    toggle?.setAttribute('aria-expanded', String(open));
    panel?.toggleAttribute('data-open', open);
    document.documentElement.toggleAttribute('data-menu-open', open);
  };
  const onToggle = () => setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };

  toggle?.addEventListener('click', onToggle);
  document.addEventListener('keydown', onKey);
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));

  // Lien actif : la section qui occupe le milieu de l'ecran.
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => {
        const on = a.getAttribute('href') === `#${e.target.id}`;
        a.toggleAttribute('data-current', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach((s) => io.observe(s));

  return () => {
    toggle?.removeEventListener('click', onToggle);
    document.removeEventListener('keydown', onKey);
    io.disconnect();
  };
});
