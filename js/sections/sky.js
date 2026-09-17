/**
 * 02 — Le decor.
 *
 * Le travail flotte au-dessus d'un paysage. Deux univers, deux regles :
 *
 *   JOUR   soleil diffus en haut a droite, collines qui palissent avec
 *          la distance, nuages, et des oiseaux qui traversent — dont
 *          certains se posent sur la crete.
 *   NUIT   lune nette, collines plus sombres, champ d'etoiles, filantes,
 *          une fenetre allumee sur la crete, et sous le curseur les
 *          etoiles qui se relient.
 *
 * Le mode suit le theme sans que ce module l'ecoute : le CSS declare
 * `--sky-mode`, le script le lit. Le passage d'un monde a l'autre est
 * porte par des transitions CSS — le soleil descend derriere les
 * collines pendant que la lune se leve.
 *
 * Les collines ne sont pas un dessin fige : leur crete est une somme de
 * sinus, donc on sait pour chaque abscisse a quelle hauteur elle passe.
 * C'est ce qui permet d'y poser un oiseau et une fenetre.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';

const SVG = 'http://www.w3.org/2000/svg';
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Les nuages : trois bandes, de la plus proche a la plus lointaine. */
const CLOUDS = [
  { src: 'ciel-nuage-1.webp', w: 46, y: 6,  a: 0.95, d: 175 },
  { src: 'ciel-nuage-2.webp', w: 34, y: 24, a: 0.75, d: 245 },
  { src: 'ciel-nuage-3.webp', w: 26, y: 46, a: 0.6,  d: 140 },
];

/**
 * Les trois cretes. Chacune est une base et trois ondes : assez pour
 * qu'aucune ne se repete a l'oeil, assez peu pour rester un paysage
 * calme. Coordonnees dans un repere de 1000 x 300.
 */
const HILLS = [
  { nom: 'far',  base: 150, ondes: [[0.9, 26, 0.4], [2.3, 12, 1.9], [4.1, 6, 3.3]] },
  { nom: 'mid',  base: 204, ondes: [[1.2, 30, 2.1], [2.7, 14, 0.6], [5.3, 5, 4.2]] },
  { nom: 'near', base: 256, ondes: [[0.8, 22, 1.2], [2.1, 16, 3.8], [3.7, 7, 0.9]] },
];
const crete = (h, x01) =>
  h.base - h.ondes.reduce((s, [f, a, p]) => s + a * Math.sin(f * Math.PI * 2 * x01 + p), 0);

