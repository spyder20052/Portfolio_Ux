/**
 * 00 — Cinematique de lancement.
 *
 * Le site se compile devant le visiteur, puis la derniere ligne tapee
 * devient le titre du hero : le terminal depose la phrase a sa place
 * exacte et s'efface. C'est le seul moment spectaculaire de la page.
 *
 * Contrat, dans cet ordre de priorite :
 *   1. Ne jamais bloquer. Sans JS le voile ne s'affiche pas du tout,
 *      et un garde-fou libere la page meme si une etape echoue.
 *   2. Ne rien exiger. On peut passer, accelerer, ou ne rien faire.
 *   3. Rester lisible. Le journal parle francais, pas jargon.
 *   4. Une fois par session.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';
import { startScroll, stopScroll } from '../lib/scroll.js';

const KEY = 'kspynel:boot-seen';
const GUARD = 5200;          // filet absolu, en millisecondes

/** Le journal. Chaque ligne est vraie et comprehensible sans etre developpeur. */
const script = (ctx) => ([
  { t: 'prompt', text: 'kspynel --start',                 after: 150 },
  { t: 'done',   text: `${ctx.projects} projets prêts`,     after: 90  },
  { t: 'done',   text: `${ctx.sections} sections montées`,  after: 90  },
  { t: 'done',   text: `thème ${ctx.theme} détecté`,        after: 190 },
]);

