/**
 * main — point d'entree unique.
 *
 * Ordre volontaire : l'environnement, puis le moteur de defilement,
 * puis les entrees, puis les sections. Une section qui echoue ne
 * doit jamais empecher les autres de se monter.
 */

import { mountAll } from './lib/section.js';
import { initReveal } from './lib/reveal.js';
import { initScroll, initNavState } from './lib/scroll.js';

import theme from './sections/theme.js';
import boot  from './sections/boot.js';
import hero  from './sections/hero.js';
import nav   from './sections/nav.js';

/** Les sections, dans l'ordre d'apparition a l'ecran. */
// hero avant boot : la cinematique lit la mise en place de l'eventail.
const SECTIONS = [theme, nav, hero, boot];

async function start() {
  document.documentElement.classList.add('js');

  initNavState();
  await initScroll();

  mountAll(SECTIONS);
  initReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
