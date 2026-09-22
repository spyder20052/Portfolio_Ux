/**
 * 04 — La planche.
 *
 * Tout le travail sur un ecran, eteint. La matiere est une loupe : ce
 * qu'elle survole reprend ses couleurs, grandit, et se nomme. On ne sait
 * pas ce qu'on va trouver dessous — c'est la recompense variable qui
 * fait chercher, et c'est pour ca qu'on reste.
 *
 * Elle suit la main. Sans main — au doigt, ou quand la souris s'en va —
 * elle se promene seule, lentement, pour qu'il y ait toujours quelque
 * chose de vivant sur la table. Au doigt, un toucher la pose ; un second
 * toucher sur le meme projet l'ouvre.
 *
 * Le clavier a droit a la meme chose : la loupe suit le focus.
 *
 * Chaque vignette est un vrai lien vers son image : sans script, la
 * planche est en couleur et tout s'ouvre quand meme.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, ease } from '../lib/courbe.js';

export default defineSection('planche', '[data-planche]', (table) => {
  const section = table.closest('.planche');
  const liens = [...table.querySelectorAll('[data-planche-une]')];
  const nom = table.querySelector('[data-planche-nom]');
  const dialogue = section.querySelector('[data-visionneuse]');
  if (!liens.length) return;

  // L'etat de la loupe est declare avant tout : le clic d'un lien le lit,
  // y compris en mouvement reduit ou la loupe n'existe pas.
  let sous = -1, cases = [], toucherEnAttente = false;

  /* ── La visionneuse ─────────────────────────────────────────────── */
  const v = dialogue && {
    img: dialogue.querySelector('[data-visionneuse-img]'),
    no: dialogue.querySelector('[data-visionneuse-no]'),
    titre: dialogue.querySelector('[data-visionneuse-titre]'),
    nature: dialogue.querySelector('[data-visionneuse-nature]'),
    texte: dialogue.querySelector('[data-visionneuse-texte]'),
  };
  let courant = -1;
  function montre(i) {
    if (!dialogue) return;
    courant = (i + liens.length) % liens.length;
    const a = liens[courant];
    v.img.src = a.href;
    v.img.alt = `${a.dataset.titre} — ${a.dataset.nature}`;
    v.no.textContent = `${String(courant + 1).padStart(2, '0')} / ${liens.length}`;
    v.titre.textContent = a.dataset.titre;
    v.nature.textContent = `${a.dataset.nature} · ${a.dataset.annee}`;
    v.texte.textContent = a.dataset.texte;
    if (!dialogue.open) dialogue.showModal();
  }
  const onLien = (e) => {
    if (!dialogue || e.metaKey || e.ctrlKey || e.shiftKey) return;   // ouvrir ailleurs reste possible
    e.preventDefault();
    const i = liens.indexOf(e.currentTarget);
    // Au doigt, le premier toucher pose la loupe ; le second ouvre. Sans
    // loupe, le premier ouvre directement.
    if (!env.reduced && (e.pointerType === 'touch' || toucherEnAttente) && sous !== i) {
      poseLa(i);
      return;
    }
    montre(i);
  };
  liens.forEach((a) => a.addEventListener('click', onLien));
  const onDialogue = (e) => {
    if (e.target.closest('[data-visionneuse-prec]')) montre(courant - 1);
    else if (e.target.closest('[data-visionneuse-suiv]')) montre(courant + 1);
    else if (e.target.closest('[data-visionneuse-ferme]') || e.target === dialogue) dialogue.close();
  };
  const onTouche = (e) => {
    if (!dialogue?.open) return;
    if (e.key === 'ArrowLeft') montre(courant - 1);
    if (e.key === 'ArrowRight') montre(courant + 1);
  };
  dialogue?.addEventListener('click', onDialogue);
  window.addEventListener('keydown', onTouche);

  // En mouvement reduit, pas de loupe : la planche est en couleur, et
  // tout s'ouvre dans la visionneuse.
  if (env.reduced) return () => {
    liens.forEach((a) => a.removeEventListener('click', onLien));
    dialogue?.removeEventListener('click', onDialogue);
    window.removeEventListener('keydown', onTouche);
  };

  /* ── La loupe ───────────────────────────────────────────────────── */
  let W = 0, H = 0;
  let x = 0, y = 0, vx = 0, vy = 0;          // ou elle est, a quelle vitesse
  let cibleX = 0, cibleY = 0;
  let main = false;                           // la souris est-elle sur la table ?
  let posee = 0;                              // un toucher l'a posee jusqu'a cet instant
  let raf = 0, last = 0, running = false, visible = false;

  function mesure() {
    const r = table.getBoundingClientRect();
    W = r.width; H = r.height;
    cases = liens.map((a) => {
      const b = a.getBoundingClientRect();
      return { x0: b.left - r.left, y0: b.top - r.top, x1: b.right - r.left, y1: b.bottom - r.top };
    });
    if (!x && !y) { x = cibleX = W * 0.3; y = cibleY = H * 0.4; }
  }

  function poseLa(i) {
    const c = cases[i];
    if (!c) return;
    cibleX = (c.x0 + c.x1) / 2; cibleY = (c.y0 + c.y1) / 2;
    posee = performance.now() + 4500;
    reveille();
  }

  function rend(now) {
    // Quand un projet est ouvert, la table n'a plus rien a montrer.
    if (dialogue?.open) { raf = 0; running = false; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;

    // Sans main, elle se promene : une courbe de Lissajous lente, qui
    // passe partout sans jamais repasser au meme endroit au meme rythme.
    if (!main && now > posee) {
      const t = now / 1000;
      cibleX = W * (0.5 + 0.40 * Math.sin(t * 0.23 + 0.6));
      cibleY = H * (0.5 + 0.36 * Math.sin(t * 0.31 + 1.9));
    }

    const px = x, py = y;
    x += (cibleX - x) * ease(dt, main ? 0.09 : 0.5);
    y += (cibleY - y) * ease(dt, main ? 0.09 : 0.5);
    if (dt > 0) { vx = (x - px) / dt; vy = (y - py) / dt; }

    table.style.setProperty('--mx', `${x.toFixed(1)}px`);
    table.style.setProperty('--my', `${y.toFixed(1)}px`);
    // Elle s'etire dans le sens ou elle va, comme partout sur le site.
    const vit = Math.hypot(vx, vy);
    const e = clamp(vit / 2400, 0, 0.22);
    table.style.setProperty('--sens', `${Math.atan2(vy, vx).toFixed(3)}rad`);
    table.style.setProperty('--etire-x', (1 + e).toFixed(3));
    table.style.setProperty('--etire-y', (1 - e * 0.6).toFixed(3));

    // Ce qu'elle regarde.
    let i = cases.findIndex((c) => x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1);
    if (i !== sous) {
      sous = i;
      if (i >= 0) {
        const a = liens[i];
        nom.innerHTML = '';
        nom.append(a.dataset.titre);
        const an = document.createElement('i'); an.textContent = a.dataset.annee;
        nom.append(an);
        nom.setAttribute('data-la', '');
      } else nom.removeAttribute('data-la');
    }

    raf = requestAnimationFrame(rend);
  }

  function reveille() {
    if (running || !visible || document.hidden || dialogue?.open) return;
    running = true; last = 0;
    raf = requestAnimationFrame(rend);
  }
  function dors() { cancelAnimationFrame(raf); raf = 0; running = false; }

  /* ── Branchements ──────────────────────────────────────────────── */
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = table.getBoundingClientRect();
    cibleX = e.clientX - r.left; cibleY = e.clientY - r.top;
    main = true;
    reveille();
  };
  const onLeave = (e) => { if (e.pointerType === 'mouse') main = false; };
  const onDown = (e) => { toucherEnAttente = e.pointerType === 'touch'; };
  const onFocus = (e) => {
    const i = liens.indexOf(e.target);
    if (i >= 0) { main = false; poseLa(i); }
  };
  const onResize = () => mesure();
  const onCache = () => { if (document.hidden) dors(); else reveille(); };
  const onFerme = () => reveille();

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      mesure();
      table.setAttribute('data-loupe', '');
      reveille();
    } else dors();
  }, { rootMargin: '10% 0px' });
  io.observe(table);

  table.addEventListener('pointermove', onMove);
  table.addEventListener('pointerleave', onLeave);
  table.addEventListener('pointerdown', onDown);
  table.addEventListener('focusin', onFocus);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onCache);
  dialogue?.addEventListener('close', onFerme);
  // Les vignettes arrivent apres : leur place change la table.
  table.querySelectorAll('img').forEach((im) => {
    if (!im.complete) im.addEventListener('load', onResize, { once: true });
  });
  const stopEnv = onEnvChange(() => {
    if (env.reduced) { dors(); table.removeAttribute('data-loupe'); }
  });

  return () => {
    dors(); io.disconnect(); stopEnv?.();
    liens.forEach((a) => a.removeEventListener('click', onLien));
    dialogue?.removeEventListener('click', onDialogue);
    dialogue?.removeEventListener('close', onFerme);
    window.removeEventListener('keydown', onTouche);
    table.removeEventListener('pointermove', onMove);
    table.removeEventListener('pointerleave', onLeave);
    table.removeEventListener('pointerdown', onDown);
    table.removeEventListener('focusin', onFocus);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onCache);
  };
});
