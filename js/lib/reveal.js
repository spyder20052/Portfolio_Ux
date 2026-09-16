/**
 * reveal — les entrees au defilement.
 *
 * Un seul observateur pour toute la page. Pose is-in quand l'element
 * entre dans le cadre. En mouvement reduit, tout est pose d'emblee.
 */
import { env } from './env.js';

let observer = null;

export function initReveal() {
  const targets = document.querySelectorAll('[data-reveal]');

  // Echelonnement : chaque enfant recoit son rang.
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });

  if (env.reduced) {
    targets.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        // Une entree ne se rejoue pas : on libere l'observateur.
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
  );

  targets.forEach((el) => observer.observe(el));
  return () => observer?.disconnect();
}

/** Enregistrer des elements ajoutes apres coup (grille de projets, etc.). */
export function observeReveal(elements) {
  if (env.reduced || !observer) {
    elements.forEach((el) => el.classList.add('is-in'));
    return;
  }
  elements.forEach((el) => observer.observe(el));
}

/**
 * Enveloppe chaque ligne visuelle d'un titre pour la faire monter.
 * Mesure les positions reelles : marche avec n'importe quelle police.
 */
export function splitLines(el) {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  const words = text.split(' ');
  el.textContent = '';

  const probes = words.map((w, i) => {
    const s = document.createElement('span');
    s.textContent = i === words.length - 1 ? w : `${w} `;
    s.style.whiteSpace = 'pre';
    el.appendChild(s);
    return s;
  });

  const lines = [];
  let top = null;
  probes.forEach((s) => {
    const y = Math.round(s.getBoundingClientRect().top);
    if (top === null || y !== top) { lines.push([]); top = y; }
    lines[lines.length - 1].push(s.textContent);
  });

  el.textContent = '';
  lines.forEach((words_, i) => {
    const line = document.createElement('span');
    line.className = 'line';
    const inner = document.createElement('span');
    inner.textContent = words_.join('');
    inner.style.setProperty('--line-delay', `${i * 90}ms`);
    line.appendChild(inner);
    el.appendChild(line);
  });
  return el;
}
