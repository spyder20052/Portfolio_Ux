/** 03 — Bandeau de preuve. */
import { defineSection } from '../lib/section.js';
import { initMarquee } from '../lib/marquee.js';

export default defineSection('proof', '[data-proof]', (root) => {
  const stop = initMarquee(root.querySelector('.marquee'), { speed: 52 });
  return stop;
});
