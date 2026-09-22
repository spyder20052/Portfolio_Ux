/**
 * 03 — Le souffle.
 *
 * Le bloc qui suit le pic doit relacher, pas surencherir. Son seul
 * travail : faire lire une idee a la fois. La ligne la plus proche du
 * centre de l'ecran est nette, les autres reculent dans le flou — un
 * point de nettete, comme au cinema.
 *
 * Rien n'est capture : c'est la place des lignes a l'ecran qui decide.
 * On peut remonter, redescendre, s'arreter n'importe ou.
 *
 * La matiere, libre depuis l'evasion, marque la ligne au foyer et
 * s'etire en chemin — le meme corps, la meme physique que la sortie.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

export default defineSection('souffle', '[data-souffle]', (liste) => {
  const section = liste.closest('.souffle');
  const gestes = [...section.querySelectorAll('[data-souffle-geste]')];
  const forme = section.querySelector('[data-souffle-forme]');
  // `offsetParent` n'existe pas sur un element SVG : on tient la
  // reference nous-memes.
  const repere = section.querySelector('.shell') || section;
  const goo = section.querySelector('[data-souffle-goo]');
  const noyaux = goo ? [...goo.querySelectorAll('circle')] : [];
  const RAYONS = noyaux.map((n) => +n.getAttribute('r'));
  if (!gestes.length) return;

  function poseTout() {
    gestes.forEach((g) => g.style.setProperty('--net', '1'));
    forme?.removeAttribute('data-la');
  }
  if (env.reduced) { poseTout(); return; }

  let y = 0, cible = 0, vitesse = 0;   // la matiere, sa cible, sa vitesse
  let raf = 0, last = 0, running = false, visible = false;
  let posee = false;

  function rend(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;

    const milieu = window.innerHeight * 0.5;
    let meilleur = null, meilleurEcart = Infinity;

    // La chute de nettete se mesure sur l'ecart reel entre deux lignes,
    // pas sur la hauteur de l'ecran : sur un petit ecran, une bande
    // fixe laissait deux lignes se partager le foyer.
    const titres = gestes.map((g) => g.querySelector('h2') || g);
    const r0 = titres[0].getBoundingClientRect();
    const r1 = (titres[1] || titres[0]).getBoundingClientRect();
    const pas = Math.max(120, Math.abs((r1.top + r1.height / 2) - (r0.top + r0.height / 2)));
    const dedans = pas * 0.16, dehors = pas * 0.60;

    for (const g of gestes) {
      // C'est le titre qui compte, pas le bloc : le bloc inclut son
      // detail, donc son centre tombe plus bas que la ligne qu'on lit,
      // et le foyer se decale d'une ligne quand deux sont a egalite.
      const r = (g.querySelector('h2') || g).getBoundingClientRect();
      const centre = r.top + r.height / 2;
      const ecart = Math.abs(centre - milieu);
      // La nettete tombe avec la distance au centre. Un tiers d'ecran
      // suffit pour sortir du foyer : au-dela, deux lignes se
      // disputeraient le regard.
      const net = 1 - smooth(dedans, dehors, ecart);
      g.style.setProperty('--net', net.toFixed(3));
      if (ecart < meilleurEcart) { meilleurEcart = ecart; meilleur = { g, r, centre }; }
    }

    // Elle va se poser sur la ligne au foyer, jamais entre deux.
    if (meilleur) {
      const sr = repere.getBoundingClientRect();
      cible = meilleur.centre - sr.top;
      const avant = y;
      y += (cible - y) * ease(dt, 0.14);
      vitesse = dt > 0 ? (y - avant) / dt : 0;

      if (!posee && meilleurEcart < window.innerHeight * 0.45) {
        posee = true;
        y = cible;
        forme.setAttribute('data-la', '');
      }
      if (posee) {
        // Le dessin est centre dans sa boite : on retire la moitie de
        // sa hauteur pour que la matiere, et non le coin du calque,
        // tombe sur la ligne.
        const demi = forme.getBoundingClientRect().height / 2;
        forme.style.transform = `translate3d(0, ${(y - demi).toFixed(1)}px, 0)`;
        // Elle s'etire dans le sens ou elle va, comme a l'evasion :
        // une masse qui se deplace vite n'est pas ronde.
        const etire = clamp(Math.abs(vitesse) / 900, 0, 1);
        const t = now / 1000;
        noyaux.forEach((n, i) => {
          const a = t * (0.7 + i * 0.2) + i * 2.3;
          n.setAttribute('cx', (30 + Math.cos(a) * 5 * (1 - etire * 0.55)).toFixed(1));
          n.setAttribute('cy', (60 + Math.sin(a * 1.3) * 6 * (1 + etire * 2.6)).toFixed(1));
          n.setAttribute('r', (RAYONS[i] * (1 - etire * 0.22)).toFixed(1));
        });
      }
    }

    raf = requestAnimationFrame(rend);
  }

  function reveille() {
    if (running || !visible || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(rend);
  }
  function dors() { cancelAnimationFrame(raf); raf = 0; running = false; }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) reveille(); else dors();
  }, { rootMargin: '20% 0px' });
  io.observe(section);

  const onScroll = () => reveille();
  const onCache = () => { if (document.hidden) dors(); else reveille(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onCache);
  const stopEnv = onEnvChange(() => { if (env.reduced) { dors(); poseTout(); } });

  return () => {
    dors(); io.disconnect(); stopEnv?.();
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onCache);
  };
});
