import './redesign.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { Flip } from 'gsap/Flip';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { TextPlugin } from 'gsap/TextPlugin';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Observer } from 'gsap/Observer';
import { projects } from './projects.js';
import { IMG_DIMS } from './imgdims.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Physics2DPlugin, Flip, MorphSVGPlugin, DrawSVGPlugin, TextPlugin, Draggable, InertiaPlugin, Observer);

const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = window.matchMedia('(pointer: fine)').matches;

function boot() {
  document.documentElement.classList.remove('is-loading');
  gsap.to('body', { opacity: 1, duration: 0.4, ease: 'power2.out' });

  // Chaque init est isolé : si l'un plante (parfois sur certains mobiles), les autres
  // (dont initContact → overlay d'envoi) tournent quand même.
  const safe = (fn) => { try { fn(); } catch (e) { console.error('[init]', fn.name, e); } };
  if (!REDUCE) safe(initLenis);
  [initCursor, initMagnetic, initMicro, initNHero, initHero, initNavScroll, initSectionBackgrounds,
    initManifesto, initWorkBento, initReveals, initSplitReveals, initCounters, initClickParticles,
    initFooterWave, initDecor, initFeatureMedia, initInkLife, initImageZoom, initMoodshot,
    initShowcase, initProjets, initContact, initAbout, initMenu, initPageTransition].forEach(safe);

  // Recalcule les positions des pins une fois polices + images chargées
  // (évite les éléments pinnés décalés / qui débordent en bas)
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
  const heroImg = document.querySelector('.hero__portrait img');
  if (heroImg && !heroImg.complete) heroImg.addEventListener('load', () => ScrollTrigger.refresh());
}

// Lance l'init (déféré pour laisser le module finir de s'évaluer, sinon TDZ sur les `let` plus bas)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else Promise.resolve().then(boot);