export default defineSection('boot', '[data-boot-screen]', (root) => {
  const html = document.documentElement;
  const log = root.querySelector('[data-boot-log]');
  const outLine = root.querySelector('[data-boot-out]');
  const outText = root.querySelector('[data-boot-text]');
  const state = root.querySelector('[data-boot-state]');
  const skip = root.querySelector('[data-boot-skip]');
  const hint = root.querySelector('[data-boot-hint]');
  const panel = root.querySelector('[data-boot-panel]');
  const title = document.querySelector('.hero__title');

  const timers = new Set();
  let done = false;
  let rate = 1;                      // multiplicateur, baisse quand on accelere

  const wait = (ms) => new Promise((res) => {
    const id = setTimeout(() => { timers.delete(id); res(); }, Math.max(0, ms * rate));
    timers.add(id);
  });

  /** Libere la page. Idempotent : peut etre appele par n'importe quel chemin. */
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout); timers.clear();
    html.dataset.boot = 'done';
    if (title) title.style.visibility = '';
    startScroll();
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    document.dispatchEvent(new CustomEvent('boot:done'));
  };

  // Le script n'a rien a faire si la cinematique n'a pas ete demandee.
  if (html.dataset.boot !== 'running') { finish(); return; }

  stopScroll();
  const guard = setTimeout(finish, GUARD);
  timers.add(guard);

  /* ── Contexte reel : on n'annonce que des choses vraies ───────── */
  const isDark = matchMedia('(prefers-color-scheme: dark)').matches
    || html.dataset.theme === 'dark';
  const ctx = {
    projects: document.querySelectorAll('.work-card').length || 20,
    // 9 sections dans main, plus la cinematique, la navigation et le pied de page
    sections: document.querySelectorAll('main > section').length + 3,
    theme: isDark ? 'sombre' : 'clair',
  };

  /* ── Accelerer : n'importe quelle touche, clic ou toucher ──────── */
  const speedUp = () => {
    rate = 0.12;
    hint?.removeAttribute('data-on');
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); finish(); return; }
    if (e.key === 'Tab') return;         // on laisse la tabulation atteindre le bouton
    speedUp();
  };
  const onPointer = (e) => { if (!e.target.closest('[data-boot-skip]')) speedUp(); };
  document.addEventListener('keydown', onKey);
  root.addEventListener('pointerdown', onPointer);
  skip?.addEventListener('click', (e) => { e.preventDefault(); finish(); });

  /* ── Le panneau suit le pointeur, tres legerement ──────────────── */
  let onMove = null;
  if (env.fine && !env.reduced && panel) {
    onMove = (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      panel.style.transform = `perspective(900px) rotateY(${x * 2.2}deg) rotateX(${y * -1.6}deg)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  /* ── Frappe caractere par caractere ────────────────────────────── */
  const type = async (el, text, perChar) => {
    for (let i = 1; i <= text.length; i++) {
      el.textContent = text.slice(0, i);
      await wait(perChar);
      if (done) return;
    }
  };

  const addLine = (kind) => {
    const line = document.createElement('span');
    if (kind === 'prompt') {
      const b = document.createElement('b'); b.textContent = '$ ';
      line.appendChild(b);
    } else {
      const i = document.createElement('i'); i.textContent = '  ✓ ';
      line.appendChild(i);
    }
    const body = document.createElement('span');
    line.appendChild(body);
    log.appendChild(line);
    log.appendChild(document.createTextNode('\n'));
    return body;
  };

  /**
   * Le passage de relais : la ligne quitte le panneau et se pose
   * exactement sur le titre du hero. On ne tente le vol que si le
   * titre tient sur une seule ligne, sinon on fond en douceur.
   */
  const handoff = async () => {
    if (done) return;
    html.dataset.boot = 'leaving';

    const canFly = title && !env.reduced && (() => {
      const cs = getComputedStyle(title);
      const lines = Math.round(title.getBoundingClientRect().height / parseFloat(cs.lineHeight));
      return lines === 1;
    })();

    if (canFly) {
      const from = outLine.getBoundingClientRect();
      const to = title.getBoundingClientRect();
      const fromSize = parseFloat(getComputedStyle(outLine).fontSize);
      const toSize = parseFloat(getComputedStyle(title).fontSize);
      const scale = toSize / fromSize;

      // Le panneau porte une transformation (le parallaxe du pointeur).
      // Un ancetre transforme rend `position: fixed` relatif a lui et non
      // au viewport, ce qui envoie la ligne au mauvais endroit. On sort
      // donc la ligne du panneau avant de la figer.
      if (onMove) { window.removeEventListener('pointermove', onMove); onMove = null; }
      root.appendChild(outLine);
      outLine.style.position = 'fixed';
      outLine.style.left = `${from.left}px`;
      outLine.style.top = `${from.top}px`;
      outLine.style.margin = '0';
      outLine.style.transformOrigin = 'left top';
      outLine.style.zIndex = '1';

      // La coque et les commandes s'effacent.
      panel.style.transition = 'opacity .4s var(--e-out), transform .6s var(--e-out)';
      panel.style.opacity = '0';
      panel.style.transform = 'scale(.97)';
      skip.style.transition = 'opacity .3s var(--e-out)';
      skip.style.opacity = '0';
      if (hint) { hint.style.transition = 'opacity .3s var(--e-out)'; hint.style.opacity = '0'; }

      // Le voile devient transparent pendant le vol : la page apparait
      // dessous au lieu de laisser un temps mort sur fond plein.
      root.style.transition = 'background-color .5s var(--e-out)';
      root.style.backgroundColor = 'transparent';

      // Changer de parent remet l'element a neuf : sans recalcul force,
      // le navigateur regroupe l'etat de depart et l'arrivee dans la meme
      // image et la ligne saute au lieu de voler.
      void outLine.getBoundingClientRect();
      await new Promise(requestAnimationFrame);
      outLine.style.transition = 'transform .78s var(--e-out)';
      outLine.style.transform =
        `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scale})`;

      // La ligne arrive : on revele le vrai titre dessous, puis on
      // efface la ligne. Les deux se superposent, l'echange ne se voit pas.
      await wait(760 / rate);
      title.style.visibility = 'visible';
      outLine.style.transition = 'opacity .22s var(--e-out)';
      outLine.style.opacity = '0';
      await wait(180 / rate);
    } else {
      root.style.transition = 'opacity .45s var(--e-out)';
      root.style.opacity = '0';
      await wait(420 / rate);
    }
    finish();
  };

  /* ── La sequence ───────────────────────────────────────────────── */
  (async () => {
    // Mouvement reduit : on montre le resultat, on ne joue pas la scene.
    if (env.reduced) {
      script(ctx).forEach(({ t, text }) => { addLine(t).textContent = text; });
      outText.textContent = title ? title.textContent.trim() : '';
      state.textContent = 'prêt';
      await wait(900);
      finish();
      return;
    }

    if (hint) hint.textContent = env.fine ? 'Une touche pour accélérer' : 'Touchez pour accélérer';
    const hintId = setTimeout(() => hint?.setAttribute('data-on', ''), 1100);
    timers.add(hintId);

    for (const step of script(ctx)) {
      if (done) return;
      const body = addLine(step.t);
      await type(body, step.text, step.t === 'prompt' ? 17 : 5);
      await wait(step.after);
    }
    if (done) return;

    state.textContent = 'prêt';
    outLine.hidden = false;
    await wait(110);
    await type(outText, title ? title.textContent.trim() : 'Je dessine et je code.', 24);
    await wait(300);
    await handoff();
  })();

  return () => {
    timers.forEach(clearTimeout); timers.clear();
    document.removeEventListener('keydown', onKey);
    root.removeEventListener('pointerdown', onPointer);
    if (onMove) window.removeEventListener('pointermove', onMove);
  };
});
