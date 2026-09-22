/**
 * 07 — Ecrire.
 *
 * La fin. La matiere vit dans la capsule du bouton, et se penche vers
 * la main qui approche — le meme caractere que dans le titre du hero.
 * Sous la main, elle s'etale jusqu'aux bords : le bouton se remplit.
 *
 * Et l'heure de Cotonou, en vrai : on ecrit a quelqu'un, quelque part.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const HEURE = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Porto-Novo', hour: '2-digit', minute: '2-digit' });

export default defineSection('ecrire', '[data-ecrire]', (section) => {
  const capsule = section.querySelector('[data-ecrire-capsule]');
  const noyaux = [...section.querySelectorAll('[data-ecrire-goo] circle')];
  const heure = section.querySelector('[data-ecrire-heure]');
  const BASE = noyaux.map((n) => ({ x: +n.getAttribute('cx'), y: +n.getAttribute('cy'), r: +n.getAttribute('r') }));

  // L'heure de Cotonou, a la minute.
  const dit = () => {
    if (heure) heure.textContent = `Il est ${HEURE.format(new Date()).replace(':', ' h ')} à Cotonou.`;
  };
  dit();
  const minute = setInterval(dit, 30000);

  if (env.reduced || !capsule || !noyaux.length) return () => clearInterval(minute);

  let mainX = 0.5, mainY = 0.5, proche = 0, rempli = 0, dessus = false;
  let raf = 0, last = 0, running = false, visible = false;

  function rend(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    rempli += ((dessus ? 1 : 0) - rempli) * ease(dt, 0.18);
    const t = now / 1000;
    noyaux.forEach((n, i) => {
      const b = BASE[i];
      // Elle respire, se penche vers la main, et s'etale quand on la touche.
      const a = t * (0.7 + i * 0.23) + i * 2.1;
      const vers = proche * 26;
      const x = b.x + Math.cos(a) * 9 + (mainX * 220 - b.x) * 0.22 * proche + (b.x - 110) * rempli * 0.55;
      const y = b.y + Math.sin(a * 1.3) * 7 + (mainY * 100 - b.y) * 0.18 * proche;
      n.setAttribute('cx', x.toFixed(1));
      n.setAttribute('cy', y.toFixed(1));
      n.setAttribute('r', (b.r * (1 + rempli * 1.25) + vers * 0.15).toFixed(1));
    });
    raf = requestAnimationFrame(rend);
  }
  function reveille() {
    if (running || !visible || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(rend);
  }
  function dors() { cancelAnimationFrame(raf); raf = 0; running = false; }

  const onMove = (e) => {
    const r = capsule.getBoundingClientRect();
    mainX = clamp((e.clientX - r.left) / r.width, -0.5, 1.5);
    mainY = clamp((e.clientY - r.top) / r.height, -0.5, 1.5);
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    proche = 1 - smooth(r.width * 0.3, r.width * 1.4, d);
  };
  const onEntre = () => { dessus = true; };
  const onSort = () => { dessus = false; };
  const onCache = () => { if (document.hidden) dors(); else reveille(); };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) reveille(); else dors();
  });
  io.observe(section);
  window.addEventListener('pointermove', onMove, { passive: true });
  capsule.addEventListener('pointerenter', onEntre);
  capsule.addEventListener('pointerleave', onSort);
  capsule.addEventListener('focus', onEntre);
  capsule.addEventListener('blur', onSort);
  document.addEventListener('visibilitychange', onCache);

  return () => {
    dors(); io.disconnect(); clearInterval(minute);
    window.removeEventListener('pointermove', onMove);
    capsule.removeEventListener('pointerenter', onEntre);
    capsule.removeEventListener('pointerleave', onSort);
    capsule.removeEventListener('focus', onEntre);
    capsule.removeEventListener('blur', onSort);
    document.removeEventListener('visibilitychange', onCache);
  };
});
