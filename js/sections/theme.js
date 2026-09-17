/**
 * Bascule de theme, partagee par tout le site.
 *
 * Trois etats possibles cote systeme : clair, sombre, ou la preference
 * du navigateur. Tant que le visiteur n'a rien choisi, on suit sa
 * preference systeme et on continue de la suivre si elle change.
 * Des qu'il choisit, son choix gagne et il est retenu.
 */
import { defineSection } from '../lib/section.js';

const KEY = 'kspynel:theme';

export default defineSection('theme', '[data-theme-toggle]', (btn) => {
  const html = document.documentElement;
  const sys = matchMedia('(prefers-color-scheme: dark)');

  const current = () => html.dataset.theme || (sys.matches ? 'dark' : 'light');

  const label = () => {
    const goingDark = current() === 'light';
    btn.setAttribute('aria-label', goingDark ? 'Passer en thème sombre' : 'Passer en thème clair');
    btn.setAttribute('aria-pressed', String(current() === 'dark'));
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', current() === 'dark' ? '#0E0E0F' : '#F2F2EF');
  };

  const onClick = () => {
    html.dataset.theme = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, html.dataset.theme); } catch {}
    label();
  };

  // Tant qu'aucun choix n'est enregistre, on suit le systeme.
  const onSys = () => { if (!html.dataset.theme) label(); };

  btn.addEventListener('click', onClick);
  sys.addEventListener('change', onSys);
  label();

  return () => {
    btn.removeEventListener('click', onClick);
    sys.removeEventListener('change', onSys);
  };
});