/* ---------- Smooth scroll ---------- */
function initLenis() {
  const lenis = new Lenis({
    duration: 1.45,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.72, // défilement un peu plus vif
    touchMultiplier: 1.3,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}

/* ---------- Curseur minimal (dot + anneau magnétique) ---------- */
function initCursor() {
  if (!FINE || REDUCE) return;
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;
  document.documentElement.classList.add('cursor-on'); // masque le natif seulement maintenant
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  gsap.set([dot, ring], { opacity: 1 });
  window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  gsap.ticker.add(() => {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    gsap.set(dot, { x: mx, y: my });
    gsap.set(ring, { x: rx, y: ry });
  });
  document.querySelectorAll('a, button, .cursor-target').forEach((el) => {
    el.addEventListener('pointerenter', () => ring.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => ring.classList.remove('is-hover'));
  });
}

/* ---------- Micro-interactions élastiques (doc18) : entrée elastic, sortie rapide ---------- */
function initMicro() {
  if (REDUCE) return;
  document.querySelectorAll('.btn').forEach((btn) => {
    const tl = gsap.timeline({ paused: true })
      .to(btn, { scale: 1.05, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
    btn.addEventListener('pointerenter', () => tl.timeScale(1).play());
    btn.addEventListener('pointerleave', () => tl.timeScale(2.6).reverse());
  });
  // Liens de nav : petit rebond élastique au survol
  document.querySelectorAll('.nav__link:not(.nav__cta)').forEach((link) => {
    link.addEventListener('pointerenter', () => gsap.to(link, { y: -2, duration: 0.45, ease: 'elastic.out(1,0.5)' }));
    link.addEventListener('pointerleave', () => gsap.to(link, { y: 0, duration: 0.3, ease: 'power2.out' }));
  });
}

/* ---------- Boutons / portrait magnétiques ---------- */
function initMagnetic() {
  if (!FINE || REDUCE) return;
  document.querySelectorAll('.btn, [data-magnetic]').forEach((el) => {
    const strength = el.hasAttribute('data-magnetic') ? 0.12 : 0.3;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      gsap.to(el, { x, y, duration: 0.5, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }));
  });
}

/* ---------- Manifeste : texte horizontal pinné + chars qui se dispersent (doc6) ---------- */
function initManifesto() {
  const wrap = document.querySelector('.manifesto');
  const text = document.querySelector('.manifesto__text');
  if (!wrap || !text || REDUCE) return;
  const mm = gsap.matchMedia();
  // Tous écrans (mobile inclus) : scroll horizontal pinné + chars qui se dispersent
  mm.add('(min-width: 1px)', () => {
    const split = SplitText.create(text, { type: 'chars,words' });
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    // Le texte part hors-champ à droite (padding-left:100vw en CSS) : il entre par la droite
    // au fur et à mesure du scroll, et CHAQUE lettre se met en place (scatter → en place).
    // Course longue + scrub lissé + scroll ralenti → lisible.
    const scrollTween = gsap.to(text, {
      xPercent: -100, ease: 'none',
      scrollTrigger: {
        trigger: wrap, pin: true, start: 'top top', end: mobile ? '+=3000' : '+=4600',
        scrub: 1, invalidateOnRefresh: true,
      },
    });
    split.chars.forEach((char) => {
      gsap.from(char, {
        yPercent: () => gsap.utils.random(-220, 220), rotation: () => gsap.utils.random(-25, 25),
        autoAlpha: 0, scale: 0.4, ease: 'back.out(1.3)',
        // zone large (du bord droit jusqu'au quart gauche) → l'apparition est visible sur tout l'écran
        scrollTrigger: { trigger: char, containerAnimation: scrollTween, start: 'left 100%', end: 'left 22%', scrub: 1 },
      });
    });
    return () => split.revert();
  });
}

/* ---------- HERO « DIMENSIONS » (preview) : spotlight curseur révèle les univers ---------- */
function initNHero() {
  const sec = document.querySelector('.nhero');
  if (!sec) return;
  const media = sec.querySelector('.nhero__media');
  const alt = document.getElementById('nhero-alt');
  const ring = document.getElementById('nhero-ring');
  const uni = document.getElementById('nhero-uni');
  const roleEl = sec.querySelector('.nhero__role');
  const hint = document.getElementById('nhero-hint');
  const ROLES = ['Designer graphique', 'Développeur web', 'Directeur artistique'];
  const UNIS = [
    { src: '/profil2.webp', label: 'Minecraft' },
    { src: '/profil3.webp', label: 'Crayon' },
    { src: '/profil4.webp', label: 'Pixel' },
  ];

  // Intro
  if (!REDUCE) {
    gsap.from('.nhero__media', { autoAlpha: 0, scale: 1.07, duration: 1.2, ease: 'power3.out' });
    gsap.from(['.nhero__avail', '.nhero__word', '.nhero__roles', '.nhero__lead', '.nhero__cta'],
      { yPercent: 60, autoAlpha: 0, duration: 0.95, ease: 'power3.out', stagger: 0.09, delay: 0.15 });
    gsap.from(['.nhero__hint', '.nhero__scroll'], { autoAlpha: 0, duration: 0.8, delay: 1, stagger: 0.1 });
  }

  // Métiers qui défilent
  let ri = 0;
  const swapRole = () => {
    ri = (ri + 1) % ROLES.length;
    if (!roleEl) return;
    gsap.to(roleEl, { yPercent: -100, autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: () => {
      roleEl.textContent = ROLES[ri];
      gsap.fromTo(roleEl, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
    } });
  };
  const roleTimer = setInterval(swapRole, 2800);

  // Sans souris (mobile/tactile) ou reduced-motion : pas de spotlight, portrait réel plein cadre
  if (REDUCE || !FINE) { sec.style.setProperty('--r', '0px'); clearInterval(roleTimer); if (!REDUCE) setInterval(swapRole, 2800); return; }

  // Univers alternatif qui change dessous (Minecraft → Crayon → Pixel)
  let ui = 0;
  if (alt) alt.src = UNIS[0].src;
  if (uni) uni.textContent = UNIS[0].label;
  setInterval(() => {
    ui = (ui + 1) % UNIS.length;
    if (alt) alt.src = UNIS[ui].src;
    if (uni) uni.textContent = UNIS[ui].label;
  }, 2600);

  // Spotlight qui suit le curseur (trou dans le portrait réel → révèle l'univers dessous)
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.22, ease: 'power2' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.22, ease: 'power2' });
  media.addEventListener('pointerenter', () => {
    gsap.to(sec, { '--r': '180px', duration: 0.4, ease: 'power2.out' });
    gsap.to([ring, uni], { autoAlpha: 1, duration: 0.3 });
    if (hint) gsap.to(hint, { autoAlpha: 0, duration: 0.3 });
  });
  media.addEventListener('pointermove', (e) => {
    const r = media.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    sec.style.setProperty('--mx', x + 'px');   // suivi instantané du trou
    sec.style.setProperty('--my', y + 'px');
    ringX(e.clientX); ringY(e.clientY);
    if (uni) gsap.set(uni, { x: x + 20, y: y + 18 });
  });
  media.addEventListener('pointerleave', () => {
    active = false;
    gsap.to(sec, { '--r': '0px', duration: 0.5, ease: 'power2.out' });
    gsap.to([ring, uni], { autoAlpha: 0, duration: 0.3 });
  });
}

/* ---------- HERO : intro punchy + vie permanente au repos + pulse au scroll ---------- */
function initHero() {
  if (!document.querySelector('.hero')) return;
  const portraitBox = document.querySelector('.hero__portrait');
  const stageLayers = ['0', '1', '2', '3'].map((s) => document.querySelector(`.hero__layer[data-stage="${s}"]`));
  const roles = gsap.utils.toArray('.hero__role');
  const lightTargets = '.hero__title, .hero__role, .hero .lead, .hero .btn--ghost, .hero__mark';
  const setRole = (i) => roles.forEach((r, idx) => r.classList.toggle('is-active', idx === i));
  setRole(0);

  // Thèmes par univers (fond + lueur + couleurs + POLICE/style), dans l'ordre de révélation
  const THEMES = [
    { bg: '#0a0a0b', glow: 'rgba(200,241,53,0.24)', fg: '#f4f4f2', accent: '#c8f135', font: "var(--font-display)", size: 'clamp(2.4rem,6.5vw,5.6rem)', weight: 600, tracking: '-0.03em' }, // Vraie photo (marque)
    { bg: '#0c1d12', glow: 'rgba(120,200,100,0.32)', fg: '#eaf6e8', accent: '#7ed957', font: "'Pixelify Sans', sans-serif", size: 'clamp(2.4rem,6.6vw,5.6rem)', weight: 700, tracking: '0.01em' }, // Minecraft
    { bg: '#efe6d2', glow: 'rgba(255,205,70,0.45)', fg: '#1a1408', accent: '#ff5a3c', font: "'Gloria Hallelujah', cursive", size: 'clamp(1.9rem,4.8vw,4rem)', weight: 400, tracking: '0' }, // Crayon (clair)
    { bg: '#141420', glow: 'rgba(180,120,255,0.34)', fg: '#ece8ff', accent: '#b478ff', font: "'Press Start 2P', monospace", size: 'clamp(1rem,2.6vw,2.3rem)', weight: 400, tracking: '0' }, // Pixel
  ];
  const applyFont = (t) => gsap.set('.hero__title', { fontFamily: t.font, fontSize: t.size, fontWeight: t.weight, letterSpacing: t.tracking });
  const setTheme = (t) => {
    gsap.set('.hero__bg', { backgroundColor: t.bg });
    gsap.set('.hero__glow', { color: t.glow });
    gsap.set([...document.querySelectorAll(lightTargets)], { color: t.fg });
    gsap.set('.hero__title em', { color: t.accent });
    applyFont(t);
  };

  if (REDUCE) { gsap.set(stageLayers.slice(0, 3), { clipPath: 'circle(0% at 50% 50%)' }); setTheme(THEMES[3]); return; }

  // === INTRO : nom kinétique. Au repos, profil1 (One Piece) visible ===
  const split = new SplitText('.hero__title .splitline', { type: 'chars' });
  gsap.set('.hero__title .row', { overflow: 'hidden' });
  gsap.set(stageLayers, { clipPath: 'circle(150% at 50% 50%)' });
  setTheme(THEMES[0]);

  const intro = gsap.timeline({ delay: 0.15 });
  intro
    .from(split.chars, { yPercent: 120, rotation: () => gsap.utils.random(-10, 10), duration: 1, ease: 'back.out(1.5)', stagger: 0.035 })
    .from('.hero__role-list, .hero__meta', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.4)
    .from('.hero__portrait', { opacity: 0, scale: 1.05, duration: 1.1, ease: 'power3.out' }, 0.25)
    .from('.hero__mark', { opacity: 0, scale: 0.6, duration: 0.8, ease: 'back.out(2)' }, 0.9)
    .set('.hero__title .row', { overflow: 'visible' }); // libère pour les polices à jambages

  // === VIE AU REPOS (idle) ===
  gsap.to('.hero__glow', { xPercent: 16, yPercent: -12, scale: 1.18, duration: 8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.set('.hero__layer', { scale: 1.08 }); // léger débord : le flottement n'expose jamais de bord vide
  gsap.to('.hero__layer', { keyframes: { y: [0, -9, 0, 7, 0], ease: 'none', easeEach: 'sine.inOut' }, duration: 9, repeat: -1, ease: 'none' });
  let roleIdx = 0;
  const cycleRoles = () => { roleIdx = (roleIdx + 1) % roles.length; setRole(roleIdx); };
  let roleTimer = setInterval(cycleRoles, 2200);

  // === Bascule responsive propre (gsap.matchMedia) : ré-évaluée au franchissement du
  //     seuil 900px → plus besoin de recharger (mode responsive devtools, rotation tel). ===
  const mm = gsap.matchMedia();

  // -------- MOBILE : voyage d'univers UNIQUEMENT AU TOUCHER (pas d'auto-cycle) --------
  // Chaque tap sur le portrait dévoile l'univers suivant par une onde circulaire issue
  // du point touché ; fond + lueur + couleurs + police morphent. Animations allégées
  // pour rester fluides (pas de boucle infinie, will-change ciblé, repère masqué coupé).
  mm.add('(max-width: 900px)', () => {
    if (roleTimer) { clearInterval(roleTimer); roleTimer = null; }
    const dots = gsap.utils.toArray('.hero__dot');
    const uniLabel = document.querySelector('.hero__uni-label');
    const hint = document.querySelector('.hero__tap-hint');
    const LABELS = ['Réel', 'Minecraft', 'Crayon', 'Pixel art'];
    // Tailles calibrées mobile (les tailles desktop des THEMES s'effondrent à leur min :
    // ex. Press Start 2P tombait à 1rem → "Spyne1" cassé). La hauteur du titre est figée
    // en CSS, donc changer de police ne déplace plus les éléments en dessous.
    const SIZES_M = ['2.8rem', '2.5rem', '2.3rem', '1.5rem'];
    const applyFontM = (i) => gsap.set('.hero__title', { fontFamily: THEMES[i].font, fontSize: SIZES_M[i], fontWeight: THEMES[i].weight, letterSpacing: THEMES[i].tracking });
    applyFontM(0); // corrige la taille héritée du setTheme desktop
    let idx = 0, busy = false, discovered = false;
    gsap.set(stageLayers, { clipPath: 'circle(150% at 50% 50%)', zIndex: 1 });

    const travel = (next, x = 50, y = 50) => {
      next = (next + stageLayers.length) % stageLayers.length;
      if (next === idx || busy) return; // ignore les taps pendant l'onde → toujours fluide
      busy = true;
      const inc = stageLayers[next], t = THEMES[next];
      // l'univers entrant se dévoile par une onde circulaire issue du point touché
      // will-change posé juste le temps de l'onde puis retiré (mémoire mobile)
      gsap.set(inc, { zIndex: 6, willChange: 'clip-path', clipPath: `circle(0% at ${x}% ${y}%)` });
      gsap.to(inc, {
        clipPath: `circle(150% at ${x}% ${y}%)`, duration: 0.8, ease: 'power2.inOut',
        onComplete: () => { stageLayers.forEach((l, i) => gsap.set(l, { zIndex: i === next ? 5 : 1, willChange: 'auto' })); busy = false; },
      });
      gsap.to('.hero__bg', { backgroundColor: t.bg, duration: 0.8, ease: 'power1.inOut' });
      gsap.to('.hero__glow', { color: t.glow, duration: 0.8, ease: 'power1.inOut' });
      gsap.to(lightTargets, { color: t.fg, duration: 0.8, ease: 'power1.inOut' });
      gsap.to('.hero__title em', { color: t.accent, duration: 0.8, ease: 'power1.inOut' });
      gsap.delayedCall(0.4, () => applyFontM(next)); // police assortie au milieu de l'onde (sans reflow)
      dots.forEach((d, i) => d.classList.toggle('is-on', i === next));
      if (uniLabel) uniLabel.textContent = LABELS[next];
      setRole(Math.min(roles.length - 1, next));
      idx = next;
    };

    const onTap = (e) => {
      const r = portraitBox.getBoundingClientRect();
      travel(idx + 1, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      // L'invite « touche pour voyager » disparaît une fois le geste découvert
      if (!discovered) { discovered = true; if (hint) gsap.to(hint, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: 'power2.in', onComplete: () => hint.remove() }); }
    };
    portraitBox.addEventListener('pointerdown', onTap);

    // Nettoyage si l'on repasse en desktop (matchMedia démonte ce contexte)
    return () => {
      portraitBox.removeEventListener('pointerdown', onTap);
      if (!roleTimer) roleTimer = setInterval(cycleRoles, 2200); // rend le cycle de rôles au desktop
    };
  });

  // -------- DESKTOP : parallax souris + spotlight hover + voyage au SCROLL (pin) --------
  mm.add('(min-width: 901px)', () => {
    let currentImg = 0; // index de l'image actuellement visible (maj au scroll)
    const heroEl = document.querySelector('.hero');
    let onParallax = null, onPeekEnter = null, onPeekMove = null, onPeekLeave = null;
    // Repère de scroll rotatif (créé ici car masqué/inutile sur mobile)
    const markSpin = gsap.to('.hero__mark svg:first-child', { rotation: 360, duration: 16, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });

    // === Parallax souris ===
    if (FINE) {
      const pEls = gsap.utils.toArray('[data-parallax]');
      const qx = pEls.map((el) => gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }));
      const qy = pEls.map((el) => gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }));
      onParallax = (e) => {
        const cx = e.clientX / innerWidth - 0.5;
        const cy = e.clientY / innerHeight - 0.5;
        pEls.forEach((el, i) => { const d = parseFloat(el.dataset.parallax); qx[i](cx * 40 * d); qy[i](cy * 40 * d); });
      };
      heroEl.addEventListener('pointermove', onParallax);
    }

    // === HOVER : spotlight qui révèle aléatoirement un AUTRE univers (jamais celui déjà affiché) ===
    if (FINE) {
      const peek = document.querySelector('.hero__peek');
      const pool = ['/profil.webp', '/profil2.webp', '/profil3.webp', '/profil4.webp'];
      let active = false;
      onPeekEnter = () => {
        let i; do { i = Math.floor(Math.random() * pool.length); } while (i === currentImg);
        peek.style.backgroundImage = `url(${pool[i]})`;
        active = true;
      };
      onPeekMove = (e) => {
        if (!active) return;
        const r = portraitBox.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        gsap.to(peek, { clipPath: `circle(22% at ${x}% ${y}%)`, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      };
      onPeekLeave = () => {
        active = false;
        gsap.to(peek, { clipPath: 'circle(0% at 50% 50%)', duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
      };
      portraitBox.addEventListener('pointerenter', onPeekEnter);
      portraitBox.addEventListener('pointermove', onPeekMove);
      portraitBox.addEventListener('pointerleave', onPeekLeave);
    }

    // === SCROLL : voyage d'univers (révélation + thème + police assortis) ===
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: '+=150%', pin: true, anticipatePin: 1,
        invalidateOnRefresh: true, scrub: 0.4,
        onToggle: (self) => { if (self.isActive && roleTimer) { clearInterval(roleTimer); roleTimer = null; } },
        onUpdate: (self) => {
          if (!roleTimer) setRole(Math.min(roles.length - 1, Math.floor(self.progress * roles.length * 0.999)));
          markSpin.timeScale(1 + Math.abs(self.getVelocity() / 300));
          const pr = self.progress;
          currentImg = pr < 0.2 ? 0 : pr < 0.5 ? 1 : pr < 0.8 ? 2 : 3;
        },
      },
    });
    const reveal = (layer, t, at, d = 0.17) => {
      tl.to(layer, { clipPath: 'circle(0% at 50% 50%)', ease: 'power2.inOut', duration: d }, at)
        .to('.hero__bg', { backgroundColor: t.bg, ease: 'power1.inOut', duration: d }, at)
        .to('.hero__glow', { color: t.glow, ease: 'power1.inOut', duration: d }, at)
        .to(lightTargets, { color: t.fg, ease: 'power1.inOut', duration: d }, at)
        .to('.hero__title em', { color: t.accent, ease: 'power1.inOut', duration: d }, at)
        // changement de POLICE/style synchronisé au milieu de la révélation
        .set('.hero__title', { fontFamily: t.font, fontSize: t.size, fontWeight: t.weight, letterSpacing: t.tracking }, at + d * 0.5);
    };
    reveal(stageLayers[0], THEMES[1], 0.12); // vraie photo → Minecraft
    reveal(stageLayers[1], THEMES[2], 0.42); // → Crayon
    reveal(stageLayers[2], THEMES[3], 0.72); // → Pixel (univers final)
    // Sortie : le texte du hero s'efface (pas de rideau, pour laisser admirer l'entrée du manifeste)
    tl.to('.hero__intro, .hero__mark', { opacity: 0, ease: 'power2.in', duration: 0.12 }, 0.92);

    // Nettoyage si l'on repasse en mobile (le timeline + son ScrollTrigger sont auto-révertés)
    return () => {
      if (onParallax) heroEl.removeEventListener('pointermove', onParallax);
      if (onPeekEnter) {
        portraitBox.removeEventListener('pointerenter', onPeekEnter);
        portraitBox.removeEventListener('pointermove', onPeekMove);
        portraitBox.removeEventListener('pointerleave', onPeekLeave);
      }
    };
  });
}

/* ---------- Fonds qui alternent par section (crossfade animé) ---------- */
function initSectionBackgrounds() {
  const bg = document.getElementById('bg');
  const glow = document.getElementById('bg-glow');
  if (!bg) return;
  const secs = gsap.utils.toArray('[data-bg]');
  let current = null;
  const setTheme = (sec) => {
    if (!sec || sec === current) return;
    current = sec;
    gsap.to(bg, { backgroundColor: sec.dataset.bg, duration: 1, ease: 'power2.out', overwrite: 'auto' });
    if (glow && sec.dataset.glow) gsap.to(glow, { color: sec.dataset.glow, duration: 1, ease: 'power2.out', overwrite: 'auto' });
  };
  // Déterministe : la section qui occupe le centre du viewport impose sa couleur
  const pick = () => {
    const mid = innerHeight / 2;
    let active = secs[0];
    for (const s of secs) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { active = s; break; }
    }
    setTheme(active);
  };
  setTheme(secs[0]);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: pick, onRefresh: pick });
  // dérive douce de la lueur (vie permanente)
  if (!REDUCE) gsap.to(glow, { xPercent: 12, yPercent: -10, scale: 1.15, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // badge circulaire de "À propos" qui tourne (illustre le vide)
  const badge = document.querySelector('.about__badge');
  if (badge && !REDUCE) gsap.to(badge, { rotation: 360, duration: 28, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
}

/* ---------- Page /projets : showcase sites web (cadre navigateur qui défile) ---------- */
function collectImages(p) {
  const imgs = [];
  (p.gallery || []).forEach((s) => (s.images || []).forEach((src) => imgs.push(src)));
  if (p.heroImage) imgs.unshift(p.heroImage);
  return [...new Set(imgs)];
}
function initShowcase() {
  const track = document.getElementById('showcase-track');
  if (!track) return;
  // Config : on peut surcharger titre / images / url par projet
  const SC = {
    crispy: { title: 'Crispy', cat: 'Site Web · Food', year: '2024', client: 'Crispy', role: 'Design & Développement',
      url: 'spynelkouton.me/crispy', desc: "Site de commande pour une enseigne de restauration rapide premium. Interface gourmande, claire et fluide.",
      imgs: ['/visuals/showcase/crispy-full.webp'] },
    'visual-concept-1': { title: 'Vintage', cat: 'Site Web · E-commerce', year: '2026', client: 'Vintage Bénin', role: 'Web Design & Direction Artistique',
      url: 'spynelkouton.me/vintage', desc: "Maquette du site Vintage Bénin : achat-vente de pièces uniques de seconde main. Une direction rétro, colorée et vivante.",
      imgs: ['/visuals/showcase/vintage.webp'] },
  };
  const order = ['crispy', 'arbitra', 'scan360', 'nextgen', 'astro', 'visual-concept-1'];
  const items = order.map((id) => {
    const p = projects.find((x) => x.id === id) || {};
    const o = SC[id] || {};
    return {
      id, title: o.title || p.title, cat: o.cat || `${p.category} · ${p.year}`,
      client: o.client || p.client, role: o.role || p.role, desc: o.desc || p.description,
      url: o.url || `spynelkouton.me/${id}`, imgs: o.imgs || collectImages(p),
    };
  });
  track.innerHTML = items.map((p, i) => `
    <article class="showcase__item">
      <div class="showcase__meta">
        <span class="showcase__num">0${i + 1} / 0${items.length}</span>
        <h3 class="showcase__title">${p.title}</h3>
        <span class="showcase__cat">${p.cat}</span>
        <p class="showcase__desc">${p.desc}</p>
        <div class="showcase__info">
          <div><span class="mono">Client</span><b>${p.client}</b></div>
          <div><span class="mono">Rôle</span><b>${p.role}</b></div>
        </div>
        <a class="btn btn--ghost cursor-target" href="/contact.html">Me contacter <span class="btn__arrow">↗</span></a>
      </div>
      <figure class="browser" data-tilt>
        <div class="browser__bar">
          <span class="browser__dot"></span><span class="browser__dot"></span><span class="browser__dot"></span>
          <span class="browser__url">${p.url}</span>
        </div>
        <div class="browser__screen">
          <div class="browser__page">${p.imgs.map((s) => { const d = IMG_DIMS[s]; const dim = d ? ` width="${d[0]}" height="${d[1]}"` : ''; return `<img src="${s}"${dim} alt="" loading="lazy" decoding="async" />`; }).join('')}</div>
        </div>
      </figure>
    </article>`).join('');

  gsap.matchMedia().add('(min-width: 1px)', () => {
    const triggers = [];
    gsap.utils.toArray('.showcase__item').forEach((item) => {
      const page = item.querySelector('.browser__page');
      const screen = item.querySelector('.browser__screen');
      const tw = gsap.fromTo(page, { y: 0 }, {
        y: () => -(page.scrollHeight - screen.clientHeight), ease: 'none',
        scrollTrigger: { trigger: item, start: 'top top', end: '+=150%', pin: true, scrub: 0.5, invalidateOnRefresh: true },
      });
      triggers.push(tw.scrollTrigger);
    });
    return () => triggers.forEach((t) => t && t.kill());
  });
}

/* ---------- Page /projets : galerie filtrable (Flip) + reveals ---------- */
function groupOf(cat) {
  const c = (cat || '').toLowerCase();
  if (c.includes('web')) return 'web';
  if (c.includes('ui') || c.includes('dashboard') || c.includes('product')) return 'uiux';
  if (c.includes('brand') || c.includes('logo') || c.includes('identity')) return 'branding';
  return 'visuel';
}
function initProjets() {
  const strip = document.getElementById('hgal-strip');
  const section = document.getElementById('hgal');
  const viewport = document.getElementById('hgal-viewport');
  if (!strip || !section || !viewport) return;

  const list = projects.filter((p) => p.id !== 'visual-concept-2');
  const n = list.length;
  const curEl = document.getElementById('hgal-cur');
  const totEl = document.getElementById('hgal-tot');
  const fill = document.getElementById('hgal-fill');
  const dotsWrap = document.getElementById('hgal-dots');
  if (totEl) totEl.textContent = String(n).padStart(2, '0');
  const cntEl = document.getElementById('projets-count');
  if (cntEl) cntEl.textContent = n;

  // ---- Visuels dédiés par projet (dossiers BDE / Halloween / Vintage) ----
  const seq = (dir, count) => Array.from({ length: count }, (_, k) => `/visuals/projets/${dir}/${String(k + 1).padStart(2, '0')}.webp`);
  const SHOTS = {
    'visual-concept-3': seq('bde', 13),     // BDE Epitech
    'exp-lab-1': seq('halloween', 20),      // BDE Halloween
    'visual-concept-1': seq('vintage', 7),  // Vintage
    'shooting-ia': seq('shooting', 11),     // Génération de shooting pour visuel de marque
  };
  const HEROV = { crispy: '/visuals/showcase/crispy2.webp' };
  const shotsFor = (p) => SHOTS[p.id] || collectImages(p);
  const heroFor = (p) => (SHOTS[p.id] && SHOTS[p.id][0]) || HEROV[p.id] || p.heroImage;

  // ---- Lightbox (mobile : tous les visuels du projet) ----
  const lb = document.getElementById('lightbox');
  const lbMedia = document.getElementById('lb-media');
  const lbMeta = document.getElementById('lb-meta');
  const openLB = (p) => {
    if (!lb) return;
    lbMeta.innerHTML = `
      <span class="mono accent">${p.category} · ${p.year}</span>
      <h2>${p.title}</h2>
      <p class="lead">${p.description}</p>
      <div class="lb-info"><div><span class="mono">Client</span><b>${p.client}</b></div><div><span class="mono">Rôle</span><b>${p.role}</b></div></div>
      ${(p.results || []).length ? `<div class="lb-results">${p.results.map((r) => `<div><b>${r.value}</b><span>${r.label}</span></div>`).join('')}</div>` : ''}`;
    lbMedia.innerHTML = shotsFor(p).map((s) => `<img class="lb-img" src="${s}" alt="${p.title}" loading="lazy" />`).join('');
    lb.scrollTop = 0; lb.classList.add('is-open'); document.documentElement.style.overflow = 'hidden';
    // On empile un état d'historique : la flèche « retour » fermera la fenêtre au lieu de quitter la page
    history.pushState({ lb: true }, '');
  };
  const closeLB = (fromPop) => {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); document.documentElement.style.overflow = '';
    // Fermeture via le bouton/Échap : on retire l'état empilé pour garder l'historique propre
    if (!fromPop && history.state && history.state.lb) history.back();
  };
  document.getElementById('lb-close') && document.getElementById('lb-close').addEventListener('click', () => closeLB());
  lb && lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLB(); });
  // Flèche « retour » du navigateur : si la lightbox est ouverte, on la ferme (et on reste sur la galerie)
  window.addEventListener('popstate', () => { if (lb && lb.classList.contains('is-open')) closeLB(true); });

  let current = -1;
  const setCurrent = (i, dots, extra) => {
    i = gsap.utils.clamp(0, n - 1, i);
    if (i === current) return;
    current = i;
    if (curEl) curEl.textContent = String(i + 1).padStart(2, '0');
    dots.forEach((d, di) => d.classList.toggle('is-active', di === i));
    extra && extra(i);
  };

  // Le mobile et le desktop ont un DOM différent : on recharge si on franchit la rupture
  const mqM = window.matchMedia('(max-width: 820px)');
  try { mqM.addEventListener('change', () => window.location.reload()); } catch (e) { /* vieux navigateurs */ }

  // ================= MOBILE : cartes plein écran + scroll-snap natif + lightbox =================
  if (mqM.matches) {
    strip.classList.add('hgal__strip--native');
    strip.innerHTML = list.map((p, i) => `
      <article class="hpanel cursor-target" data-id="${p.id}" data-i="${i}" role="button" tabindex="0" aria-label="${p.title}">
        <div class="hpanel__media"><img src="${heroFor(p)}" alt="${p.title}" loading="${i < 3 ? 'eager' : 'lazy'}" /></div>
        <div class="hpanel__meta">
          <span class="hpanel__num">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span>
          <h3 class="hpanel__title">${p.title}</h3>
          <span class="hpanel__cat">${p.category} · ${p.year}</span>
          <span class="hpanel__see">Voir les visuels <i>↗</i></span>
        </div>
      </article>`).join('');
    const panels = gsap.utils.toArray('.hpanel');
    panels.forEach((pan) => {
      const p = projects.find((x) => x.id === pan.dataset.id);
      const go = () => p && openLB(p);
      pan.addEventListener('click', go);
      pan.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    if (dotsWrap) dotsWrap.innerHTML = list.map((p, i) => `<button class="hgal__dot" data-i="${i}" aria-label="Projet ${i + 1} : ${p.title}"></button>`).join('');
    const dots = dotsWrap ? gsap.utils.toArray('.hgal__dot') : [];
    const mark = (i) => panels.forEach((pan, pi) => pan.classList.toggle('is-current', pi === i));
    const onScroll = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      if (fill) fill.style.transform = `scaleX(${max > 0 ? strip.scrollLeft / max : 0})`;
      const center = strip.scrollLeft + strip.clientWidth / 2;
      let idx = 0, best = Infinity;
      panels.forEach((pan, pi) => { const c = pan.offsetLeft + pan.offsetWidth / 2; const d = Math.abs(c - center); if (d < best) { best = d; idx = pi; } });
      setCurrent(idx, dots, mark);
    };
    strip.addEventListener('scroll', onScroll, { passive: true });
    dots.forEach((d) => d.addEventListener('click', () => {
      const pan = panels[+d.dataset.i];
      strip.scrollTo({ left: pan.offsetLeft + pan.offsetWidth / 2 - strip.clientWidth / 2, behavior: 'smooth' });
    }));
    // Passer / revenir avant la galerie
    const goTo = (y) => (window.__lenis ? window.__lenis.scrollTo(y) : window.scrollTo(0, y));
    const before = document.getElementById('hgal-before');
    const after = document.getElementById('hgal-after');
    before && before.addEventListener('click', () => goTo(Math.max(0, section.offsetTop - 8)));
    after && after.addEventListener('click', () => goTo(section.offsetTop + section.offsetHeight + 8));
    onScroll();
    return;
  }

  // ================= DESKTOP : chapitres (infos + visuels collés) en ligne horizontale =================
  strip.innerHTML = list.map((p, i) => {
    const shots = shotsFor(p).map((src, j) => {
      const d = IMG_DIMS[src];
      const dim = d ? ` width="${d[0]}" height="${d[1]}"` : '';
      return `<div class="hp-shot"><img src="${src}"${dim} alt="${p.title} — visuel ${j + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" /></div>`;
    }).join('');
    return `
      <section class="hp" id="proj-${i}" data-i="${i}" aria-label="${p.title}">
        <div class="hp-info">
          <span class="hp-info__num">${String(i + 1).padStart(2, '0')} <i>/</i> ${String(n).padStart(2, '0')}</span>
          <h3 class="hp-info__title">${p.title}</h3>
          <span class="hp-info__cat">${p.category} · ${p.year}</span>
          <p class="hp-info__desc">${p.description}</p>
          <div class="hp-info__meta">
            <div><span class="mono">Client</span><b>${p.client}</b></div>
            <div><span class="mono">Rôle</span><b>${p.role}</b></div>
          </div>
        </div>
        <div class="hp-shots">${shots}</div>
      </section>`;
  }).join('');
  const chapters = gsap.utils.toArray('.hp');

  if (dotsWrap) dotsWrap.innerHTML = list.map((p, i) =>
    `<button class="hgal__dot" data-i="${i}" aria-label="${i + 1}. ${p.title}"><span class="hgal__dot-label">${p.title}</span></button>`).join('');
  const dots = dotsWrap ? gsap.utils.toArray('.hgal__dot') : [];

  if (REDUCE) { viewport.style.overflowX = 'auto'; return; } // sans animation : défilement horizontal natif

  let offs = [], maxX = 1;
  const calc = () => { maxX = Math.max(1, strip.scrollWidth - window.innerWidth); offs = chapters.map((c) => c.offsetLeft); };
  calc();
  const idxFromX = (x) => {
    const probe = x + window.innerWidth * 0.32;
    let idx = 0;
    for (let k = 0; k < offs.length; k++) { if (offs[k] <= probe) idx = k; else break; }
    return idx;
  };
  const tween = gsap.to(strip, {
    x: () => -(strip.scrollWidth - window.innerWidth), ease: 'none',
    scrollTrigger: {
      trigger: viewport, start: 'top top',
      end: () => `+=${Math.max(1, strip.scrollWidth - window.innerWidth)}`,
      pin: viewport, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
      onRefresh: calc,
      onUpdate: (self) => {
        if (fill) fill.style.transform = `scaleX(${self.progress})`;
        setCurrent(idxFromX(self.progress * maxX), dots);
      },
    },
  });
  const st = tween.scrollTrigger;
  dots.forEach((d) => d.addEventListener('click', () => {
    const target = gsap.utils.clamp(0, 1, (offs[+d.dataset.i] - window.innerWidth * 0.06) / maxX);
    const y = st.start + target * (st.end - st.start);
    window.__lenis ? window.__lenis.scrollTo(y) : window.scrollTo(0, y);
  }));
  setCurrent(0, dots);

  // Passer la galerie (→ après) ou revenir avant, en un clic
  const goTo = (y) => (window.__lenis ? window.__lenis.scrollTo(y) : window.scrollTo(0, y));
  const before = document.getElementById('hgal-before');
  const after = document.getElementById('hgal-after');
  before && before.addEventListener('click', () => goTo(Math.max(0, st.start - 4)));
  after && after.addEventListener('click', () => goTo(st.end + 4));

  // La largeur de chaque visuel est réservée via width/height (IMG_DIMS) → scrollWidth
  // correct dès le départ : pas de recalcul en plein scroll, donc pas de saut.
  // Un seul refresh après chargement des polices (le titre peut changer la hauteur).
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- Moodshot "la ville dort" : ambiance nocturne vivante en continu ---------- */
function initMoodshot() {
  const sec = document.querySelector('.moodshot');
  if (!sec || REDUCE) return;
  const img = sec.querySelector('.moodshot__img');
  // Flottement doux de la fenêtre
  if (img) gsap.to(img, { y: -14, duration: 5.2, ease: 'sine.inOut', repeat: -1, yoyo: true });

  // ---- Pluie en canvas : 3 plans de profondeur (perspective) + brises de vent ----
  const canvas = document.createElement('canvas');
  canvas.className = 'moodshot__rain';
  canvas.setAttribute('aria-hidden', 'true');
  sec.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  const resize = () => {
    const r = sec.getBoundingClientRect();
    W = r.width; H = Math.max(r.height, sec.offsetHeight, sec.scrollHeight);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
  window.addEventListener('load', resize);
  if (document.fonts) document.fonts.ready.then(resize);
  if (img) img.addEventListener('load', resize); // la fenêtre (lazy) agrandit la section en chargeant
  gsap.delayedCall(0.6, resize);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const COUNT = Math.round(gsap.utils.clamp(120, 250, W / 6.5));
  const drops = [];
  for (let i = 0; i < COUNT; i++) {
    const depth = Math.random();           // 0 = loin (lent/pâle/fin), 1 = près (rapide/net/épais)
    const speed = 300 + depth * 250;       // écart faible → angles cohérents, un peu plus lent
    drops.push({ x: rnd(-0.2 * W, 1.2 * W), y: rnd(-H, H), depth, speed,
      len: speed * 0.05, thick: 0.5 + depth * 1.1, alpha: 0.07 + depth * 0.2 });
  }

  let wind = 0, gust = 0, t = 0, last = 0, raf = 0, running = false;
  const frame = (now) => {
    if (!running) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; t += dt;
    gust += (0 - gust) * Math.min(1, dt / 1.6); // la rafale retombe en ~1.6 s
    // Brise douce + rafale : le MÊME vent pour toutes les gouttes → angle cohérent
    wind = 18 + Math.sin(t * 0.4) * 15 + Math.sin(t * 0.11) * 22 + gust;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    for (const d of drops) {
      const vx = wind * (0.85 + d.depth * 0.3); // vent quasi uniforme + légère parallaxe de profondeur
      const vy = d.speed;
      d.x += vx * dt; d.y += vy * dt;
      if (d.y > H + d.len) { d.y = rnd(-0.4 * H, -10); d.x = rnd(-0.2 * W, 1.2 * W); }
      if (d.x > 1.25 * W) d.x = -0.2 * W; else if (d.x < -0.25 * W) d.x = 1.2 * W;
      const m = d.len / Math.hypot(vx, vy); // traînée orientée selon la vitesse (motion blur)
      ctx.strokeStyle = `rgba(190,206,228,${d.alpha})`;
      ctx.lineWidth = d.thick;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - vx * m, d.y - vy * m);
      ctx.stroke();
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  // ---- Éclairs (qu'on ne voit pas) : la scène flashe, suivie d'une rafale (le « tonnerre ») ----
  const flash = document.createElement('div');
  flash.className = 'moodshot__flash';
  flash.setAttribute('aria-hidden', 'true');
  sec.appendChild(flash);
  const blast = (p = 1) => { gust = rnd(120, 300) * p * (Math.random() < 0.5 ? -1 : 1); }; // rafale (force ∝ intensité)

  // ---- Le GRONDEMENT : secousse organique de la scène, jamais identique. `power` 0..1
  //      module amplitude, durée, nombre de saccades → de lointain/doux à proche/violent. ----
  const rumble = (power) => {
    const amp = 2 + power * 11;            // 2px (lointain) → ~13px (juste au-dessus)
    const dur = 0.55 + power * 1.0;        // un orage proche « roule » plus longtemps
    const n = Math.round(rnd(5, 9));       // nombre de saccades variable
    const xs = [0], ys = [0], rots = [0];
    for (let i = 1; i <= n; i++) {
      const decay = (1 - i / (n + 1)) ** 1.4;   // l'amplitude retombe progressivement
      xs.push(rnd(-amp, amp) * decay);
      ys.push(rnd(-amp, amp) * 0.6 * decay);
      rots.push(rnd(-amp, amp) * 0.05 * decay); // micro-rotation pour le réalisme
    }
    xs.push(0); ys.push(0); rots.push(0);
    gsap.fromTo('.moodshot__inner', { x: 0, y: 0, rotation: 0 },
      { keyframes: { x: xs, y: ys, rotation: rots }, duration: dur, ease: 'power2.out', overwrite: true });
    // un orage proche déclenche parfois un second roulement (tonnerre qui « roule »)
    if (power > 0.6 && Math.random() < 0.5) gsap.delayedCall(rnd(0.35, 0.7), () => rumble(power * rnd(0.3, 0.55)));
  };

  // ---- Éclair + grondement : `power` (distance de l'orage) fait varier TOUT à chaque fois :
  //      éclat de l'éclair, délai avant le grondement, et force de la secousse. ----
  const strike = (power) => {
    gsap.timeline()
      .set(flash, { opacity: 0 })
      .to(flash, { opacity: 0.25 + power * 0.5, duration: 0.05, ease: 'none' })
      .to(flash, { opacity: 0.06, duration: 0.09 })
      .to(flash, { opacity: 0.35 + power * 0.6, duration: 0.05 }) // 2e coup, plus fort
      .to(flash, { opacity: 0, duration: 0.45 + power * 0.3, ease: 'power2.out' });
    // proche = grondement quasi immédiat et fort ; lointain = tardif et doux (la lumière devance le son)
    const delay = 0.12 + (1 - power) * 0.95;
    gsap.delayedCall(delay, () => { blast(power); rumble(power); });
  };
  const lightning = () => {
    if (running) strike(rnd(0.25, 0.9)); // intensité aléatoire → jamais statique
    gsap.delayedCall(rnd(7, 18), lightning);
  };
  gsap.delayedCall(rnd(4, 9), lightning);

  // ---- PREMIER coup de tonnerre : à l'arrivée sur la section, un éclair PROCHE et puissant.
  //      Une seule fois. Aucun son, tout est visuel. ----
  ScrollTrigger.create({ trigger: sec, start: 'top 62%', once: true, onEnter: () => strike(rnd(0.85, 1)) });

  // ---- Rafales aléatoires indépendantes (le vent qui « passe » fort) ----
  const scheduleGust = () => { if (running) blast(); gsap.delayedCall(rnd(5, 13), scheduleGust); };
  gsap.delayedCall(rnd(3, 7), scheduleGust);

  // Pause hors écran (perf)
  new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { resize(); start(); } else stop(); }), { threshold: 0 }).observe(sec);
}

/* ---------- Vidéo « scrubbée » au scroll : la lecture suit la progression (avant/arrière) ---------- */
function initImageZoom() {
  const sec = document.querySelector('.zoom');
  const v = sec && sec.querySelector('.zoom__media');
  if (!sec || !v) return;

  // Sur téléphone : section retirée → on supprime l'élément (évite tout chargement vidéo) et on n'initialise rien
  if (window.matchMedia('(max-width: 900px)').matches) { sec.remove(); return; }

  const fade = sec.querySelector('.zoom__fade');
  v.preload = 'auto'; // préchargement activé seulement sur desktop (le HTML reste en preload=none)
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.pause();
  // Amorce le décodage/buffer pour que le seek soit immédiat (play/pause muet, autorisé)
  const prime = () => { const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => {}); };
  prime();

  let dur = 0;
  const setDur = () => { dur = v.duration || 0; };
  if (v.readyState >= 1) setDur(); else v.addEventListener('loadedmetadata', setDur, { once: true });

  if (REDUCE) return;

  // currentTime piloté par la progression du scroll dans la section (sticky → reste à l'écran).
  // Pas de pin (le sticky CSS suffit) → évite tout doublon de section.
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (!dur) { setDur(); return; }
      const t = Math.min(dur - 0.04, Math.max(0, self.progress * dur));
      // ne re-seek que si l'écart dépasse ~1 frame (évite de saturer le décodeur)
      if (Math.abs(v.currentTime - t) > 0.033) { try { v.currentTime = t; } catch (_) { /* seek en cours */ } }
      // Fondu final court (7 derniers % du scroll) → on enchaîne vite sur la section suivante
      if (fade) fade.style.opacity = gsap.utils.clamp(0, 1, (self.progress - 0.93) / 0.07);
    },
  });

  // Parallaxe des textes : le titre s'élève, le label descend → profondeur contre la scène
  const title = sec.querySelector('.zoom__title');
  const label = sec.querySelector('.zoom__label');
  const pxScroll = { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true };
  if (title) gsap.fromTo(title, { yPercent: 60 }, { yPercent: -70, ease: 'none', scrollTrigger: pxScroll });
  if (label) gsap.fromTo(label, { yPercent: -40 }, { yPercent: 50, ease: 'none', scrollTrigger: pxScroll });
}

