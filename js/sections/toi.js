/**
 * 06 — Toi.
 *
 * La capsule du titre revient, couchee et petite — c'est la cage du
 * hero — et se dresse en s'ouvrant a mesure que la section entre : la
 * cage devient une fenetre sur un visage. Le script ne fait que poser
 * `--ouvre` ; sans lui, le portrait est simplement la, ouvert.
 *
 * Toucher le portrait montre le premier, en pixels. Au survol, la
 * feuille de styles s'en charge seule.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { clamp, smooth } from '../lib/courbe.js';

export default defineSection('toi', '[data-toi]', (section) => {
  const cadre = section.querySelector('[data-toi-cadre]');
  const jour = section.querySelector('.toi__legende-jour');
  if (!cadre) return;

  // L'invitation dit le geste qu'on peut vraiment faire.
  if (jour && matchMedia('(hover: hover)').matches) jour.textContent = 'Survolez le portrait.';

  const onClic = () => cadre.setAttribute('aria-pressed', String(cadre.getAttribute('aria-pressed') !== 'true'));
  cadre.addEventListener('click', onClic);

  if (env.reduced) return () => cadre.removeEventListener('click', onClic);

  let demande = 0;
  function rend() {
    demande = 0;
    const r = section.getBoundingClientRect();
    // Elle s'ouvre pendant que la section monte dans l'ecran, et finit
    // ouverte avant que le texte ne soit a hauteur d'oeil.
    const p = clamp((window.innerHeight - r.top) / (window.innerHeight * 0.95), 0, 1);
    cadre.style.setProperty('--ouvre', smooth(0.15, 0.85, p).toFixed(3));
  }
  const onScroll = () => { if (!demande) demande = requestAnimationFrame(rend); };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    else window.removeEventListener('scroll', onScroll);
  });
  io.observe(section);
  rend();

  return () => {
    cancelAnimationFrame(demande); io.disconnect();
    window.removeEventListener('scroll', onScroll);
    cadre.removeEventListener('click', onClic);
  };
});