export default defineSection('sky', '[data-sky]', (sky) => {
  const root = document.documentElement;
  const hero = sky.closest('[data-hero]');
  const stage = sky.parentElement;
  const narrow = window.matchMedia('(max-width: 700px)');

  const mode = () => (getComputedStyle(sky).getPropertyValue('--sky-mode').trim() || 'day');
  const held = () => env.reduced || root.hasAttribute('data-paused') || document.hidden || !onScreen;

  let hills = null, lines = null, twinkles = [];

  /* ── Le decor fixe ─────────────────────────────────────────────── */
  function build() {
    sky.replaceChildren();
    twinkles = [];
    const frag = document.createDocumentFragment();

    // Le soleil se tient en haut a droite ; la lune prend sa place.
    sky.style.setProperty('--sun-x', narrow.matches ? '72%' : '76%');
    sky.style.setProperty('--sun-top', narrow.matches ? '20%' : '26%');
    sky.style.setProperty('--astre', narrow.matches ? '26vw' : '13vw');

    for (const quand of ['day', 'night']) {
      const g = document.createElement('div');
      g.className = `sky__ground sky__ground--${quand}`;
      frag.appendChild(g);
    }
    for (const astre of ['sun', 'moon']) {
      const a = document.createElement('div');
      a.className = `sky__${astre}`;
      frag.appendChild(a);
    }

    CLOUDS.slice(0, narrow.matches ? 2 : 3).forEach((c) => {
      const img = new Image();
      img.className = 'sky__cloud';
      img.src = `/assets/hero/${c.src}`;
      img.alt = '';
      img.decoding = 'async';
      img.style.cssText = `--w:${c.w}vw;--y:${c.y}%;--a:${c.a};--d:${c.d}s;--delay:${-rand(0, c.d).toFixed(0)}s`;
      frag.appendChild(img);
    });

    // Quelques etoiles qui respirent, posees plutot en haut : le centre
    // appartient a la phrase.
    const n = narrow.matches ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'sky__twinkle';
      el.style.cssText = `--x:${rand(5, 95).toFixed(1)}%;--y:${rand(6, 40).toFixed(1)}%;`
        + `--s:${rand(3, 6).toFixed(1)}px;--d:${rand(3.4, 7).toFixed(1)}s;--delay:${-rand(0, 7).toFixed(1)}s`;
      frag.appendChild(el);
    }

    // La constellation : elle ne se trace que la nuit, sous le curseur.
    lines = document.createElementNS(SVG, 'svg');
    lines.setAttribute('class', 'sky__lines');
    lines.setAttribute('aria-hidden', 'true');
    frag.appendChild(lines);

    // Les collines, tracees a partir de leur crete.
    hills = document.createElementNS(SVG, 'svg');
    hills.setAttribute('class', 'sky__hills');
    hills.setAttribute('viewBox', '0 0 1000 300');
    hills.setAttribute('preserveAspectRatio', 'none');
    hills.setAttribute('aria-hidden', 'true');
    for (const h of HILLS) {
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        pts.push(`${((i / 60) * 1000).toFixed(1)},${crete(h, i / 60).toFixed(1)}`);
      }
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('class', `sky__hill sky__hill--${h.nom}`);
      path.setAttribute('d', `M0,300 L${pts.join(' L')} L1000,300 Z`);
      hills.appendChild(path);
    }
    frag.appendChild(hills);
    sky.appendChild(frag);

    // Une fenetre allumee sur la crete du milieu : la nuit, quelqu'un
    // veille. Elle se pose une fois le trace en place.
    const w = document.createElement('span');
    w.className = 'sky__window';
    const p = surLaCrete(HILLS[0], rand(0.6, 0.88));
    w.style.cssText = `--x:${p.x.toFixed(1)}px;--y:${(p.y - 4).toFixed(1)}px`;
    sky.appendChild(w);

    twinkles = [...sky.querySelectorAll('.sky__twinkle')];
  }

  /** Ou passe une crete, en pixels dans le repere du decor. */
  function surLaCrete(h, x01) {
    const r = sky.getBoundingClientRect();
    const hr = hills.getBoundingClientRect();
    return {
      x: (hr.left - r.left) + x01 * hr.width,
      y: (hr.top - r.top) + (crete(h, x01) / 300) * hr.height,
    };
  }

  /* ── Les oiseaux ───────────────────────────────────────────────── */
  const birds = [];
  function makeBird() {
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
    const y0 = r.height * rand(0.2, 0.44);
    const v = rand(52, 84);
    // Une fois sur deux, l'une d'elles ira se poser sur la crete.
    const poseur = Math.random() < 0.5 ? Math.floor(rand(0, n)) : -1;
    for (let i = 0; i < n; i++) {
      birds.push({
        el: makeBird(),
        x: dir > 0 ? -70 - i * rand(34, 78) : r.width + 70 + i * rand(34, 78),
        y: y0 + i * rand(-16, 20) + rand(-14, 14),
        vx: dir * v * rand(0.94, 1.08),
        vy: 0,
        s: rand(0.55, 1),
        dir,
        ph: Math.random() * 6.28,
        pose: i === poseur ? rand(0.18, 0.82) : null,   // l'abscisse visee
        perchee: 0,
      });
    }
    wake();
  }

  function moveBirds(dt, r) {
    const now = performance.now();
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];

      // La main qui approche : l'oiseau s'ecarte, d'autant plus fort
      // qu'elle est proche. C'est la seule force qui le detourne.
      let fuit = false;
      if (pointer.on) {
        const dx = b.x - (pointer.x - r.left), dy = b.y - (pointer.y - r.top);
        const d = Math.hypot(dx, dy);
        if (d < 190) {
          fuit = true;
          const f = (1 - d / 190) ** 2;
          b.vy += (dy / (d || 1)) * f * 520 * dt;
          b.vx += (dx / (d || 1)) * f * 180 * dt;
        }
      }

      if (b.perchee) {
        // Posee : elle ne repart que si la main approche, ou au bout
        // d'un moment.
        if (!fuit && now < b.perchee + 18000) continue;
        b.perchee = 0;
        b.el.classList.remove('sky__bird--perched');
        b.vy = -rand(40, 70);
        b.vx = b.dir * rand(60, 90);
        b.pose = null;
      } else if (b.pose !== null && !fuit) {
        // Elle plane vers la crete du fond et s'y arrete. La vitesse
        // decroit avec la distance : une arrivee, pas une chute.
        const cible = surLaCrete(HILLS[0], b.pose);
        const dx = cible.x - b.x, dy = (cible.y - 8) - b.y;
        const d = Math.hypot(dx, dy) || 1;
        // Elle amorce sa descente des qu'elle est entree dans le champ :
        // la crete est loin sous sa route, un rayon d'approche ne se
        // declencherait jamais.
        if (b.x > -30 && b.x < r.width + 30) {
          const v = clamp(d * 1.4, 16, 132);
          b.vx += ((dx / d) * v - b.vx) * Math.min(1, dt * 1.6);
          b.vy += ((dy / d) * v - b.vy) * Math.min(1, dt * 1.6);
          if (d < 11) {
            b.x = cible.x; b.y = cible.y - 8;
            b.vx = 0; b.vy = 0;
            b.perchee = now;
            b.el.classList.add('sky__bird--perched');
            b.el.style.transform =
              `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${b.s.toFixed(2)}) scaleX(${b.dir})`;
            continue;
          }
        }
      }

      b.ph += dt * 1.7;
      if (b.pose === null) b.vy += Math.sin(b.ph) * 7 * dt;   // le flottement du vol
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
      if (b.perchee) { b.perchee = 0; b.el.classList.remove('sky__bird--perched'); b.pose = null; }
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
    const y0 = fromY ?? rand(r.height * 0.04, r.height * 0.42);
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

  /* ── La constellation ──────────────────────────────────────────
   * La nuit, le curseur relie les etoiles les plus proches. Le jour,
   * rien : chaque univers garde son clin d'oeil.                    */
  function constellation() {
    if (!lines) return;
    if (mode() !== 'night' || !pointer.on || held()) { lines.style.opacity = '0'; return; }
    const r = sky.getBoundingClientRect();
    const px = pointer.x - r.left, py = pointer.y - r.top;
    const proches = twinkles
      .map((t) => {
        const b = t.getBoundingClientRect();
        return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
      })
      .map((p) => ({ ...p, d: Math.hypot(p.x - px, p.y - py) }))
      .filter((p) => p.d < 340)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    if (proches.length < 2) { lines.style.opacity = '0'; return; }
    lines.replaceChildren();
    let prev = { x: px, y: py };
    for (const p of proches) {
      const l = document.createElementNS(SVG, 'line');
      l.setAttribute('x1', prev.x.toFixed(1)); l.setAttribute('y1', prev.y.toFixed(1));
      l.setAttribute('x2', p.x.toFixed(1));    l.setAttribute('y2', p.y.toFixed(1));
      lines.appendChild(l);
      const c = document.createElementNS(SVG, 'circle');
      c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); c.setAttribute('r', '1.6');
      lines.appendChild(c);
      prev = p;
    }
    lines.style.opacity = '1';
  }

  /* ── Le pointeur ───────────────────────────────────────────────── */
  const pointer = { x: 0, y: 0, on: false };
  let pending = false;
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true;
    if (birds.length) wake();
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => { pending = false; constellation(); });
    }
  };
  const onLeave = () => { pointer.on = false; if (lines) lines.style.opacity = '0'; };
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
  const nextBird = (d) => { clearTimeout(tBird); tBird = setTimeout(() => { launch(); nextBird(); }, d ?? rand(18000, 42000)); };
  const nextShoot = (d) => { clearTimeout(tShoot); tShoot = setTimeout(() => { shoot(); nextShoot(); }, d ?? rand(6500, 15000)); };
  function startRhythm() {
    if (env.reduced) return;
    nextBird(rand(5000, 11000));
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
      // Le decor recule pendant que le travail avance. Les collines
      // descendent un peu plus vite que le ciel : c'est la profondeur.
      sky.style.transform = `translate3d(0,${(-p * 5).toFixed(2)}%,0)`;
      if (hills) hills.style.transform = `translate3d(0,${(p * 26).toFixed(1)}px,0)`;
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

  // Le passage d'un monde a l'autre est porte par le CSS. Le script n'a
  // qu'a ranger ce qui n'a plus lieu d'etre dans le monde qui arrive.
  const onTheme = new MutationObserver(() => {
    if (lines) lines.style.opacity = '0';
    if (mode() === 'night') { for (const b of birds) b.el.remove(); birds.length = 0; }
  });
  onTheme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { stopRhythm(); build(); startRhythm(); }, 300);
  };
  window.addEventListener('resize', onResize);

  const offEnv = onEnvChange(() => { stopRhythm(); startRhythm(); });

  build();
  startRhythm();

  return () => {
    stopRhythm();
    io.disconnect();
    onTheme.disconnect();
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