/* ---------- Médias encadrés (GIFs) : reveal clip + parallaxe interne + tilt ---------- */
function initFeatureMedia() {
  if (REDUCE) return;
  gsap.utils.toArray('.feature__media').forEach((fr) => {
    gsap.from(fr, {
      clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: fr, start: 'top 82%' },
    });
    const inner = fr.querySelector('.feature__media-inner');
    if (inner) gsap.fromTo(inner, { yPercent: -7 }, {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: fr, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  // Tilt 3D au survol
  if (FINE) gsap.utils.toArray('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: px * 9, rotateX: -py * 9, duration: 0.5, ease: 'power3.out', transformPerspective: 900 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' }));
  });
  // Reveal de la fenêtre
  const win = document.querySelector('.moodshot__img');
  if (win) gsap.from(win, {
    opacity: 0, scale: 1.06, duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: '.moodshot', start: 'top 75%' },
  });
}

/* ---------- ENCRE VIVANTE : une signature animée par page ---------- */
function initInkLife() {
  const win = document.querySelector('.projets__window'); // Projets
  if (!win) return;
  const shape = win.querySelector('.projets__window-shape');
  const bubble = win.querySelector('.projets__bubble');
  const bubbleText = win.querySelector('.projets__bubble-text');
  const GIF_DURATION = 3.9;  // s — une boucle de fleche-verte
  const SWAP = 4.6;          // s entre deux messages
  // Messages de provocation (reverse psychology) qui défilent tant qu'on n'a pas cliqué
  const MSGS = [
    'Scroll, ne me clique pas',
    'Surtout, ne clique pas ici',
    'Y\'a rien à voir, continue',
    'T\'es sûr de toi, là ?',
    'Bon… clique, juste pour voir',
    'Je te défie de me cliquer',
    'Non non, ne touche pas à ça',
  ];
  let idx = 0, cycle, freeze, wiggle, playing = false;

  const setMsg = (i) => { if (bubbleText) bubbleText.textContent = MSGS[i % MSGS.length]; };
  // La bulle « pop » avec une petite rotation → du caractère
  const popBubble = () => gsap.fromTo(bubble,
    { opacity: 0, y: 7, scale: 0.82, rotation: -4 },
    { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.42, ease: 'back.out(2.2)' });
  const nextMsg = () => {
    idx++;
    gsap.to(bubble, { opacity: 0, y: 5, scale: 0.9, duration: 0.22, ease: 'power2.in', onComplete: () => { setMsg(idx); popBubble(); } });
    cycle = gsap.delayedCall(SWAP, nextMsg);
  };
  const startProvoking = () => {
    playing = false;
    setMsg(idx);
    gsap.set(bubble, { display: 'block' });
    popBubble();
    cycle = gsap.delayedCall(SWAP, nextMsg);
    // frétillement permanent → la fenêtre a l'air vivante, ça appelle au clic
    if (shape) wiggle = gsap.to(shape, { rotation: 2.5, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 78%' });
  };
  const stopProvoking = () => {
    if (cycle) cycle.kill();
    if (wiggle) { wiggle.kill(); gsap.to(shape, { rotation: 0, duration: 0.25 }); }
    gsap.to(bubble, { opacity: 0, y: 5, scale: 0.9, duration: 0.22, onComplete: () => gsap.set(bubble, { display: 'none' }) });
  };

  // Clic : petit punch satisfaisant, le gif joue UNE fois (rejoué du début), fige, puis ça reprend.
  const play = () => {
    if (!shape || playing) return; // on ignore les clics pendant la lecture
    playing = true;
    stopProvoking();
    gsap.fromTo(win, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.55)' });
    if (freeze) freeze.kill();
    const g = `url("/GIF/fleche-verte.gif?t=${Date.now()}")`;
    shape.style.webkitMaskImage = g; shape.style.maskImage = g;
    freeze = gsap.delayedCall(GIF_DURATION, () => {
      const s = 'url("/fenetre-still.png")';
      shape.style.webkitMaskImage = s; shape.style.maskImage = s; // fige
      startProvoking(); // les provocations reprennent
    });
  };
  win.addEventListener('click', play);
  win.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });

  if (REDUCE) { gsap.set(win, { opacity: 1, scale: 1 }); setMsg(0); gsap.set(bubble, { opacity: 1 }); return; }

  gsap.fromTo(win,
    { opacity: 0, scale: 0.7 },
    { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)', delay: 0.5, onComplete: startProvoking });
}

/* ---------- Footer : vague qui rebondit élastiquement à l'arrivée (doc2) ---------- */
/* ---------- Déco : illustration du footer + chien qui court le long de la navbar ---------- */
function initDecor() {
  // Chien qui court le long de la ligne verte du footer (va-et-vient, comme à l'origine)
  const wave = document.querySelector('.footer__wave');
  if (wave && !wave.querySelector('.footer__pet')) {
    const pet = document.createElement('img');
    pet.className = 'footer__pet'; pet.src = '/pet.webp'; pet.alt = '';
    pet.setAttribute('aria-hidden', 'true');
    wave.appendChild(pet);
    if (!REDUCE) {
      const PETW = 74; // largeur approx (hauteur 54 × 4/3)
      const svg = wave.querySelector('svg');
      let started = false;
      const run = () => {
        if (started || !svg) return;
        started = true;
        const sr = svg.getBoundingClientRect(), wr = wave.getBoundingClientRect();
        const lineL = sr.left - wr.left;          // début exact de la ligne (relatif à la vague)
        const lineR = lineL + sr.width - PETW;    // fin exacte (le chien reste dessus)
        gsap.timeline({ repeat: -1 })
          .set(pet, { x: lineL, scaleX: 1 })
          .to(pet, { x: lineR, duration: 26, ease: 'none' })   // → vers la droite, face à droite
          .set(pet, { scaleX: -1 })
          .to(pet, { x: lineL, duration: 26, ease: 'none' });  // ← vers la gauche, face à gauche
      };
      new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) run(); }), { threshold: 0.1 }).observe(wave);
    }
  }
}

