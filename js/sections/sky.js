/**
 * 02 — Le ciel.
 *
 * Le fond de la scene. De jour, des nuages passent et des oiseaux
 * traversent de temps en temps ; de nuit, un champ d'etoiles et des
 * etoiles filantes. Le mode suit le theme, sans que ce module ait a
 * l'ecouter : c'est le CSS qui declare `--sky-mode`.
 *
 * Ce qui repond au visiteur :
 *   la main qui approche    les oiseaux s'ecartent, d'autant plus vite
 *                           qu'elle est proche
 *   un clic dans le vide    de jour la volee se disperse, de nuit une
 *                           etoile filante part de la ou l'on a clique
 *
 * Tout le reste est porte par des animations CSS, donc le script ne
 * tourne que pendant un vol. Le bouton pause du hero arrete l'ensemble.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';

const SVG = 'http://www.w3.org/2000/svg';
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Les nuages : trois bandes, de la plus proche a la plus lointaine. */
const CLOUDS = [
  { src: 'ciel-nuage-1.webp', w: 46, y: 5,  a: 0.95, d: 175 },
  { src: 'ciel-nuage-2.webp', w: 34, y: 28, a: 0.75, d: 245 },
  { src: 'ciel-nuage-3.webp', w: 26, y: 58, a: 0.6,  d: 140 },
];

