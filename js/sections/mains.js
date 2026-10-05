/**
 * 04 — Les deux mains.
 *
 * Un ecran coupe par une ligne que le defilement deplace : a gauche le
 * dessin, a droite le code, du meme morceau du site. La ligne part de
 * la droite (on voit le dessin) et traverse jusqu'a la gauche (on voit
 * le code), puis s'arrete au milieu. Le script n'ecrit qu'une variable,
 * la position de la coupe ; la feuille de styles en fait la decoupe et
 * la ligne. Les listes s'effacent quand leur main est couverte.
 *
 * Le defilement reste natif, suivi avec un leger retard. Sans script
 * ou en mouvement reduit : le dessin, puis le code, l'un sous l'autre.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const RETARD = 0.09;   // s, constante de temps du suivi
const COURSE = 1.8;    // hauteurs d'ecran de defilement

export default defineSection('mains', '[data-mains]', (root) => {
  const vue = root.querySelector('[data-mains-vue]');
  let actif = false, raf = 0, avant = 0, ys = 0, haut = 0, plage = 1, W = 0, taille = 1, portrait = false;

  function mesure() {
    W = vue.clientWidth || innerWidth;
    // En portrait la coupe est horizontale : elle se mesure sur la hauteur
    // de la scene (le cadre sous le bandeau), pas sur la largeur.
    portrait = W < innerHeight * 0.9;
    taille = portrait ? (root.querySelector('.mains__scene')?.clientHeight || innerHeight) : W;
    haut = root.getBoundingClientRect().top + scrollY;
    plage = Math.max(1, root.offsetHeight - innerHeight);
    root.style.setProperty('--mains-course', `${(innerHeight * COURSE).toFixed(0)}px`);
  }

  function dessine(y) {
    const d = clamp(y / plage, 0, 1);
    // La coupe : a droite d'abord (le dessin presque entier), elle
    // traverse vers la gauche, puis revient se poser au milieu.
    const aller = smooth(0.05, 0.6, d), retour = smooth(0.7, 1, d);
    const coupe = 0.86 - 0.7 * aller + 0.34 * retour;
    root.style.setProperty('--coupe', `${(coupe * taille).toFixed(1)}px`);
  }

  function boucle(now) {
    raf = 0;
    const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 0.016;
    avant = now;
    const cible = scrollY - haut;
    ys += (cible - ys) * ease(dt, RETARD);
    if (Math.abs(cible - ys) < 0.25) ys = cible;
    dessine(ys);
    if (ys !== cible && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };
  let minuteur = 0;
  const auRedim = () => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (actif) { mesure(); dessine(ys); } }, 120); };

  function demarre() {
    if (actif || env.reduced || !vue) return;
    actif = true;
    root.dataset.scene = '';
    mesure();
    ys = scrollY - haut;
    dessine(ys);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0; avant = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    delete root.dataset.scene;
    for (const v of ['--mains-course', '--coupe']) root.style.removeProperty(v);
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
