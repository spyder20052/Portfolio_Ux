/**
 * main — point d'entree unique.
 *
 * Ordre volontaire : les sections d'abord, le moteur de defilement
 * ensuite. Lenis arrive par un import a part ; rien de ce qui se voit
 * ne doit l'attendre. Une section qui echoue ne doit jamais empecher
 * les autres de se monter.
 */

import { mountAll } from './lib/section.js';
import { initReveal } from './lib/reveal.js';
import { initScroll, initNavState } from './lib/scroll.js';

import theme from './sections/theme.js';
import intro from './sections/intro.js';
import hero  from './sections/hero.js';
import nav   from './sections/nav.js';

/** Les sections, dans l'ordre d'apparition a l'ecran. */
// nav avant hero : le hero lit l'etat du bouton de la barre pour tracer ses courbes.
// intro en premier : le hero attend qu'elle ait fini pour poser sa phrase.
const SECTIONS = [theme, intro, nav, hero];

async function start() {
  document.documentElement.classList.add('js');

  initNavState();
  mountAll(SECTIONS);
  initReveal();

  await initScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