function initFooterWave() {
  const path = document.querySelector('#footer-wave-path');
  if (!path || REDUCE) return;
  const flat = 'M0 30 Q 120 30 240 30 Q 360 30 480 30 Q 600 30 720 30 Q 840 30 960 30 Q 1080 30 1200 30 Q 1320 30 1440 30';
  const wave = 'M0 30 Q 120 -14 240 30 Q 360 74 480 30 Q 600 -14 720 30 Q 840 74 960 30 Q 1080 -14 1200 30 Q 1320 74 1440 30';
  ScrollTrigger.create({
    trigger: '.footer', start: 'top bottom', toggleActions: 'play none none reverse',
    onEnter: (self) => {
      const variation = Math.min(0.6, Math.abs(self.getVelocity()) / 12000);
      gsap.fromTo(path, { morphSVG: wave },
        { duration: 1.6, morphSVG: flat, ease: `elastic.out(${1 + variation}, 0.4)`, overwrite: true });
    },
  });
}

/* ---------- Navbar : se cache au scroll bas, réapparaît au scroll haut ---------- */
function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  if (REDUCE) return;
  const show = gsap.from(nav, { yPercent: -120, paused: true, duration: 0.3, ease: 'power2.out' }).progress(1);
  ScrollTrigger.create({
    start: 'top top', end: 'max',
    onUpdate: (self) => { self.direction === -1 || self.scroll() < 80 ? show.play() : show.reverse(); },
  });
}

