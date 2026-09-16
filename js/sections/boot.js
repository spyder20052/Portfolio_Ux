/**
 * 00 — Cinematique de lancement.
 *
 * Contrat : courte, sautable, et jamais bloquante. Si quoi que ce
 * soit echoue, la page s'affiche quand meme. Ne se rejoue pas dans
 * la meme session.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { startScroll, stopScroll } from '../lib/scroll.js';

const KEY = 'kspynel:boot-seen';
const MAX = 2600; // garde-fou absolu, en millisecondes

export default defineSection('boot', '[data-boot-screen]', (root) => {
  const html = document.documentElement;
  const bar = root.querySelector('.boot__bar i');
  const skip = root.querySelector('[data-boot-skip]');

  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch {}

  const finish = () => {
    if (root.hidden) return;
    root.hidden = true;
    html.dataset.boot = 'done';
    startScroll();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    document.dispatchEvent(new CustomEvent('boot:done'));
  };

  // Deja vue, ou mouvement reduit : on n'impose rien.
  if (seen || env.reduced) { finish(); return; }

  html.dataset.boot = 'running';
  stopScroll();

  const t0 = performance.now();
  let frame = 0;
  const tick = (now) => {
    const p = Math.min((now - t0) / MAX, 1);
    bar?.style.setProperty('--progress', p.toFixed(3));
    if (p < 1) frame = requestAnimationFrame(tick); else finish();
  };
  frame = requestAnimationFrame(tick);

  const onSkip = () => { cancelAnimationFrame(frame); finish(); };
  skip?.addEventListener('click', onSkip);
  const onKey = (e) => { if (e.key === 'Escape') onSkip(); };
  document.addEventListener('keydown', onKey);

  // Filet de securite : si la page met trop longtemps, on libere.
  const guard = setTimeout(onSkip, MAX + 1200);

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(guard);
    skip?.removeEventListener('click', onSkip);
    document.removeEventListener('keydown', onKey);
  };
});
