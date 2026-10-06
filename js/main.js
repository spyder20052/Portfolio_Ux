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
import decor from './sections/decor.js';
import hero  from './sections/hero.js';
import nav   from './sections/nav.js';
import ruban from './sections/ruban.js';
import fiches from './sections/fiches.js';
import ronde from './sections/ronde.js';
import preuve from './sections/preuve.js';
import toi from './sections/toi.js';
import ecrire from './sections/ecrire.js';

/** Les sections, dans l'ordre d'apparition a l'ecran. */
// nav avant hero : le hero lit l'etat du bouton de la barre pour tracer ses courbes.
// intro en premier : le hero attend qu'elle ait fini pour poser sa phrase.
const SECTIONS = [theme, intro, nav, decor, hero, ruban, fiches, ronde, preuve, toi, ecrire];

/**
 * Le chargement s'efface quand les polices sont pretes — c'est d'elles
 * que depend la mise en page — et jamais au-dela de deux secondes et
 * demie : une page qui attend est pire qu'une page en police de secours.
 * Il reste tout de meme 700 ms a l'ecran, comptees depuis l'ouverture
 * de la page : un ecran qui clignote est plus desagreable qu'un ecran
 * qui pose.
 *
 * L'etat vit sur `data-charge`, surtout pas sur `data-loader` : ce
 * dernier appartient au bloc, et si la racine le portait aussi,
 * `querySelector` la trouverait en premier — et l'effacerait.
 */
function fermeLeChargement() {
  const html = document.documentElement;
  if (!html || html.dataset.charge === 'parti') return;

  const reste = 700 - performance.now();   // performance.now() part de la navigation
  if (reste > 0) { setTimeout(fermeLeChargement, reste); return; }

  html.dataset.charge = 'parti';
  const bloc = document.querySelector('.loader[data-loader]');
  setTimeout(() => bloc?.remove(), 600);
}

async function start() {
  document.documentElement.classList.add('js');

  initNavState();
  mountAll(SECTIONS);
  initReveal();

  const polices = document.fonts ? document.fonts.ready : Promise.resolve();
  polices.then(fermeLeChargement, fermeLeChargement);
  setTimeout(fermeLeChargement, 2500);

  await initScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