/* ---------- Reveals SplitText par lignes (titres de sections) ---------- */
function initSplitReveals() {
  if (REDUCE) { gsap.set('[data-split]', { opacity: 1 }); return; }
  document.fonts.ready.then(() => {
    gsap.utils.toArray('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'words,lines', mask: 'lines', autoSplit: true,
        onSplit: (inst) => gsap.from(inst.lines, {
          yPercent: 110, stagger: 0.1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        }),
      });
    });
  });
}

/* ---------- Particules de clic GLOBALES : éclatent partout où on clique ---------- */
function initClickParticles() {
  if (REDUCE) return;
  // Pas de simulation physique à chaque tap sur mobile/tactile (jank, menu qui rame)
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:0;top:0;z-index:9998;pointer-events:none;';
  document.body.appendChild(container);
  const burst = (cx, cy) => {
    gsap.set(container, { x: cx, y: cy });
    const n = 14;
    for (let i = 0; i < n; i++) {
      const dot = document.createElement('div');
      const size = gsap.utils.random(4, 10);
      dot.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:var(--accent);`;
      container.appendChild(dot);
      gsap.set(dot, { xPercent: -50, yPercent: -50 });
      gsap.to(dot, {
        physics2D: { angle: gsap.utils.random(0, 360), velocity: gsap.utils.random(110, 320), gravity: 460 },
        duration: 0.9 + Math.random() * 0.7, onComplete: () => dot.remove(),
      });
      gsap.to(dot, { opacity: 0, duration: 0.3, delay: 0.55 });
    }
  };
  // Partout sur le site, au clic
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return; // clic gauche uniquement
    burst(e.clientX, e.clientY);
  }, { passive: true });
}

/* ---------- Projets phares : bento qui s'ouvre en plein écran via Flip (doc1) ---------- */
let workFlipCtx;
function initWorkBento() {
  const gallery = document.getElementById('gallery-work');
  if (!gallery || REDUCE) return;
  const items = gallery.querySelectorAll('.gallery__item');
  // Desktop uniquement : l'expansion plein écran via Flip (chaotique en mobile)
  gsap.matchMedia().add('(min-width: 769px)', () => {
    const build = () => {
      workFlipCtx && workFlipCtx.revert();
      gallery.classList.remove('gallery--final');
      workFlipCtx = gsap.context(() => {
        gallery.classList.add('gallery--final');
        const state = Flip.getState(items);
        gallery.classList.remove('gallery--final');
        const flip = Flip.to(state, { simple: true, ease: 'expoScale(1, 5)' });
        gsap.timeline({
          scrollTrigger: { trigger: gallery, start: 'center center', end: '+=120%', scrub: true, pin: gallery.parentNode },
        }).add(flip);
        return () => gsap.set(items, { clearProps: 'all' });
      });
    };
    build();
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 200); };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); workFlipCtx && workFlipCtx.revert(); };
  });
}

/* ---------- Reveal générique au scroll ---------- */
function initReveals() {
  if (REDUCE) { gsap.set('.reveal-up', { opacity: 1, y: 0 }); return; }
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
  // Cartes projet
  gsap.utils.toArray('.work-card').forEach((card) => {
    gsap.from(card, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 82%' } });
  });
}

/* ---------- Compteurs ---------- */
function initCounters() {
  gsap.utils.toArray('.stat__num').forEach((el) => {
    const target = +el.dataset.target || 0;
    const prefix = el.dataset.prefix || '';
    if (REDUCE) { el.textContent = prefix + target; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = prefix + Math.round(obj.v); },
    });
  });
}

/* ---------- Page /about : accordéon expertises (une ouverte à la fois) ---------- */
/* ---------- À propos : portrait avec le hover du hero (spotlight qui révèle un univers, sans voyage) ---------- */
function initAboutPortrait() {
  const box = document.querySelector('.about-portrait');
  if (!box || !FINE) return;
  const peek = box.querySelector('.about__peek');
  if (!peek) return;
  const pool = ['/profil2.webp', '/profil3.webp', '/profil4.webp']; // univers (Minecraft / Crayon / Pixel)
  let active = false, last = -1;
  box.addEventListener('pointerenter', () => {
    let idx; do { idx = Math.floor(Math.random() * pool.length); } while (idx === last && pool.length > 1);
    last = idx;
    peek.style.backgroundImage = `url(${pool[idx]})`;
    active = true;
  });
  box.addEventListener('pointermove', (e) => {
    if (!active) return;
    const r = box.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    gsap.to(peek, { clipPath: `circle(26% at ${x}% ${y}%)`, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  });
  box.addEventListener('pointerleave', () => {
    active = false;
    gsap.to(peek, { clipPath: 'circle(0% at 50% 50%)', duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
  });
}

function initAbout() {
  initAboutPortrait();
  const items = gsap.utils.toArray('.exp__item');
  if (!items.length) return;
  items.forEach((item) => {
    item.querySelector('.exp__head').addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((i) => i.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
    });
  });
}

/* ---------- Page /contact : horloge Cotonou live + envoi AJAX + bouton Send→Sent (doc11) ---------- */
function initContact() {
  const hmEl = document.getElementById('cotonou-hm');
  if (hmEl) {
    const TZ = 'Africa/Lagos'; // Cotonou (GMT+1)
    const secEl = document.getElementById('cotonou-sec');
    const dateEl = document.getElementById('cotonou-date');
    const card = document.getElementById('clock');
    const hmFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
    const sFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, second: '2-digit' });
    const dFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
    const hFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', hour12: false });
    const tick = () => {
      const now = new Date();
      hmEl.textContent = hmFmt.format(now);
      if (secEl) secEl.textContent = sFmt.format(now).padStart(2, '0');
      if (dateEl) dateEl.textContent = dFmt.format(now);
      if (card) {
        const h = parseInt(hFmt.format(now), 10) % 24;
        const day = h >= 6 && h < 18;
        card.classList.toggle('is-day', day);
        card.classList.toggle('is-night', !day);
      }
    };
    tick(); setInterval(tick, 1000);
  }
  const form = document.getElementById('contact-form');
  if (!form) return;
  const btn = form.querySelector('.form__submit');
  const label = btn.querySelector('.btn__label') || btn;
  const status = document.getElementById('form-status');

  // ---- Overlay d'envoi : avion en papier qui s'envole → check « Message envoyé » ----
  const ov = document.getElementById('send-ov');
  const ovCard = ov && ov.querySelector('.send-ov__card');
  const plane = ov && ov.querySelector('.send-ov__plane');
  const check = ov && ov.querySelector('.send-ov__check');
  const ovTitle = ov && ov.querySelector('.send-ov__title');
  const ovSub = ov && ov.querySelector('.send-ov__sub');
  const trails = ov ? ov.querySelectorAll('.send-ov__trail') : [];
  const ckRing = ov && ov.querySelector('.ck-ring');
  const ckTick = ov && ov.querySelector('.ck-tick');
  let procTL;

  const closeOverlay = () => {
    if (!ov) return;
    if (procTL) procTL.kill();
    ov.classList.remove('is-on', 'is-error'); ov.setAttribute('aria-hidden', 'true'); // visibilité = CSS
    if (window.__lenis) window.__lenis.start();
  };
  if (ov) {
    const closeBtn = document.getElementById('send-ov-close');
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
    ov.addEventListener('click', (e) => { if (e.target === ov) closeOverlay(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('is-on')) closeOverlay(); });
  }

  const openOverlay = () => {
    if (!ov) return;
    ov.classList.remove('is-error'); ov.classList.add('is-on'); ov.setAttribute('aria-hidden', 'false');
    if (window.__lenis) window.__lenis.stop();
    ovTitle.textContent = 'Envoi…'; ovSub.textContent = "Ton message s'envole vers moi.";
    gsap.set(check, { autoAlpha: 0 });
    gsap.set(plane, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1 });
    gsap.set(trails, { autoAlpha: 0, x: 0, scaleX: 1 });
    if (REDUCE) { gsap.set(ovCard, { autoAlpha: 1, scale: 1, y: 0 }); return; } // l'overlay est visible via CSS (.is-on)
    gsap.fromTo(ovCard, { autoAlpha: 0, scale: 0.9, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)' });
    procTL = gsap.timeline({ repeat: -1, yoyo: true }).to(plane, { y: -6, rotation: -4, duration: 0.7, ease: 'sine.inOut' });
  };

  const successOverlay = () => {
    if (!ov) return;
    if (procTL) procTL.kill();
    if (REDUCE) {
      ovTitle.textContent = 'Message envoyé !'; ovSub.textContent = 'Je te réponds très vite.';
      gsap.set(plane, { autoAlpha: 0 }); gsap.set(check, { autoAlpha: 1 });
      gsap.delayedCall(2.6, closeOverlay); return;
    }
    gsap.timeline()
      .to(trails, { autoAlpha: 1, scaleX: 1.7, x: -38, duration: 0.28, stagger: 0.05, ease: 'power2.out' })
      .to(plane, { x: 190, y: -155, rotation: 26, scale: 0.7, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0.08)
      .to(trails, { autoAlpha: 0, x: -100, duration: 0.35, ease: 'power2.in' }, '<0.12')
      .add(() => { ovTitle.textContent = 'Message envoyé !'; ovSub.textContent = 'Je te réponds très vite.'; })
      .set(check, { autoAlpha: 1 })
      .fromTo(check, { scale: 0.5 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, '<')
      .fromTo(ckRing, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: 'power2.out' }, '<')
      .fromTo(ckTick, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.32, ease: 'power2.out' }, '-=0.18')
      .fromTo([ovTitle, ovSub], { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.08, ease: 'power3.out' }, '-=0.35')
      .to(ovCard, { keyframes: { scale: [1, 1.03, 1] }, duration: 0.45, ease: 'sine.inOut' }, '<');
    gsap.delayedCall(5, () => { if (ov.classList.contains('is-on') && !ov.classList.contains('is-error')) closeOverlay(); });
  };

  const errorOverlay = () => {
    if (!ov) return;
    if (procTL) procTL.kill();
    ov.classList.add('is-error');
    ovTitle.textContent = 'Oups…'; ovSub.textContent = 'Une erreur est survenue. Écris-moi à kspynel@gmail.com.';
    gsap.to(plane, { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 0.3 });
    gsap.fromTo(ovCard, { x: -9 }, { x: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    btn.disabled = true; status.textContent = '';
    if (!REDUCE) gsap.to(label, { duration: 0.4, text: 'Envoi...', ease: 'none' }); else label.textContent = 'Envoi...';
    openOverlay();
    const t0 = performance.now();
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      const wait = 900 - (performance.now() - t0);     // minimum d'« envoi » pour que ce soit satisfaisant
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      label.textContent = 'Envoyé ✓'; btn.classList.add('is-sent'); btn.disabled = false;
      status.textContent = 'Merci, je te réponds très vite.';
      form.reset();
      successOverlay();
    } catch {
      label.textContent = 'Réessayer'; btn.disabled = false;
      status.textContent = 'Oups, une erreur est survenue. Écris-moi directement à kspynel@gmail.com.';
      errorOverlay();
    }
  });
}

/* ---------- Transitions de page : rideau MorphSVG + cercle-vert (loader universel) ---------- */
function initPageTransition() {
  const overlay = document.getElementById('transition');
  const path = document.getElementById('transition-path');
  const logo = document.getElementById('transition-logo');
  if (!overlay || !path) return;
  const html = document.documentElement;
  const covered = 'M0 0 H100 V100 Q50 122 0 100 Z'; // couvre tout, bord bas convexe
  const open = 'M0 0 H100 V0 Q50 0 0 0 Z';           // retiré en haut

  // Plus de logotype « kspynel. » : on le retire au profit du seul cercle-vert
  if (logo) gsap.set(logo, { display: 'none' });
  // Loader cercle-vert : présent dans le HTML (accueil) ou créé à la volée (autres pages)
  let loader = document.getElementById('transition-loader');
  if (!loader) {
    loader = document.createElement('div');   // div masqué (recoloré en CSS), pas une <img>
    loader.id = 'transition-loader';
    loader.setAttribute('aria-hidden', 'true');
    overlay.appendChild(loader);
  }

  // bfcache (retour arrière mobile) : on rouvre le rideau dès la réapparition.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    html.classList.remove('is-loading', 'is-transitioning');
    gsap.set(overlay, { visibility: 'hidden' });
    gsap.set(loader, { opacity: 0 });
    gsap.set(path, { attr: { d: open } });
  });

  // ENTER : le cercle-vert respire au centre, puis le rideau se retire.
  if (REDUCE) { overlay.style.visibility = 'hidden'; gsap.set(loader, { opacity: 0 }); }
  else {
    gsap.set(path, { attr: { d: covered } });
    html.classList.add('is-transitioning'); // masque le curseur custom le temps du chargement
    gsap.timeline({ onComplete: () => html.classList.remove('is-transitioning') })
      .set(loader, { opacity: 0, scale: 0.45, transformOrigin: '50% 50%' })
      .to(loader, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)' })
      .to(loader, { scale: 1.08, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }) // respiration
      .to(loader, { opacity: 0, scale: 0.8, duration: 0.35, ease: 'power2.in' }, '+=0.05')
      .to(path, { duration: 0.8, ease: 'power4.inOut', morphSVG: open }, '-=0.18')
      .set(overlay, { visibility: 'hidden' });
  }

  // EXIT : au clic d'un lien interne, le rideau se referme (cercle-vert) puis navigue
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (a.target === '_blank' || a.hasAttribute('onclick')) return;
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (REDUCE) { window.location = href; return; }
      html.classList.add('is-transitioning');
      overlay.style.visibility = 'visible';
      gsap.timeline({ onComplete: () => { window.location = href; } })
        .set(path, { attr: { d: open } })
        .set(loader, { opacity: 0, scale: 0.5, transformOrigin: '50% 50%' })
        .to(path, { duration: 0.55, ease: 'power4.inOut', morphSVG: covered })
        .to(loader, { opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.6)' }, '-=0.22');
    });
  });
}

/* ---------- Menu plein écran (doc19) : panneaux en cascade, burger→X, interruptible ---------- */
function initMenu() {
  const burger = document.getElementById('nav-burger');
  const menu = document.getElementById('menu');
  if (!burger || !menu) return;
  const panels = menu.querySelectorAll('.menu__panel');
  const links = menu.querySelectorAll('.menu__list a');
  const [t, m, bot] = burger.querySelectorAll('span');

  gsap.set(panels, { xPercent: 120 });
  gsap.set(links, { opacity: 0, x: -24 });

  const tl = gsap.timeline({
    paused: true,
    onReverseComplete: () => { menu.style.visibility = 'hidden'; menu.style.pointerEvents = 'none'; },
  })
    .set(menu, { visibility: 'visible', pointerEvents: 'auto' })
    .to(panels, { xPercent: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0)
    .to(links, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 }, 0.22)
    .to(t, { rotate: 45, y: 7, duration: 0.3, ease: 'power2.inOut' }, 0)
    .to(m, { opacity: 0, duration: 0.15 }, 0)
    .to(bot, { rotate: -45, y: -7, duration: 0.3, ease: 'power2.inOut' }, 0);

  let open = false;
  const toggle = (force) => {
    open = force !== undefined ? force : !open;
    burger.setAttribute('aria-expanded', open);
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    open ? tl.timeScale(1).play() : tl.timeScale(1.7).reverse();
  };
  burger.addEventListener('click', () => toggle());
  links.forEach((a) => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) toggle(false); });
}

/* ---------- HMR : rechargement complet à chaque modif (cette page GSAP ne supporte pas le hot-patch partiel) ---------- */
if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}
