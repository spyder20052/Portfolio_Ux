/**
 * counter — un nombre qui monte quand il arrive a l'ecran.
 * Il represente une valeur reelle : le chiffre final est dans le HTML,
 * le JS ne fait que l'amener. Sans JS, la valeur est deja lue.
 */
import { env } from './env.js';

export function initCounters(scope = document) {
  const nodes = scope.querySelectorAll('[data-count]');
  if (!nodes.length) return () => {};

  if (env.reduced) {
    nodes.forEach((n) => { n.textContent = n.dataset.count; });
    return () => {};
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      run(e.target);
      io.unobserve(e.target);
    }
  }, { threshold: 0.4 });

  nodes.forEach((n) => { n.textContent = '0'; io.observe(n); });
  return () => io.disconnect();
}

function run(el) {
  const to = parseFloat(el.dataset.count) || 0;
  const suffix = el.dataset.suffix || '';
  const dur = 1400;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * eased) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
