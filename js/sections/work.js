/**
 * 05 — Projets.
 *
 * Construit la grille depuis data/projects.js. Le filtre est reel :
 * il masque, il ne reordonne pas, et l'etat est annonce.
 * Le format de chaque image decide de son cadrage : aucune coupe
 * destructive, regle heritee de la direction validee.
 */
import { defineSection } from '../lib/section.js';
import { observeReveal } from '../lib/reveal.js';
import { projects } from '../../data/projects.js';

export default defineSection('work', '[data-work]', (root) => {
  const grid = root.querySelector('[data-work-grid]');
  const filters = root.querySelector('[data-work-filters]');
  const live = root.querySelector('[data-work-live]');
  if (!grid) return;

  const cards = projects.map((p, i) => {
    const a = document.createElement('a');
    a.className = 'work-card';
    a.href = `#projet-${p.id}`;
    a.dataset.reveal = '';
    a.dataset.face = p.face || 'design';
    a.style.setProperty('--reveal-delay', `${(i % 3) * 80}ms`);
    a.innerHTML = `
      <span class="media work-card__media">
        <img src="${p.heroImage}" alt="" loading="lazy" decoding="async" data-fit="cover">
      </span>
      <span class="work-card__meta">
        <span class="work-card__title">${p.title}</span>
        <span class="work-card__year">${p.year}</span>
      </span>
      <span class="work-card__cat">${p.category}</span>`;
    return a;
  });
  grid.append(...cards);
  observeReveal(cards);

  const apply = (face) => {
    let shown = 0;
    cards.forEach((c) => {
      const on = face === 'tout' || c.dataset.face === face;
      c.hidden = !on;
      if (on) shown++;
    });
    if (live) live.textContent = `${shown} projet${shown > 1 ? 's' : ''} affiché${shown > 1 ? 's' : ''}`;
  };

  const onClick = (e) => {
    const btn = e.target.closest('[data-face-filter]');
    if (!btn) return;
    filters.querySelectorAll('[data-face-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b === btn)));
    apply(btn.dataset.faceFilter);
  };
  filters?.addEventListener('click', onClick);
  apply('tout');

  return () => filters?.removeEventListener('click', onClick);
});