export default defineSection('sky', '[data-sky]', (sky) => {
  const root = document.documentElement;
  const hero = sky.closest('[data-hero]');
  const stage = sky.parentElement;
  const narrow = window.matchMedia('(max-width: 700px)');

  const mode = () => (getComputedStyle(sky).getPropertyValue('--sky-mode').trim() || 'day');
  const held = () => env.reduced || root.hasAttribute('data-paused') || document.hidden || !onScreen;

  /* ── Ce qui est toujours la ────────────────────────────────────── */
  function build() {
    sky.replaceChildren();
    const frag = document.createDocumentFragment();

    CLOUDS.slice(0, narrow.matches ? 2 : 3).forEach((c, i) => {
      const img = new Image();
      img.className = 'sky__cloud';
      img.src = `/assets/hero/${c.src}`;
      img.alt = '';
      img.decoding = 'async';
      img.style.cssText = `--w:${c.w}vw;--y:${c.y}%;--a:${c.a};--d:${c.d}s;--delay:${-rand(0, c.d).toFixed(0)}s`;
      frag.appendChild(img);
    });

    // Quelques etoiles qui respirent, posees en haut plutot qu'au milieu :
    // le centre appartient a la phrase.
    const n = narrow.matches ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'sky__twinkle';
      const haut = Math.random() < 0.7;
      el.style.cssText = `--x:${rand(4, 96).toFixed(1)}%;--y:${(haut ? rand(4, 34) : rand(66, 94)).toFixed(1)}%;`
        + `--s:${rand(3, 6).toFixed(1)}px;--d:${rand(3.4, 7).toFixed(1)}s;--delay:${-rand(0, 7).toFixed(1)}s`;
      frag.appendChild(el);
    }
    sky.appendChild(frag);
  }

  /* ── Les oiseaux ───────────────────────────────────────────────── */
  const birds = [];
  function makeBird(dir) {
    const el = document.createElementNS(SVG, 'svg');
    el.setAttribute('class', 'sky__bird');
    el.setAttribute('viewBox', '0 0 34 18');
    el.setAttribute('aria-hidden', 'true');
    // Deux arcs qui se rejoignent : une silhouette, jamais un dessin.
    el.innerHTML = '<path d="M2 12 Q 9.5 3 17 10.5"/><path d="M17 10.5 Q 24.5 3 32 12"/>';
    el.style.setProperty('--flap', `${rand(0.36, 0.56).toFixed(2)}s`);
    el.style.setProperty('--delay', `${-rand(0, 0.5).toFixed(2)}s`);
    sky.appendChild(el);
    return el;
  }

  function launch() {
    if (held() || mode() !== 'day' || birds.length) return;
    const r = sky.getBoundingClientRect();
    const dir = Math.random() < 0.5 ? 1 : -1;
    const n = Math.round(rand(2, narrow.matches ? 3 : 5));
    // Le ciel deborde l'ecran en haut : on fait voler la volee dans la
    // bande reellement visible, sinon elle passe hors champ.
    const y0 = r.height * rand(0.2, 0.46);
    const v = rand(52, 84);
    for (let i = 0; i < n; i++) {
      birds.push({
        el: makeBird(dir),
        x: dir > 0 ? -70 - i * rand(34, 78) : r.width + 70 + i * rand(34, 78),
        y: y0 + i * rand(-16, 20) + rand(-14, 14),
        vx: dir * v * rand(0.94, 1.08),
        vy: 0,
        s: rand(0.55, 1),
        dir,
        ph: Math.random() * 6.28,
      });
    }
    wake();
  }

  function moveBirds(dt, r) {
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      // La main qui approche : l'oiseau s'ecarte, d'autant plus fort
      // qu'elle est proche. C'est la seule force qui le detourne.
      if (pointer.on) {
        const dx = b.x - (pointer.x - r.left), dy = b.y - (pointer.y - r.top);
        const d = Math.hypot(dx, dy);
        if (d < 190) {
          const f = (1 - d / 190) ** 2;
          b.vy += (dy / (d || 1)) * f * 520 * dt;
          b.vx += (dx / (d || 1)) * f * 180 * dt;
        }
      }
      b.ph += dt * 1.7;
      b.vy += Math.sin(b.ph) * 7 * dt;   // le flottement du vol
      b.vy *= 1 - Math.min(1, dt * 1.6); // puis le retour au calme
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.el.style.transform =
        `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${b.s.toFixed(2)}) scaleX(${b.dir})`;
      if (b.x < -260 || b.x > r.width + 260 || b.y < -180 || b.y > r.height + 180) {
        b.el.remove();
        birds.splice(i, 1);
      }
    }
  }

  /** Un clic dans le vide, de jour : la volee se disperse. */
  function scatter(cx, cy) {
    const r = sky.getBoundingClientRect();
    for (const b of birds) {
      const dx = b.x - (cx - r.left), dy = b.y - (cy - r.top);
      const d = Math.hypot(dx, dy);
      if (d > 340) continue;
      const f = 1 - d / 340;
      b.vx += (dx / (d || 1)) * f * 330;
      b.vy += (dy / (d || 1)) * f * 300;
    }
    wake();
  }

  /* ── Les etoiles filantes ──────────────────────────────────────── */
  function shoot(fromX, fromY) {
    if (held() || mode() !== 'night') return;
    const r = sky.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = 'sky__shoot';
    el.style.setProperty('--len', `${rand(110, 210).toFixed(0)}px`);
    const x0 = fromX ?? rand(r.width * 0.08, r.width * 0.86);
    const y0 = fromY ?? rand(r.height * 0.04, r.height * 0.46);
    const ang = rand(0.3, 0.62);                       // toujours vers le bas-droite
    const dist = rand(r.width * 0.22, r.width * 0.46);
    const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
    sky.appendChild(el);
    const anim = el.animate([
      { transform: `translate3d(${x0}px,${y0}px,0) rotate(${ang}rad) scaleX(0.25)`, opacity: 0 },
      { opacity: 1, offset: 0.16 },
      { transform: `translate3d(${x0 + dx}px,${y0 + dy}px,0) rotate(${ang}rad) scaleX(1)`, opacity: 0 },
    ], { duration: rand(780, 1180), easing: 'cubic-bezier(.32,.72,.5,1)' });
    anim.onfinish = () => el.remove();
  }

  /* ── Le pointeur ───────────────────────────────────────────────── */
  const pointer = { x: 0, y: 0, on: false };
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true;
    if (birds.length) wake();
  };
  const onLeave = () => { pointer.on = false; };
  const onDown = (e) => {
    if (held()) return;
    if (mode() === 'night') {
      const r = sky.getBoundingClientRect();
      shoot(e.clientX - r.left - 30, e.clientY - r.top - 14);
    } else {
      scatter(e.clientX, e.clientY);
    }
  };

  /* ── Boucle : elle ne tourne que pendant un vol ────────────────── */
  let raf = 0, last = 0, running = false, onScreen = true;
  function loop(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    moveBirds(dt, sky.getBoundingClientRect());
    if (birds.length && !held()) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0; running = false;
    }
  }
  function wake() {
    if (running || held() || !birds.length) return;
    last = 0; running = true;
    raf = requestAnimationFrame(loop);
  }
  function sleep() { cancelAnimationFrame(raf); raf = 0; running = false; }

  /* ── Le rythme ─────────────────────────────────────────────────── */
  let tBird = 0, tShoot = 0;
  const nextBird = (d) => { clearTimeout(tBird); tBird = setTimeout(() => { launch(); nextBird(); }, d ?? rand(17000, 40000)); };
  const nextShoot = (d) => { clearTimeout(tShoot); tShoot = setTimeout(() => { shoot(); nextShoot(); }, d ?? rand(6500, 15000)); };
  function startRhythm() {
    if (env.reduced) return;
    nextBird(rand(4000, 9000));
    nextShoot(rand(3000, 7000));
  }
  function stopRhythm() {
    clearTimeout(tBird); clearTimeout(tShoot);
    for (const b of birds) b.el.remove();
    birds.length = 0;
    sleep();
  }

  /* ── Branchements ──────────────────────────────────────────────── */
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerleave', onLeave, { passive: true });
  stage.addEventListener('pointerdown', onDown);

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const range = hero.offsetHeight - stage.offsetHeight;
      const p = range > 4 ? clamp(-hero.getBoundingClientRect().top / range, 0, 1) : 0;
      // Le ciel recule pendant que le travail avance : deux plans.
      // Un deplacement seulement : agrandir le ciel obligerait a
      // repeindre le champ d'etoiles a chaque image.
      sky.style.transform = `translate3d(0,${(-p * 7).toFixed(2)}%,0)`;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) { startRhythm(); wake(); } else { stopRhythm(); }
  });
  io.observe(hero);
  const onVisibility = () => { document.hidden ? stopRhythm() : (startRhythm(), wake()); };
  document.addEventListener('visibilitychange', onVisibility);

  let resizeTimer = 0;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 300); };
  window.addEventListener('resize', onResize);

  const offEnv = onEnvChange(() => { stopRhythm(); startRhythm(); });

  build();
  startRhythm();

  return () => {
    stopRhythm();
    io.disconnect();
    offEnv();
    clearTimeout(resizeTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    stage.removeEventListener('pointerdown', onDown);
    document.removeEventListener('visibilitychange', onVisibility);
    sky.replaceChildren();
  };
});
