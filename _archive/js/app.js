import './redesign.css';
import './index-living.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { projects } from './projects.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = window.matchMedia('(pointer: fine)').matches;
const PROJECT_ROUTE = [
  'visual-concept-1', 'arbitra', 'scan360', 'snaki', 'crispy', 'nextgen', 'astro',
  'shooting-ia', 'visual-concept-2', 'visual-concept-3', 'logo-arbitrachain',
  'logo-ilot-foncier', 'future-studio', 'zitawi', 'feller', 'exp-lab-2',
  'design-lab', 'exp-lab-1',
];

function sortProjectsByRoute(list) {
  return [...list].sort((a, b) => {
    const aIndex = PROJECT_ROUTE.indexOf(a.id);
    const bIndex = PROJECT_ROUTE.indexOf(b.id);
    if (aIndex === -1 && bIndex === -1) return 0;
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
}

function boot() {
  document.documentElement.classList.remove('is-loading');
  gsap.to('body', { opacity: 1, duration: 0.4, ease: 'power2.out' });

  if (!REDUCE && !document.body.matches('.index-home, .ix-page')) initLenis();
  initCursor();
  initMagnetic();
  initMicro();
  initIndexTheme();
  initIndexProjects();
  initIndexInterior();
  initHomeRoute();
  initLivingIndex();
  initHero();
  initNavScroll();
  initSectionBackgrounds();
  initManifesto();
  initWorkBento();
  initReveals();
  initSplitReveals();
  initCounters();
  if (!document.querySelector('.route-home, .ix-home') && !document.body.classList.contains('ix-page')) initClickParticles();
  initFooterWave();
  initFeatureMedia();
  initShowcase();
  initProjets();
  initContact();
  initAbout();
  initMenu();
  initPageTransition();

  // Recalcule les positions des pins une fois polices + images chargées
  // (évite les éléments pinnés décalés / qui débordent en bas)
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
  const heroImg = document.querySelector('.hero__portrait img, .route-portrait img');
  if (heroImg && !heroImg.complete) heroImg.addEventListener('load', () => ScrollTrigger.refresh());
}

// Lance l'init (déféré pour laisser le module finir de s'évaluer, sinon TDZ sur les `let` plus bas)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else Promise.resolve().then(boot);

/* ---------- Smooth scroll ---------- */
function initLenis() {
  const lenis = new Lenis({
    duration: 0.68,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.16,
    touchMultiplier: 1.05,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}

/* ---------- Home : une ligne narrative de l'origine au résultat ---------- */
function initHomeRoute() {
  const home = document.querySelector('.route-home');
  if (!home) return;

  const skillRows = gsap.utils.toArray('.skill-line');
  skillRows.forEach((row) => row.style.setProperty('--skill-level', row.dataset.level));

  const portrait = document.querySelector('[data-portrait-hover]');
  const portraitPeek = portrait?.querySelector('.route-portrait__peek');
  const portraitPool = ['/profil2.webp', '/profil3.webp', '/profil4.webp'];
  let portraitIndex = 0;

  if (portrait && portraitPeek && FINE && !REDUCE) {
    portrait.addEventListener('pointerenter', () => {
      portraitPeek.style.backgroundImage = `url(${portraitPool[portraitIndex % portraitPool.length]})`;
      portraitIndex += 1;
    });
    portrait.addEventListener('pointermove', (event) => {
      const bounds = portrait.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      gsap.to(portraitPeek, {
        clipPath: `circle(23% at ${x}% ${y}%)`,
        duration: 0.34,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    portrait.addEventListener('pointerleave', () => {
      gsap.to(portraitPeek, {
        clipPath: 'circle(0% at 50% 50%)',
        duration: 0.28,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    });
  }

  if (REDUCE) {
    document.querySelectorAll('.origin-step').forEach((step) => step.classList.add('is-active'));
    return;
  }

  const titleLines = gsap.utils.toArray('.route-hero__title > span');
  const heroIntro = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.08 });
  heroIntro
    .from('[data-route-intro]', { y: 24, autoAlpha: 0, duration: 0.72, stagger: 0.1 })
    .from(titleLines, { yPercent: 115, duration: 0.9, stagger: 0.09 }, 0.12)
    .from('.route-stage', { x: 38, scale: 0.96, autoAlpha: 0, duration: 1.05 }, 0.22)
    .to('.route-stage__path-live', { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }, 0.52)
    .from('.route-card', { y: 26, rotation: 0, autoAlpha: 0, duration: 0.68, stagger: 0.1 }, 0.54);

  gsap.to('.route-card--back', {
    y: -10,
    duration: 4.8,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });
  gsap.to('.route-card--front', {
    y: 9,
    duration: 5.4,
    delay: 0.6,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  if (FINE) {
    const stage = document.querySelector('[data-route-stage]');
    const stagePieces = gsap.utils.toArray('.route-portrait, .route-card--back, .route-card--front');
    const xTo = stagePieces.map((piece) => gsap.quickTo(piece, 'x', { duration: 0.72, ease: 'power3.out' }));
    const yTo = stagePieces.map((piece) => gsap.quickTo(piece, 'y', { duration: 0.72, ease: 'power3.out' }));
    stage?.addEventListener('pointermove', (event) => {
      const bounds = stage.getBoundingClientRect();
      const nx = (event.clientX - bounds.left) / bounds.width - 0.5;
      const ny = (event.clientY - bounds.top) / bounds.height - 0.5;
      stagePieces.forEach((piece, index) => {
        const depth = index === 0 ? 11 : index === 1 ? 17 : 24;
        xTo[index](nx * depth);
        yTo[index](ny * depth);
      });
    });
    stage?.addEventListener('pointerleave', () => {
      stagePieces.forEach((piece, index) => {
        xTo[index](0);
        yTo[index](0);
      });
    });
  }

  gsap.timeline({
    scrollTrigger: {
      trigger: '.route-hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.55,
      invalidateOnRefresh: true,
    },
  })
    .to('.route-hero__copy', { y: -34, autoAlpha: 0.3, ease: 'none' }, 0)
    .to('.route-portrait', { y: -66, rotationY: 2, ease: 'none' }, 0)
    .to('.route-card--back', { y: -105, ease: 'none' }, 0)
    .to('.route-card--front', { y: -25, ease: 'none' }, 0);

  const steps = gsap.utils.toArray('.origin-step');
  const frames = gsap.utils.toArray('.origin-frame');
  let activeOrigin = 0;

  const showOrigin = (nextIndex) => {
    if (nextIndex === activeOrigin || !frames[nextIndex]) return;
    const previous = frames[activeOrigin];
    const next = frames[nextIndex];
    activeOrigin = nextIndex;
    steps.forEach((step, index) => step.classList.toggle('is-active', index === nextIndex));

    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .set(next, { visibility: 'visible', clipPath: 'inset(100% 0 0 0)', zIndex: 2 })
      .to(next, { clipPath: 'inset(0% 0 0 0)', duration: 0.62 })
      .fromTo(next.querySelector('img'), { scale: 1.06 }, { scale: 1, duration: 0.8 }, '<')
      .set(previous, { visibility: 'hidden', zIndex: 1 });
  };

  steps.forEach((step, index) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 56%',
      end: 'bottom 44%',
      onEnter: () => showOrigin(index),
      onEnterBack: () => showOrigin(index),
    });
  });

  gsap.to('.origin__progress span', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.origin__chapters',
      start: 'top 58%',
      end: 'bottom 44%',
      scrub: 0.35,
    },
  });

  gsap.utils.toArray('[data-project-panel]').forEach((panel) => {
    const image = panel.querySelector('img');
    const meta = panel.querySelector('.proof-project__meta');
    gsap.fromTo(image, { yPercent: -6 }, {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: {
        trigger: panel,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
      },
    });
    gsap.from(meta.children, {
      y: 24,
      autoAlpha: 0,
      duration: 0.72,
      ease: 'power3.out',
      stagger: 0.06,
      scrollTrigger: { trigger: meta, start: 'top 84%', once: true },
    });
  });

  skillRows.forEach((row) => {
    const level = Number(row.dataset.level) || 0;
    const fill = row.querySelector('.skill-line__track i');
    const marker = row.querySelector('.skill-line__track b');
    const label = row.querySelector('div:first-child span');
    const counter = { value: 0 };
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: row, start: 'top 82%', once: true },
      defaults: { ease: 'power3.out' },
    });
    timeline
      .to(fill, { scaleX: 1, duration: 0.9 })
      .to(marker, { scale: 1, duration: 0.38 }, '-=0.26')
      .to(counter, {
        value: level,
        duration: 0.82,
        ease: 'power2.out',
        onUpdate: () => { label.textContent = `${Math.round(counter.value)}%`; },
      }, 0);
  });

  const revealGroups = gsap.utils.toArray('.origin__head, .proof__head, .skills-route header, .route-belief blockquote, .route-belief__note, .route-cta__content');
  revealGroups.forEach((element) => {
    gsap.from(element, {
      y: 34,
      autoAlpha: 0,
      duration: 0.82,
      ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 82%', once: true },
    });
  });

  gsap.to('.route-cta__media img', {
    yPercent: -9,
    ease: 'none',
    scrollTrigger: {
      trigger: '.route-cta',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.55,
    },
  });
}

/* ---------- Index vivant : archive projets ---------- */
function indexGroupOf(category) {
  const value = (category || '').toLowerCase();
  if (value.includes('ui') || value.includes('dashboard') || value.includes('product') || value.includes('produit') || value.includes('interface')) return 'uiux';
  if (value.includes('brand') || value.includes('logo') || value.includes('identity') || value.includes('identité')) return 'branding';
  if (value.includes('web')) return 'web';
  return 'visuel';
}

function initIndexProjects() {
  const grid = document.getElementById('ix-project-grid');
  if (!grid) return;

  const excluded = new Set(['divers-concept', 'cv-identity']);
  const archiveProjects = sortProjectsByRoute(projects.filter((project) => !excluded.has(project.id)));
  const count = document.getElementById('ix-project-count');
  const filters = gsap.utils.toArray('[data-ix-filter]');
  const stage = document.querySelector('.ix-project-stage');
  const stageButton = document.querySelector('[data-project-stage-open]');
  const stageImage = document.querySelector('[data-project-stage-image]');
  const stageWipe = document.querySelector('.ix-project-stage__wipe');
  const stageTitle = document.querySelector('[data-project-stage-title]');
  const stageKind = document.querySelector('[data-project-stage-kind]');
  const stageRole = document.querySelector('[data-project-stage-role]');
  const dialog = document.getElementById('ix-project-dialog');
  const dialogBody = document.getElementById('ix-dialog-body');
  const dialogCurrent = document.getElementById('ix-dialog-current');
  const dialogTitle = document.getElementById('ix-dialog-title');
  const dialogKind = document.getElementById('ix-dialog-kind');
  const dialogDescription = document.getElementById('ix-dialog-description');
  const dialogChallenge = document.getElementById('ix-dialog-challenge');
  const dialogMeta = document.getElementById('ix-dialog-meta');
  const dialogMedia = document.getElementById('ix-dialog-media');
  const dialogPrevious = document.getElementById('ix-dialog-prev');
  const dialogNext = document.getElementById('ix-dialog-next');
  const dialogPreviousTitle = document.getElementById('ix-dialog-prev-title');
  const dialogNextTitle = document.getElementById('ix-dialog-next-title');
  const dialogNextKind = document.getElementById('ix-dialog-next-kind');
  const dialogNextImage = document.getElementById('ix-dialog-next-image');
  const dialogTransitionLayer = document.querySelector('.ix-project-dialog__transition');
  const dialogTransitionTitle = document.getElementById('ix-dialog-transition-title');
  const pageTitle = document.title;
  let returnFocus = null;
  let activeProject = null;
  let activeStageProject = null;
  let requestedStageProject = null;
  let stageRequest = 0;
  let stageTransition = null;
  let dialogTransition = null;
  let routeAnimations = [];
  let routeTriggers = [];
  let dialogMediaAnimations = [];
  let closingFromHistory = false;
  let initialHashHandled = false;
  let locationSyncFrame = 0;

  const responsiveSources = (src) => {
    if (!src?.endsWith('.webp') || /-(small|medium|large)\.webp$/.test(src)) return '';
    const base = src.slice(0, -5);
    return `${base}-small.webp 600w, ${base}-medium.webp 1200w, ${base}-large.webp 1920w`;
  };

  const imageMarkup = (src, alt, { eager = false, sizes = '(min-width: 901px) 58vw, 100vw' } = {}) => {
    const srcset = responsiveSources(src);
    return `<img src="${src}"${srcset ? ` srcset="${srcset}" sizes="${sizes}"` : ''} alt="${alt}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  };

  const clearRouteMotion = () => {
    routeAnimations.forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
    routeTriggers.forEach((trigger) => trigger.kill());
    routeAnimations = [];
    routeTriggers = [];
  };

  const clearDialogMediaMotion = () => {
    dialogMediaAnimations.forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
    dialogMediaAnimations = [];
  };

  const routeNeighbours = (project) => {
    const index = archiveProjects.findIndex((item) => item.id === project.id);
    return {
      previous: archiveProjects[(index - 1 + archiveProjects.length) % archiveProjects.length],
      next: archiveProjects[(index + 1) % archiveProjects.length],
    };
  };

  const setStageRows = (project) => {
    grid.querySelectorAll('.ix-route-project').forEach((row) => {
      const active = row.dataset.projectId === project.id;
      row.classList.toggle('is-active', active);
      row.querySelector('button')?.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  const writeStage = (project) => {
    const routeIndex = archiveProjects.findIndex((item) => item.id === project.id);
    activeStageProject = project;
    stageImage.src = project.heroImage;
    stageImage.srcset = responsiveSources(project.heroImage);
    stageImage.sizes = '(min-width: 901px) 58vw, 100vw';
    stageImage.alt = `${project.title}, aperçu du projet`;
    stageTitle.textContent = project.title;
    stageKind.textContent = `${String(routeIndex + 1).padStart(2, '0')} / ${String(archiveProjects.length).padStart(2, '0')} · ${project.category} · ${project.year}`;
    stageRole.textContent = project.role;
    stageButton.setAttribute('aria-label', `Voir l’étude du projet ${project.title}`);
    setStageRows(project);
  };

  const selectStage = (project, animate = true, direction = 1, force = false) => {
    if (!project || (!force && project.id === requestedStageProject)) return;
    requestedStageProject = project.id;
    const request = ++stageRequest;
    const preload = new Image();
    let settled = false;
    const apply = () => {
      if (settled || request !== stageRequest) return;
      settled = true;
      const canAnimate = animate && !REDUCE && stage && getComputedStyle(stage).display !== 'none' && activeStageProject;
      stageTransition?.kill();
      if (!canAnimate) {
        writeStage(project);
        gsap.set([stageImage, stageWipe], { clearProps: 'transform,opacity,visibility' });
        return;
      }
      stageTransition = gsap.timeline({ defaults: { ease: 'power4.inOut' } })
        .set(stageWipe, { scaleY: 0, transformOrigin: direction > 0 ? 'bottom' : 'top' })
        .to(stageWipe, { scaleY: 1, duration: .34 })
        .to(stageImage, { scale: .975, autoAlpha: .34, duration: .24, ease: 'power2.in' }, 0)
        .call(() => writeStage(project))
        .set(stageImage, { scale: .985, autoAlpha: 1 })
        .set(stageWipe, { transformOrigin: direction > 0 ? 'top' : 'bottom' })
        .to(stageWipe, { scaleY: 0, duration: .5 })
        .to(stageImage, { scale: 1, duration: .66, ease: 'expo.out' }, '<.06');
    };
    preload.onload = apply;
    preload.onerror = apply;
    preload.src = project.heroImage;
    if (preload.complete) apply();
  };

  const buildDialogMedia = (project) => {
    const seen = new Set([project.heroImage]);
    const gallery = (project.gallery || []).map((section) => {
      const images = (section.images || []).filter((src) => {
        if (seen.has(src)) return false;
        seen.add(src);
        return true;
      });
      return { ...section, images };
    }).filter((section) => section.images.length);

    const lead = `<section class="ix-project-dialog__gallery is-lead"><figure>${imageMarkup(project.heroImage, `${project.title}, vue principale`, { eager: true, sizes: '100vw' })}</figure></section>`;
    const studies = gallery.map((section, sectionIndex) => {
      const requestedType = String(section.type || 'full').replace(/[^a-z-]/g, '');
      return section.images.map((src, imageIndex) => `
        <section class="ix-project-dialog__gallery is-${requestedType} is-frame-${imageIndex % 3}">
          <figure>${imageMarkup(src, `${project.title}, détail ${sectionIndex + 1}.${imageIndex + 1}`, { sizes: '100vw' })}</figure>
        </section>`).join('');
    }).join('');
    return lead + studies;
  };

  const initDialogMediaMotion = () => {
    clearDialogMediaMotion();
    if (REDUCE || !dialog.open) return;
    const sections = gsap.utils.toArray('.ix-project-dialog__gallery');
    sections.slice(1).forEach((section) => {
      const images = gsap.utils.toArray(section.querySelectorAll('img'));
      const animation = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          scroller: dialog,
          start: 'top 88%',
          once: true,
        },
      })
        .fromTo(section, { y: 44, autoAlpha: .18 }, { y: 0, autoAlpha: 1, duration: .72, ease: 'expo.out', immediateRender: false })
        .fromTo(images, { scale: .985 }, { scale: 1, duration: .9, ease: 'expo.out', stagger: .045, immediateRender: false }, '<');
      dialogMediaAnimations.push(animation);
    });
    ScrollTrigger.refresh();
  };

  const writeProject = (project) => {
    const { previous, next } = routeNeighbours(project);
    activeProject = project;
    dialogCurrent.textContent = project.title;
    dialogKind.textContent = `${project.category} / ${project.year}`;
    dialogTitle.textContent = project.title;
    dialogDescription.textContent = project.description;
    dialogChallenge.textContent = project.challenge;
    dialogMeta.innerHTML = `<div><dt>Client</dt><dd>${project.client}</dd></div><div><dt>Rôle</dt><dd>${project.role}</dd></div>`;
    dialogMedia.innerHTML = buildDialogMedia(project);
    dialogPreviousTitle.textContent = previous.title;
    dialogNextTitle.textContent = next.title;
    dialogNextKind.textContent = `${next.category} / ${next.year}`;
    dialogNextImage.src = next.heroImage;
    dialogNextImage.srcset = responsiveSources(next.heroImage);
    dialogNextImage.sizes = '(min-width: 901px) 58vw, 100vw';
    dialogNextImage.alt = `${next.title}, aperçu du prochain projet`;
    dialogPrevious.setAttribute('aria-label', `Voir le projet précédent, ${previous.title}`);
    dialogNext.setAttribute('aria-label', `Voir le projet suivant, ${next.title}`);
    document.title = `${project.title} - Projets - Spynel Kouton`;
    requestAnimationFrame(initDialogMediaMotion);
  };

  const setProjectHash = (project, mode = 'push') => {
    const url = `${window.location.pathname}${window.location.search}#${encodeURIComponent(project.id)}`;
    history[`${mode}State`]({ ixProject: project.id }, '', url);
  };

  const showProject = (project, direction = 1, animate = true) => {
    if (!project) return;
    if (dialogTransition?.isActive()) {
      dialogTransition.progress(1).kill();
      dialogTransition = null;
    }
    if (project.id === activeProject?.id) return;
    const update = () => {
      clearDialogMediaMotion();
      writeProject(project);
      dialog.scrollTop = 0;
    };
    if (!animate || REDUCE || !dialog.open) {
      update();
      return;
    }
    dialogTransitionTitle.textContent = project.title;
    dialog.classList.add('is-transitioning');
    dialogTransition = gsap.timeline({
      onComplete: () => {
        dialog.classList.remove('is-transitioning');
        gsap.set([dialogBody, dialogTransitionLayer, dialogTransitionTitle], { clearProps: 'transform,opacity,visibility' });
      },
    })
      .set(dialogTransitionLayer, { autoAlpha: 1, scaleY: 0, transformOrigin: direction > 0 ? 'bottom' : 'top' })
      .fromTo(dialogTransitionTitle,
        { y: direction > 0 ? 34 : -34, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .44, ease: 'expo.out' }, 0)
      .to(dialogTransitionLayer, { scaleY: 1, duration: .48, ease: 'power4.inOut' }, 0)
      .to(dialogBody, { autoAlpha: 0, y: direction > 0 ? -18 : 18, duration: .24, ease: 'power2.in' }, .08)
      .call(update)
      .set(dialogBody, { y: direction > 0 ? 22 : -22 })
      .set(dialogTransitionLayer, { transformOrigin: direction > 0 ? 'top' : 'bottom' })
      .to(dialogTransitionTitle, { y: direction > 0 ? -28 : 28, autoAlpha: 0, duration: .28, ease: 'power2.in' }, .5)
      .to(dialogTransitionLayer, { scaleY: 0, duration: .58, ease: 'power4.inOut' }, .52)
      .to(dialogBody, { y: 0, autoAlpha: 1, duration: .56, ease: 'expo.out' }, .66);
  };

  const openProject = (project, trigger, { historyMode = 'push', animate = true } = {}) => {
    if (!dialog || !project) return;
    if (trigger) returnFocus = trigger;
    const wasOpen = dialog.open;
    const currentIndex = activeProject ? archiveProjects.findIndex((item) => item.id === activeProject.id) : -1;
    const nextIndex = archiveProjects.findIndex((item) => item.id === project.id);
    showProject(project, nextIndex >= currentIndex ? 1 : -1, animate && wasOpen);
    if (!wasOpen) {
      dialog.showModal();
      dialog.scrollTop = 0;
      if (!REDUCE && animate) {
        dialogTransitionTitle.textContent = project.title;
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .set(dialogTransitionLayer, { autoAlpha: 1, scaleY: 1, transformOrigin: 'top' })
          .fromTo(dialogTransitionTitle, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .34 }, 0)
          .to(dialogTransitionTitle, { y: -22, autoAlpha: 0, duration: .24, ease: 'power2.in' }, .32)
          .to(dialogTransitionLayer, { scaleY: 0, duration: .62, ease: 'power4.inOut' }, .38)
          .fromTo('.ix-project-dialog__intro > div', { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .66, stagger: .08 }, .46)
          .fromTo('.ix-project-dialog__gallery.is-lead img', { scale: 1.035, autoAlpha: .35 }, { scale: 1, autoAlpha: 1, duration: .84 }, .52)
          .set([dialogTransitionLayer, dialogTransitionTitle], { clearProps: 'transform,opacity,visibility' });
      }
    }
    if (historyMode) setProjectHash(project, historyMode);
  };

  const closeProject = ({ fromHistory = false } = {}) => {
    if (!dialog?.open) return;
    closingFromHistory = fromHistory;
    if (!fromHistory && activeProject && window.location.hash === `#${encodeURIComponent(activeProject.id)}`) {
      history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
    }
    dialog.close();
  };

  const navigateProject = (offset) => {
    if (!activeProject || dialogTransition?.isActive()) return;
    const { previous, next } = routeNeighbours(activeProject);
    const project = offset < 0 ? previous : next;
    setProjectHash(project, 'push');
    showProject(project, offset < 0 ? -1 : 1, true);
  };

  const syncProjectFromLocation = () => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    const project = archiveProjects.find((item) => item.id === id);
    if (project) {
      const trigger = grid.querySelector(`[data-project-id="${CSS.escape(project.id)}"] button`);
      openProject(project, trigger, { historyMode: null, animate: dialog.open });
    } else if (dialog.open) {
      closeProject({ fromHistory: true });
    }
  };

  const scheduleProjectLocationSync = () => {
    cancelAnimationFrame(locationSyncFrame);
    locationSyncFrame = requestAnimationFrame(syncProjectFromLocation);
  };

  const render = (list) => {
    grid.innerHTML = list.map((project, index) => `
      <article class="ix-route-project" data-project-id="${project.id}" data-project-group="${indexGroupOf(project.category)}">
        <button class="ix-route-project__button" type="button" aria-label="Voir l’étude du projet ${project.title}" aria-haspopup="dialog" aria-controls="ix-project-dialog">
          <span class="ix-route-project__heading"><strong>${project.title}</strong><span>${String(index + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')} · ${project.year}</span></span>
          <span class="ix-route-project__kind">${project.category}</span>
          <span class="ix-route-project__mobile-media">${imageMarkup(project.heroImage, `${project.title}, aperçu du projet`, { eager: index < 2, sizes: '100vw' })}</span>
          <span class="ix-route-project__summary">${project.description}</span>
          <span class="ix-route-project__action">Voir l’étude</span>
        </button>
      </article>`).join('');
    if (count) count.textContent = String(list.length).padStart(2, '0');
    clearRouteMotion();
    grid.querySelectorAll('.ix-route-project').forEach((row) => {
      const project = archiveProjects.find((item) => item.id === row.dataset.projectId);
      const button = row.querySelector('button');
      button.addEventListener('click', () => openProject(project, button));
      button.addEventListener('pointerenter', () => selectStage(project, true, 1));
      button.addEventListener('focus', () => selectStage(project, true, 1));

      if (!REDUCE && window.matchMedia('(min-width: 621px)').matches) {
        const routeAnimation = gsap.fromTo(row,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: .68,
            ease: 'expo.out',
            immediateRender: false,
            scrollTrigger: { trigger: row, start: 'top 90%', once: true },
          });
        const routeTrigger = ScrollTrigger.create({
          trigger: row,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => selectStage(project, true, 1),
          onEnterBack: () => selectStage(project, true, -1),
        });
        routeAnimations.push(routeAnimation);
        routeTriggers.push(routeTrigger);
      }
    });
    selectStage(list[0], false, 1, true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (!initialHashHandled) {
        initialHashHandled = true;
        syncProjectFromLocation();
      }
    });
  };

  filters.forEach((button) => button.addEventListener('click', () => {
    const filter = button.dataset.ixFilter;
    const next = filter === 'all' ? archiveProjects : archiveProjects.filter((project) => indexGroupOf(project.category) === filter);
    filters.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (REDUCE || !grid.children.length) { render(next); return; }
    gsap.to(grid.children, { y: -14, autoAlpha: 0, duration: .2, stagger: .012, ease: 'power2.in', onComplete: () => render(next) });
  }));

  stageButton?.addEventListener('click', () => openProject(activeStageProject, stageButton));
  document.getElementById('ix-dialog-close')?.addEventListener('click', () => closeProject());
  dialogPrevious?.addEventListener('click', () => navigateProject(-1));
  dialogNext?.addEventListener('click', () => navigateProject(1));
  dialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProject();
  });
  dialog?.addEventListener('click', (event) => { if (event.target === dialog) closeProject(); });
  dialog?.addEventListener('keydown', (event) => {
    if (event.target.matches('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); navigateProject(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); navigateProject(1); }
  });
  dialog?.addEventListener('close', () => {
    dialogTransition?.kill();
    clearDialogMediaMotion();
    dialog.classList.remove('is-transitioning');
    gsap.set([dialogBody, dialogTransitionLayer, dialogTransitionTitle], { clearProps: 'transform,opacity,visibility' });
    if (!closingFromHistory && activeProject && window.location.hash === `#${encodeURIComponent(activeProject.id)}`) {
      history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
    }
    closingFromHistory = false;
    activeProject = null;
    document.title = pageTitle;
    returnFocus?.focus();
  });
  window.addEventListener('popstate', scheduleProjectLocationSync);
  window.addEventListener('hashchange', scheduleProjectLocationSync);
  render(archiveProjects);
}

/* ---------- Index vivant : entrées des pages intérieures ---------- */
function initIndexInterior() {
  if (!document.body.classList.contains('ix-page')) return;

  const title = document.querySelector('[data-ix-title]');
  if (title && !title.querySelector('.char')) {
    const label = title.textContent.trim();
    title.setAttribute('aria-label', label);
    title.innerHTML = [...label].map((character) => `<span class="char" aria-hidden="true">${character === ' ' ? '&nbsp;' : character}</span>`).join('');
  }

  const portrait = document.querySelector('.ix-about-portrait');
  const portraitAlt = portrait?.querySelector('.ix-about-portrait__alternate');
  if (portrait && portraitAlt && FINE && !REDUCE) {
    portrait.addEventListener('pointermove', (event) => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 100;
      const y = (event.clientY - rect.top) / rect.height * 100;
      gsap.to(portraitAlt, { clipPath: `circle(24% at ${x}% ${y}%)`, duration: .34, ease: 'power3.out', overwrite: 'auto' });
    });
    portrait.addEventListener('pointerleave', () => gsap.to(portraitAlt, { clipPath: 'circle(0% at 50% 50%)', duration: .28, ease: 'power2.in', overwrite: 'auto' }));
  }

  if (REDUCE) return;

  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to('.ix-shutters i', { xPercent: (index) => index % 2 ? 102 : -102, duration: .76, stagger: .035 })
    .from('.ix-nav', { y: -18, autoAlpha: 0, duration: .5 }, .08)
    .from('[data-ix-intro]', { y: 20, autoAlpha: 0, duration: .58, stagger: .09 }, .13)
    .from('.ix-page-title .char', { yPercent: 112, rotation: 2, duration: .8, stagger: .026 }, .16);

  gsap.utils.toArray('[data-ix-section-title]').forEach((heading) => {
    gsap.from(heading, { y: 48, autoAlpha: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: heading, start: 'top 84%', once: true } });
  });
  ScrollTrigger.batch('[data-ix-reveal]', {
    start: 'top 87%',
    once: true,
    onEnter: (items) => gsap.from(items, { y: 24, autoAlpha: 0, duration: .64, stagger: .055, ease: 'expo.out' }),
  });

  if (FINE && title) {
    const movers = gsap.utils.toArray(title.querySelectorAll('.char')).map((character) => ({
      character,
      x: gsap.quickTo(character, 'x', { duration: .28, ease: 'power3.out' }),
      y: gsap.quickTo(character, 'y', { duration: .28, ease: 'power3.out' }),
      rotation: gsap.quickTo(character, 'rotation', { duration: .28, ease: 'power3.out' }),
    }));
    title.addEventListener('pointermove', (event) => movers.forEach((mover) => {
      const rect = mover.character.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - event.clientX;
      const dy = rect.top + rect.height / 2 - event.clientY;
      const force = Math.max(0, 1 - Math.hypot(dx, dy) / 170);
      mover.x(dx * force * .09); mover.y(dy * force * .09); mover.rotation((dx < 0 ? -1 : 1) * force * 1.8);
    }));
    title.addEventListener('pointerleave', () => movers.forEach((mover) => { mover.x(0); mover.y(0); mover.rotation(0); }));
  }
}

/* ---------- Index vivant : thème et passages entre pages ---------- */
function initIndexTheme() {
  if (!document.body.matches('.index-home, .ix-page')) return;

  const themeButtons = gsap.utils.toArray('[data-theme-toggle]');
  const wipe = document.querySelector('.ix-theme-wipe');
  if (wipe && !wipe.children.length) {
    wipe.innerHTML = `<span class="ix-theme-wipe__bands">${Array.from({ length: 6 }, () => '<i class="ix-theme-wipe__band"></i>').join('')}</span>`;
  }
  themeButtons.forEach((button) => {
    if (button.classList.contains('ix-theme--mobile') || button.querySelector('.ix-theme__option')) return;
    button.innerHTML = '<span class="ix-theme__option ix-theme__option--light" aria-hidden="true">Clair</span><span class="ix-theme__separator" aria-hidden="true">/</span><span class="ix-theme__option ix-theme__option--dark" aria-hidden="true">Sombre</span>';
  });

  const setThemeControls = () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    themeButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(isDark));
      button.setAttribute('aria-label', isDark ? 'Activer le mode clair' : 'Activer le mode sombre');
    });
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0a0a0b' : '#f1f4f2');
  };
  setThemeControls();
  let themeTransition = null;

  themeButtons.forEach((button) => {
    if (button.dataset.themeBound) return;
    button.dataset.themeBound = 'true';
    button.addEventListener('click', () => {
      if (themeTransition?.isActive()) return;
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      const applyTheme = () => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem('spynel-theme', next);
        setThemeControls();
      };
      if (REDUCE || !wipe) { applyTheme(); return; }

      const bands = gsap.utils.toArray(wipe.querySelectorAll('.ix-theme-wipe__band'));
      const palette = next === 'dark'
        ? { background: '#0a0a0b', accent: '#c8f135' }
        : { background: '#f1f4f2', accent: '#1685b9' };

      wipe.style.setProperty('--ix-theme-next-bg', palette.background);
      wipe.style.setProperty('--ix-theme-next-accent', palette.accent);

      themeTransition = gsap.timeline({
        defaults: { ease: 'power4.inOut' },
        onStart: () => themeButtons.forEach((control) => { control.disabled = true; }),
        onComplete: () => {
          themeButtons.forEach((control) => { control.disabled = false; });
          gsap.set([button, ...bands], { clearProps: 'transform,opacity,visibility' });
          gsap.set(wipe, { autoAlpha: 0 });
          themeTransition = null;
        },
      })
        .addLabel('press', 0)
        .set(wipe, { autoAlpha: 1 }, 'press')
        .set(bands, { xPercent: (index) => index % 2 ? 102 : -102 }, 'press')
        .to(button, { scale: .94, duration: .12, ease: 'power2.in' }, 'press')
        .to(button, { scale: 1, duration: .3, ease: 'back.out(2)' }, 'press+=.12')
        .to(bands, { xPercent: 0, duration: .5, stagger: { each: .025, from: 'center' } }, 'press+=.04')
        .addLabel('swap', .68)
        .call(applyTheme, [], 'swap')
        .to(bands, { xPercent: (index) => index % 2 ? -102 : 102, duration: .46, stagger: { each: .025, from: 'center' } }, 'swap+=.04');
    });
  });

  document.querySelectorAll('a[href]').forEach((link) => {
    if (link.dataset.ixTransitionBound) return;
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || link.target === '_blank' || link.hasAttribute('onclick')) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
    link.dataset.ixTransitionBound = 'true';
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || REDUCE) return;
      const shutters = gsap.utils.toArray('.ix-shutters i');
      if (!shutters.length) return;
      event.preventDefault();
      gsap.to(shutters, {
        xPercent: 0,
        duration: .58,
        ease: 'power4.inOut',
        stagger: { each: .03, from: 'end' },
        onComplete: () => { window.location.href = destination.href; },
      });
    });
  });
}

/* ---------- Index vivant : direction validée ---------- */
function initLivingIndex() {
  const page = document.querySelector('.ix-home');
  if (!page) return;

  const splitCharacters = (element) => {
    if (!element || element.querySelector('.char')) return;
    const label = element.textContent.trim();
    element.setAttribute('aria-label', label);
    element.innerHTML = label.split(/\s+/).map((word) => `<span class="ix-word" aria-hidden="true">${[...word].map((char) => `<span class="char">${char}</span>`).join('')}</span>`).join(' ');
  };
  const splitWords = (element) => {
    if (!element || element.querySelector('.ix-word')) return;
    const label = element.textContent.trim();
    element.setAttribute('aria-label', label);
    element.innerHTML = label.split(/\s+/).map((word) => `<span class="ix-word" aria-hidden="true">${word}</span>`).join(' ');
  };
  const heroTitle = document.querySelector('[data-kinetic-title]');
  const contactTitle = document.querySelector('[data-contact-title]');
  splitCharacters(heroTitle);
  splitWords(contactTitle);

  const splitHeadingLines = (element) => {
    if (!element || element.querySelector('.ix-title-line')) return;
    const label = element.textContent.replace(/\s+/g, ' ').trim();
    const lines = element.innerHTML.split(/<br\s*\/?>/i);
    element.setAttribute('aria-label', label);
    element.innerHTML = lines.map((line) => `<span class="ix-title-line" aria-hidden="true"><span class="ix-title-line__inner">${line.trim()}</span></span>`).join('');
  };
  const sectionTitles = gsap.utils.toArray('[data-section-title]');
  sectionTitles.forEach(splitHeadingLines);
  const methodTitle = document.querySelector('.ix-method [data-section-title]');
  methodTitle?.classList.add('ix-method__title');

  const segments = document.querySelector('.ix-dial__segments');
  segments.innerHTML = Array.from({ length: 20 }, (_, index) => `<i style="--i:${index}"></i>`).join('');
  const segmentEls = gsap.utils.toArray('.ix-dial__segments i');
  const skillButtons = gsap.utils.toArray('.ix-skill');
  const gaugeValue = document.querySelector('[data-gauge-value]');
  let activeSkill = -1;
  let skillTransition = null;
  const selectSkill = (index, animate = true) => {
    if (index === activeSkill) return;
    activeSkill = index;
    const source = skillButtons[index];
    const level = Number(source.dataset.level);
    skillButtons.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
    document.querySelector('[data-skill-name]').textContent = source.dataset.skill;
    document.querySelector('[data-skill-scope]').textContent = source.dataset.scope;
    document.querySelector('[data-skill-proof]').textContent = source.dataset.proof;
    document.querySelector('[data-skill-practice]').textContent = source.dataset.practice;
    segmentEls.forEach((segment, segmentIndex) => segment.classList.toggle('is-on', segmentIndex < Math.round(level / 5)));
    if (!animate || REDUCE) { gaugeValue.textContent = level; return; }
    const counter = { value: Number(gaugeValue.textContent) || 0 };
    skillTransition?.kill();
    skillTransition = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.ix-skill-evidence > *', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .42, stagger: .04 })
      .to('.ix-dial__segments', { rotation: index * 4, duration: .72 }, 0)
      .fromTo(segmentEls, { scaleY: .2, autoAlpha: .25 }, { scaleY: 1, autoAlpha: 1, duration: .4, stagger: { each: .014, from: 'start' } }, 0)
      .fromTo(gaugeValue, { y: 10, scale: .82, autoAlpha: .35 }, { y: 0, scale: 1, autoAlpha: 1, duration: .52 }, .04)
      .to(counter, { value: level, duration: .55, onUpdate: () => { gaugeValue.textContent = Math.round(counter.value); } }, 0);
  };
  skillButtons.forEach((button, index) => {
    button.addEventListener('pointerenter', () => selectSkill(index));
    button.addEventListener('focus', () => selectSkill(index));
    button.addEventListener('click', () => selectSkill(index));
  });
  selectSkill(0, false);

  const projectButtons = gsap.utils.toArray('.ix-project');
  const projectImage = document.querySelector('[data-project-image]');
  const projectWipe = document.querySelector('.ix-project-view__wipe');
  const projectLinks = gsap.utils.toArray('[data-project-link]');
  const projectPrevious = document.querySelector('[data-project-prev]');
  const projectNext = document.querySelector('[data-project-next]');
  const projectPreviousTitle = document.querySelector('[data-project-prev-title]');
  const projectNextTitle = document.querySelector('[data-project-next-title]');
  const projectLinkTitle = document.querySelector('[data-project-link-title]');
  let activeProject = -1;
  let requestedProject = -1;
  let projectRequest = 0;
  let projectTransition = null;
  projectButtons.forEach((button) => {
    const image = new Image();
    image.src = button.dataset.image;
  });

  const updateProjectContent = (index) => {
    const source = projectButtons[index];
    const previous = projectButtons[(index - 1 + projectButtons.length) % projectButtons.length];
    const next = projectButtons[(index + 1) % projectButtons.length];
    const title = source.querySelector('strong').textContent;
    projectImage.src = source.dataset.image;
    projectImage.alt = source.dataset.alt;
    document.querySelector('[data-project-kind]').textContent = source.dataset.kind;
    document.querySelector('[data-project-role]').textContent = source.dataset.role;
    document.querySelector('[data-project-summary]').textContent = source.dataset.summary;
    projectPreviousTitle.textContent = previous.querySelector('strong').textContent;
    projectNextTitle.textContent = next.querySelector('strong').textContent;
    projectLinkTitle.textContent = title;
    projectLinks.forEach((link) => {
      link.href = `/projets.html#${encodeURIComponent(source.dataset.projectId)}`;
      link.setAttribute('aria-label', `Voir l'étude du projet ${title}`);
    });
  };

  const selectProject = (index, animate = true, directionHint = 0) => {
    if (index === requestedProject) return;
    requestedProject = index;
    const request = ++projectRequest;
    const source = projectButtons[index];
    const preload = new Image();
    preload.onload = () => {
      if (request !== projectRequest) return;
      const direction = directionHint || (activeProject < 0 || index >= activeProject ? 1 : -1);
      activeProject = index;
      projectButtons.forEach((item, itemIndex) => {
        const isActive = itemIndex === index;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
      projectTransition?.kill();
      const metaItems = gsap.utils.toArray('.ix-project-view__meta > p, .ix-project-view__nav');
      if (!animate || REDUCE) {
        updateProjectContent(index);
        gsap.set([projectImage, projectWipe, metaItems], { clearProps: 'transform,opacity,visibility' });
        return;
      }
      projectTransition = gsap.timeline()
        .set(projectWipe, { scaleX: 0, transformOrigin: direction > 0 ? 'left' : 'right' })
        .to(projectWipe, { scaleX: 1, duration: .28, ease: 'power3.in' })
        .to(metaItems, { y: direction * -10, autoAlpha: 0, duration: .18, stagger: .018, ease: 'power2.in' }, 0)
        .call(() => updateProjectContent(index))
        .set(projectImage, { xPercent: direction * 4, scale: 1.025, autoAlpha: 1 })
        .set(projectWipe, { transformOrigin: direction > 0 ? 'right' : 'left' })
        .to(projectWipe, { scaleX: 0, duration: .46, ease: 'power4.out' })
        .to(projectImage, { xPercent: 0, scale: 1, duration: .58, ease: 'expo.out' }, '<.04')
        .fromTo(metaItems, { y: direction * 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .42, stagger: .035, ease: 'expo.out' }, '<.04');
    };
    preload.onerror = () => {
      if (request === projectRequest) requestedProject = activeProject;
    };
    preload.src = source.dataset.image;
  };
  projectButtons.forEach((button, index) => {
    // `pointerenter` peut être émis quand la page défile sous une souris immobile.
    // Un vrai déplacement du pointeur conserve le survol intentionnel sans court-circuiter le récit au scroll.
    button.addEventListener('pointermove', () => selectProject(index));
    button.addEventListener('focus', () => selectProject(index));
    button.addEventListener('click', () => selectProject(index));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1;
      const targetIndex = (index + direction + projectButtons.length) % projectButtons.length;
      projectButtons[targetIndex].focus();
      selectProject(targetIndex, true, direction);
    });
  });
  projectPrevious?.addEventListener('click', () => selectProject((activeProject - 1 + projectButtons.length) % projectButtons.length, true, -1));
  projectNext?.addEventListener('click', () => selectProject((activeProject + 1) % projectButtons.length, true, 1));
  selectProject(0, false);
  if (!REDUCE) {
    projectButtons.forEach((button, index) => ScrollTrigger.create({
      trigger: button,
      start: 'center 56%',
      end: 'center 44%',
      onEnter: () => selectProject(index, true, 1),
      onEnterBack: () => selectProject(index, true, -1),
    }));
  }

  const portrait = document.querySelector('[data-portrait-hover]');
  const portraitAlt = portrait?.querySelector('.ix-portrait__alternate');
  const portraitProject = portrait?.querySelector('[data-portrait-project]');
  const portraitPool = [
    { src: '/profil2.webp', label: 'Portrait 01 / 03' },
    { src: '/profil3.webp', label: 'Portrait 02 / 03' },
    { src: '/profil4.webp', label: 'Portrait 03 / 03' },
  ];
  portraitPool.forEach(({ src }) => {
    const image = new Image();
    image.src = src;
  });
  let portraitIndex = 0;
  if (portrait && portraitAlt && FINE && !REDUCE) {
    portrait.addEventListener('pointerenter', (event) => {
      const project = portraitPool[portraitIndex % portraitPool.length];
      portraitIndex += 1;
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 100;
      const y = (event.clientY - rect.top) / rect.height * 100;
      portraitAlt.style.backgroundImage = `url(${project.src})`;
      if (portraitProject) portraitProject.textContent = project.label;
      portrait.classList.add('is-hovered');
      gsap.to(portrait, { scale: 1.035, duration: .56, ease: 'expo.out', overwrite: 'auto' });
      gsap.fromTo(portraitAlt, { clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(24% at ${x}% ${y}%)`, duration: .48, ease: 'expo.out', overwrite: 'auto' });
    });
    portrait.addEventListener('pointermove', (event) => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 100;
      const y = (event.clientY - rect.top) / rect.height * 100;
      gsap.to(portraitAlt, { clipPath: `circle(29% at ${x}% ${y}%)`, duration: .3, ease: 'power3.out', overwrite: 'auto' });
    });
    portrait.addEventListener('pointerleave', () => {
      gsap.to(portrait, { scale: 1, duration: .42, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(portraitAlt, {
        clipPath: 'circle(0% at 50% 50%)', duration: .34, ease: 'power2.in', overwrite: 'auto',
        onComplete: () => {
          portrait.classList.remove('is-hovered');
          if (portraitProject) portraitProject.textContent = 'Portraits / 03';
        },
      });
    });
  }

  const storySteps = gsap.utils.toArray('[data-story-step]');
  const storyImages = gsap.utils.toArray('[data-story-image]');
  storyImages.forEach((figure) => {
    const image = figure.querySelector('img[data-fallback]');
    if (!image) return;
    image.addEventListener('error', () => {
      const fallback = image.dataset.fallback;
      if (!fallback || image.getAttribute('src') === fallback) return;
      image.src = fallback;
    });
  });
  const captions = ['La pratique a grandi avant les archives.', 'Pixel par pixel, avec l’outil disponible.', 'Observer, reproduire, comprendre, puis inventer.', 'Les premiers enjeux réels ont précisé la méthode.', 'Des projets signés, et toujours la même curiosité.'];
  let activeStory = 0;
  let storyTransition = null;
  const setStoryInstant = (index) => {
    activeStory = index;
    storySteps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === index));
    storyImages.forEach((image, imageIndex) => image.classList.toggle('is-active', imageIndex === index));
    const caption = document.querySelector('[data-story-caption]');
    if (caption) caption.textContent = captions[index];
  };
  const showStory = (index) => {
    if (index === activeStory) return;
    if (storyTransition?.isActive()) storyTransition.progress(1).kill();

    const direction = index > activeStory ? 1 : -1;
    const previous = storyImages[activeStory];
    const next = storyImages[index];
    const previousImage = previous.querySelector('img');
    const nextImage = next.querySelector('img');
    activeStory = index;
    storySteps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === index));
    storyImages.forEach((image, imageIndex) => image.classList.toggle('is-active', imageIndex === index));
    const caption = document.querySelector('[data-story-caption]');
    const chapterContent = storySteps[index].children;

    gsap.killTweensOf([previous, next, previousImage, nextImage, caption, ...chapterContent]);
    gsap.set(previous, { visibility: 'visible', autoAlpha: 1, zIndex: 1, xPercent: 0, yPercent: 0 });
    gsap.set(previousImage, { xPercent: 0, yPercent: 0, scale: 1 });
    gsap.set(next, { visibility: 'visible', autoAlpha: 0, zIndex: 2, yPercent: direction * 2.8 });
    gsap.set(nextImage, { yPercent: direction * 2.2, scale: 1.035 });

    storyTransition = gsap.timeline({
      defaults: { overwrite: 'auto' },
      onComplete: () => {
        gsap.set(previous, { autoAlpha: 0, zIndex: 0, xPercent: 0, yPercent: 0 });
        gsap.set(previousImage, { xPercent: 0, yPercent: 0, scale: 1 });
        gsap.set(next, { clearProps: 'transform,opacity,visibility,zIndex' });
        gsap.set(nextImage, { clearProps: 'transform,opacity' });
        storyTransition = null;
      },
    })
      .addLabel('change', 0)
      .to(previous, { yPercent: direction * -2.2, autoAlpha: 0, duration: .34, ease: 'power2.in' }, 'change')
      .to(previousImage, { scale: .985, duration: .4, ease: 'power2.in' }, 'change')
      .to(next, { yPercent: 0, autoAlpha: 1, duration: .58, ease: 'power3.out' }, 'change+=.1')
      .to(nextImage, { yPercent: 0, scale: 1, duration: .72, ease: 'expo.out' }, 'change+=.1')
      .to(caption, { y: direction * -5, autoAlpha: 0, duration: .14, ease: 'power2.in' }, 'change')
      .call(() => { caption.textContent = captions[index]; }, null, 'change+=.15')
      .fromTo(caption, { y: direction * 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .32, ease: 'power3.out' }, 'change+=.18')
      .fromTo(chapterContent, { y: direction * 9, autoAlpha: .55 }, { y: 0, autoAlpha: 1, duration: .42, stagger: .035, ease: 'power3.out' }, 'change+=.16');
  };

  const methodSteps = gsap.utils.toArray('.ix-method__steps article');
  const methodLines = gsap.utils.toArray('.ix-method__title .ix-title-line');
  const setMethod = (index) => {
    methodSteps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === index));
    methodLines.forEach((line, lineIndex) => line.classList.toggle('is-active', lineIndex === index));
  };
  setMethod(0);
  methodSteps.forEach((step, index) => {
    step.addEventListener('pointerenter', () => setMethod(index));
  });

  if (REDUCE) {
    const reducedStoryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setStoryInstant(Number(entry.target.dataset.storyStep));
      });
    }, { threshold: .5 });
    storySteps.forEach((step) => reducedStoryObserver.observe(step));
    return;
  }

  const heroTitleChars = gsap.utils.toArray('.ix-hero__title .char');
  const heroShutters = gsap.utils.toArray('.ix-shutters i');
  const heroFooterItems = gsap.utils.toArray('.ix-hero__footer > *');
  const heroOverline = document.querySelector('.ix-overline');
  const portraitImage = portrait?.querySelector(':scope > img');
  const portraitCaption = portrait?.querySelector('figcaption');
  let heroOpening = null;
  let heroScroll = null;
  let heroIsOpening = false;

  /*
   * L'intro et le scrub ne doivent jamais initialiser les mêmes propriétés en
   * parallèle. Sinon le ScrollTrigger peut mémoriser l'état caché d'un `from()`
   * et le réappliquer au haut de la page après un refresh ou un retour arrière.
   */
  const resetHeroRestState = () => {
    gsap.killTweensOf([heroTitle, portrait, heroOverline, portraitImage, portraitCaption, ...heroTitleChars, ...heroFooterItems]);
    gsap.set(heroTitleChars, { yPercent: 0, rotation: 0, autoAlpha: 1 });
    gsap.set(heroTitle, { x: 0, y: 0, xPercent: 0, scale: 1, autoAlpha: 1 });
    gsap.set(portrait, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, autoAlpha: 1 });
    gsap.set(portraitImage, { scale: 1, autoAlpha: 1 });
    gsap.set(heroOverline, { x: 0, y: 0, autoAlpha: 1 });
    gsap.set(portraitCaption, { x: 0, y: 0, autoAlpha: 1 });
    gsap.set(heroFooterItems, { x: 0, y: 0, autoAlpha: 1 });
  };

  const createHeroScroll = () => {
    heroScroll?.scrollTrigger?.kill();
    heroScroll?.kill();
    ScrollTrigger.getById('ix-hero-scroll')?.kill();
    heroScroll = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'ix-hero-scroll',
        trigger: '.ix-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: .55,
        invalidateOnRefresh: true,
      },
    })
      .fromTo(heroTitleChars,
        { yPercent: 0, rotation: 0 },
        { yPercent: (index) => index % 2 ? -16 : 12, rotation: 0, duration: 1, immediateRender: false }, 0)
      .fromTo(heroTitle,
        { xPercent: 0, scale: 1 },
        { xPercent: -4, scale: .985, duration: 1, immediateRender: false }, 0)
      .fromTo(portrait,
        { xPercent: 0, yPercent: 0 },
        { xPercent: 9, yPercent: -13, duration: 1, immediateRender: false }, 0)
      .fromTo(heroOverline,
        { x: 0, autoAlpha: 1 },
        { x: -32, autoAlpha: .15, duration: .7, immediateRender: false }, 0)
      .fromTo(heroFooterItems,
        { y: 0, autoAlpha: 1 },
        { y: 42, autoAlpha: 0, stagger: .025, duration: .62, immediateRender: false }, .15);

    requestAnimationFrame(() => {
      heroScroll?.scrollTrigger?.refresh();
      heroScroll?.scrollTrigger?.update();
    });
  };

  const finishHeroOpening = () => {
    heroIsOpening = false;
    resetHeroRestState();
    createHeroScroll();
  };

  const revealHeroWithoutOpening = () => {
    heroOpening?.kill();
    heroOpening = null;
    heroIsOpening = false;
    gsap.set(heroShutters, { xPercent: (index) => index % 2 ? 102 : -102 });
    resetHeroRestState();
    createHeroScroll();
  };

  const playHeroOpening = () => {
    resetHeroRestState();
    heroIsOpening = true;
    heroOpening = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: finishHeroOpening,
    })
      .addLabel('opening', 0)
      .fromTo(heroShutters,
        { xPercent: 0 },
        { xPercent: (index) => index % 2 ? 102 : -102, duration: .78, stagger: .035 }, 'opening')
      .fromTo('.ix-nav',
        { y: -18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .52 }, 'opening+=.08')
      .fromTo(heroOverline,
        { y: 22, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .58 }, 'opening+=.13')
      .fromTo(heroTitleChars,
        { yPercent: 124, rotation: (index) => index % 2 ? 2 : -2 },
        { yPercent: 0, rotation: 0, duration: .92, stagger: .031 }, 'opening+=.15')
      .fromTo(portrait,
        { xPercent: 14, autoAlpha: 0 },
        { xPercent: 0, autoAlpha: 1, duration: 1.02 }, 'opening+=.25')
      .fromTo(portraitImage,
        { scale: 1.14 },
        { scale: 1, duration: 1.28 }, 'opening+=.25')
      .fromTo(portraitCaption,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .56 }, 'opening+=.62')
      .fromTo(heroFooterItems,
        { y: 26, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .68, stagger: .075 }, 'opening+=.48');
  };

  if (window.scrollY > 4) revealHeroWithoutOpening();
  else playHeroOpening();

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    requestAnimationFrame(revealHeroWithoutOpening);
  });

  /*
   * Les scènes sont créées uniquement lorsque leur section devient visible.
   * Ainsi GSAP ne peut jamais laisser du contenu en opacity:0 si ScrollTrigger
   * se charge tard, si la position de scroll est restaurée ou si un asset décale
   * la mise en page pendant l'initialisation.
   */
  const createSectionScene = (section, build, start = 'top 90%') => {
    if (!section) return;
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      build();
    };
    ScrollTrigger.create({
      trigger: section,
      start,
      once: true,
      onEnter: play,
      onEnterBack: play,
    });
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom <= 0) played = true;
    else if (bounds.top < innerHeight * .92) requestAnimationFrame(play);
  };

  const buildHeadingReveal = (section) => {
    const title = section.querySelector('[data-section-title]');
    const lines = title ? gsap.utils.toArray(title.querySelectorAll('.ix-title-line__inner')) : [];
    const copy = section.querySelector('.ix-section__head > p');
    return gsap.timeline({
      defaults: { ease: 'expo.out' },
    })
      .from(lines, { yPercent: 116, rotation: 1.5, duration: .88, stagger: .075, immediateRender: false })
      .from(copy, { y: 22, autoAlpha: 0, duration: .56, immediateRender: false }, '-=.5');
  };

  const storySection = document.querySelector('.ix-story');
  createSectionScene(storySection, () => {
    buildHeadingReveal(storySection)
      .from('.ix-story__stage', { xPercent: 5, clipPath: 'inset(0 0 100% 0)', duration: .9, immediateRender: false }, '-=.32')
      .from(storySteps[0].children, { y: 18, autoAlpha: 0, duration: .5, stagger: .045, immediateRender: false }, '-=.5');
  });

  storySteps.forEach((step, index) => ScrollTrigger.create({
    trigger: step,
    start: 'top 60%',
    end: 'bottom 40%',
    onEnter: () => showStory(index),
    onEnterBack: () => showStory(index),
  }));

  const workSection = document.querySelector('.ix-work');
  createSectionScene(workSection, () => {
    buildHeadingReveal(workSection)
      .from(projectButtons, { x: -30, autoAlpha: 0, duration: .58, stagger: .065, immediateRender: false }, '-=.34')
      .from('.ix-project-view__media', { xPercent: 5, clipPath: 'inset(0 0 100% 0)', duration: .84, immediateRender: false }, '-=.5')
      .from('.ix-project-view__meta > *', { y: 18, autoAlpha: 0, duration: .46, stagger: .04, immediateRender: false }, '-=.44')
      .set(projectButtons, { clearProps: 'transform,opacity,visibility' });
  });

  const skillsSection = document.querySelector('.ix-skills');
  createSectionScene(skillsSection, () => {
    buildHeadingReveal(skillsSection)
      .from(skillButtons, { x: -26, autoAlpha: 0, duration: .54, stagger: .055, immediateRender: false }, '-=.36')
      .from('.ix-skill-gauge', { xPercent: 4, clipPath: 'inset(0 0 100% 0)', duration: .82, immediateRender: false }, '-=.5')
      .from('.ix-dial', { scale: .76, rotation: -18, autoAlpha: 0, duration: .72, immediateRender: false }, '-=.48')
      .from(segmentEls, { scaleY: 0, autoAlpha: 0, duration: .32, stagger: .014, immediateRender: false }, '-=.4')
      .from('.ix-skill-evidence > *', { y: 16, autoAlpha: 0, duration: .44, stagger: .045, immediateRender: false }, '-=.28')
      .set(skillButtons, { clearProps: 'transform,opacity,visibility' });
  });

  const methodSection = document.querySelector('.ix-method');
  createSectionScene(methodSection, () => {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.ix-method__title .ix-title-line__inner', { yPercent: 116, duration: .84, stagger: .085, immediateRender: false })
      .from(methodSteps, { x: 28, autoAlpha: 0, duration: .56, stagger: .075, immediateRender: false }, '-=.5')
      .set(methodSteps, { clearProps: 'transform,opacity,visibility' });
  }, 'top 88%');

  let methodScrollIndex = 0;
  const syncMethodToScroll = (self) => {
    const index = Math.min(methodSteps.length - 1, Math.floor(self.progress * methodSteps.length));
    if (index === methodScrollIndex) return;
    methodScrollIndex = index;
    setMethod(index);
  };
  ScrollTrigger.create({
    trigger: methodSection,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: syncMethodToScroll,
    onRefresh: syncMethodToScroll,
    onLeaveBack: () => { methodScrollIndex = 0; setMethod(0); },
    onLeave: () => { methodScrollIndex = methodSteps.length - 1; setMethod(methodScrollIndex); },
  });

  const contactSection = document.querySelector('.ix-contact');
  createSectionScene(contactSection, () => {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.ix-contact__title .ix-word', { yPercent: 118, rotation: (index) => index % 2 ? 2 : -2, duration: .84, stagger: .11, immediateRender: false })
      .from('.ix-contact__aside', { x: 42, autoAlpha: 0, duration: .64, immediateRender: false }, '-=.5')
      .from('.ix-contact__aside .ix-actions a', { y: 14, autoAlpha: 0, duration: .4, stagger: .07, immediateRender: false }, '-=.34');
  }, 'top 86%');

  sectionTitles.filter((title) => !title.closest('.ix-method')).forEach((title, index) => {
    gsap.to(title, {
      xPercent: index % 2 ? 2.2 : -2.2,
      ease: 'none',
      scrollTrigger: { trigger: title.closest('.ix-section'), start: 'top bottom', end: 'bottom top', scrub: .8 },
    });
  });

  if (FINE) {
    const hero = document.querySelector('.ix-hero');
    const heroTitleWrap = document.querySelector('.ix-hero__title-wrap');
    const portraitX = gsap.quickTo(portrait, 'x', { duration: .8, ease: 'power3.out' });
    const portraitY = gsap.quickTo(portrait, 'y', { duration: .8, ease: 'power3.out' });
    const titleX = gsap.quickTo(heroTitle, 'x', { duration: .9, ease: 'power3.out' });
    const titleY = gsap.quickTo(heroTitle, 'y', { duration: .9, ease: 'power3.out' });
    hero.addEventListener('pointermove', (event) => {
      const x = event.clientX / innerWidth - .5;
      const y = event.clientY / innerHeight - .5;
      if (portrait.matches(':hover')) { portraitX(0); portraitY(0); }
      else { portraitX(x * -18); portraitY(y * -14); }
      titleX(x * 10); titleY(y * 7);
    });
    hero.addEventListener('pointerleave', () => { portraitX(0); portraitY(0); titleX(0); titleY(0); });

    const projectMedia = document.querySelector('.ix-project-view__media');
    const mediaRotateX = gsap.quickTo(projectMedia, 'rotationX', { duration: .6, ease: 'power3.out' });
    const mediaRotateY = gsap.quickTo(projectMedia, 'rotationY', { duration: .6, ease: 'power3.out' });
    projectMedia.addEventListener('pointermove', (event) => {
      const rect = projectMedia.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      mediaRotateX(y * -3.5); mediaRotateY(x * 3.5);
    });
    projectMedia.addEventListener('pointerleave', () => { mediaRotateX(0); mediaRotateY(0); });

    const addKinetic = (title, interactionTarget, {
      radius = 170,
      selector = '.char',
      strengthX = 24,
      strengthY = 16,
      rotation = 3,
      scale = .035,
      isEnabled = () => true
    } = {}) => {
      if (!title || !interactionTarget) return;

      let movers = null;
      let engaged = false;

      const getMovers = () => {
        if (movers) return movers;
        movers = gsap.utils.toArray(title.querySelectorAll(selector)).map((char) => ({
          char,
          x: gsap.quickTo(char, 'x', { duration: .34, ease: 'power3.out', overwrite: 'auto' }),
          y: gsap.quickTo(char, 'y', { duration: .34, ease: 'power3.out', overwrite: 'auto' }),
          r: gsap.quickTo(char, 'rotation', { duration: .34, ease: 'power3.out', overwrite: 'auto' }),
          s: gsap.quickTo(char, 'scale', { duration: .34, ease: 'power3.out', overwrite: 'auto' })
        }));
        return movers;
      };

      const reset = () => {
        if (!engaged || !movers) return;
        engaged = false;
        movers.forEach((mover) => {
          mover.x(0);
          mover.y(0);
          mover.r(0);
          mover.s(1);
        });
      };

      interactionTarget.addEventListener('pointermove', (event) => {
        if (!isEnabled(event)) {
          reset();
          return;
        }

        engaged = true;
        getMovers().forEach((mover) => {
          const rect = mover.char.getBoundingClientRect();
          const dx = rect.left + rect.width / 2 - event.clientX;
          const dy = rect.top + rect.height / 2 - event.clientY;
          const distance = Math.max(1, Math.hypot(dx, dy));
          const force = Math.max(0, 1 - distance / radius) ** 1.4;

          mover.x((dx / distance) * force * strengthX);
          mover.y((dy / distance) * force * strengthY);
          mover.r((dx < 0 ? -1 : 1) * force * rotation);
          mover.s(1 + force * scale);
        });
      });
      interactionTarget.addEventListener('pointerleave', reset);
    };
    addKinetic(heroTitle, heroTitleWrap, {
      radius: 280,
      strengthX: 44,
      strengthY: 28,
      rotation: 5.5,
      scale: .055,
      isEnabled: (event) => !heroOpening?.isActive() && !portrait?.contains(event.target)
    });
    addKinetic(contactTitle, contactTitle, {
      radius: 155,
      selector: '.ix-word',
      strengthX: 18,
      strengthY: 12,
      rotation: 2.5,
      scale: .025
    });
  }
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
  // Desktop : scroll horizontal pinné + chars qui se dispersent
  mm.add('(min-width: 769px)', () => {
    const split = SplitText.create(text, { type: 'chars,words' });
    let entered = false;
    const scrollTween = gsap.to(text, {
      xPercent: -100, ease: 'none',
      scrollTrigger: {
        trigger: wrap, pin: true, end: '+=1800', scrub: true, invalidateOnRefresh: true,
        // L'entrée ne se joue QU'UNE FOIS, au moment où la section se cale (pin), donc après qu'on y soit
        onEnter: () => {
          if (entered) return; entered = true;
          gsap.from(text, { yPercent: 90, autoAlpha: 0, duration: 1, ease: 'power3.out', overwrite: 'auto' });
        },
      },
    });
    split.chars.forEach((char) => {
      gsap.from(char, {
        yPercent: 'random(-180, 180)', rotation: 'random(-18, 18)', ease: 'back.out(1.2)',
        scrollTrigger: { trigger: char, containerAnimation: scrollTween, start: 'left 100%', end: 'left 35%', scrub: 1 },
      });
    });
    return () => split.revert();
  });
  // Mobile : phrase qui se révèle simplement (pas de pin, pas de vide)
  mm.add('(max-width: 768px)', () => {
    const split = SplitText.create(text, { type: 'lines', mask: 'lines' });
    gsap.from(split.lines, {
      yPercent: 110, stagger: 0.12, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: wrap, start: 'top 75%' },
    });
    return () => split.revert();
  });
}

/* ---------- HERO : intro punchy + vie permanente au repos + pulse au scroll ---------- */
function initHero() {
  if (!document.querySelector('.hero')) return;
  const portraitBox = document.querySelector('.hero__portrait');
  const stageLayers = ['0', '1', '2', '3'].map((s) => document.querySelector(`.hero__layer[data-stage="${s}"]`));
  const roles = gsap.utils.toArray('.hero__role');
  const lightTargets = '.hero__title, .hero__role, .lead, .btn--ghost, .hero__mark';
  const setRole = (i) => roles.forEach((r, idx) => r.classList.toggle('is-active', idx === i));
  setRole(0);

  // Thèmes par univers (fond + lueur + couleurs + POLICE/style), dans l'ordre de révélation
  const THEMES = [
    { bg: '#0a0a0b', glow: 'rgba(200,241,53,0.24)', fg: '#f4f4f2', accent: '#c8f135', font: "var(--font-display)", size: 'clamp(2.4rem,6.5vw,5.6rem)', weight: 600, tracking: '-0.03em' }, // Vraie photo (marque)
    { bg: '#0c1d12', glow: 'rgba(120,200,100,0.32)', fg: '#eaf6e8', accent: '#7ed957', font: "'Pixelify Sans', sans-serif", size: 'clamp(2.4rem,6.6vw,5.6rem)', weight: 700, tracking: '0.01em' }, // Minecraft
    { bg: '#efe6d2', glow: 'rgba(255,205,70,0.45)', fg: '#1a1408', accent: '#ff5a3c', font: "'Gloria Hallelujah', cursive", size: 'clamp(1.9rem,4.8vw,4rem)', weight: 400, tracking: '0' }, // Crayon (clair)
    { bg: '#141420', glow: 'rgba(180,120,255,0.34)', fg: '#ece8ff', accent: '#b478ff', font: "'Press Start 2P', monospace", size: 'clamp(1rem,2.6vw,2.3rem)', weight: 400, tracking: '0' }, // Pixel
    { bg: '#1c1206', glow: 'rgba(214,150,70,0.32)', fg: '#f4ead6', accent: '#e8a23c', font: "'Pirata One', system-ui", size: 'clamp(3rem,8vw,7.5rem)', weight: 400, tracking: '0.01em' }, // One Piece
  ];
  const applyFont = (t) => gsap.set('.hero__title', { fontFamily: t.font, fontSize: t.size, fontWeight: t.weight, letterSpacing: t.tracking });
  const setTheme = (t) => {
    gsap.set('.hero__bg', { backgroundColor: t.bg });
    gsap.set('.hero__glow', { backgroundColor: t.glow });
    gsap.set([...document.querySelectorAll(lightTargets)], { color: t.fg });
    gsap.set('.hero__title em', { color: t.accent });
    applyFont(t);
  };

  if (REDUCE) { gsap.set(stageLayers, { clipPath: 'circle(0% at 50% 50%)' }); setTheme(THEMES[4]); return; }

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
  gsap.to('.hero__layer', { keyframes: { y: [0, -12, 0, 9, 0], ease: 'none', easeEach: 'sine.inOut' }, duration: 9, repeat: -1, ease: 'none' });
  const markSpin = gsap.to('.hero__mark svg:first-child', { rotation: 360, duration: 16, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
  let roleIdx = 0;
  const cycleRoles = () => { roleIdx = (roleIdx + 1) % roles.length; setRole(roleIdx); };
  let roleTimer = setInterval(cycleRoles, 2200);

  // === Parallax souris ===
  if (FINE) {
    const pEls = gsap.utils.toArray('[data-parallax]');
    const qx = pEls.map((el) => gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }));
    const qy = pEls.map((el) => gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }));
    document.querySelector('.hero').addEventListener('pointermove', (e) => {
      const cx = e.clientX / innerWidth - 0.5;
      const cy = e.clientY / innerHeight - 0.5;
      pEls.forEach((el, i) => { const d = parseFloat(el.dataset.parallax); qx[i](cx * 40 * d); qy[i](cy * 40 * d); });
    });
  }

  // === HOVER : spotlight qui révèle aléatoirement un AUTRE univers (jamais celui déjà affiché) ===
  let currentImg = 0; // index de l'image actuellement visible (maj au scroll)
  if (FINE) {
    const peek = document.querySelector('.hero__peek');
    const pool = ['/profil.webp', '/profil2.webp', '/profil3.webp', '/profil4.webp'];
    let active = false;
    portraitBox.addEventListener('pointerenter', () => {
      let idx; do { idx = Math.floor(Math.random() * pool.length); } while (idx === currentImg);
      peek.style.backgroundImage = `url(${pool[idx]})`;
      active = true;
    });
    portraitBox.addEventListener('pointermove', (e) => {
      if (!active) return;
      const r = portraitBox.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      gsap.to(peek, { clipPath: `circle(22% at ${x}% ${y}%)`, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
    });
    portraitBox.addEventListener('pointerleave', () => {
      active = false;
      gsap.to(peek, { clipPath: 'circle(0% at 50% 50%)', duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
    });
  }

  // === SCROLL : voyage d'univers (révélation + thème + police assortis) ===
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero', start: 'top top', end: '+=170%', pin: true, anticipatePin: 1,
      invalidateOnRefresh: true, scrub: 0.4,
      onToggle: (self) => { if (self.isActive && roleTimer) { clearInterval(roleTimer); roleTimer = null; } },
      onUpdate: (self) => {
        if (!roleTimer) setRole(Math.min(roles.length - 1, Math.floor(self.progress * roles.length * 0.999)));
        markSpin.timeScale(1 + Math.abs(self.getVelocity() / 300));
        const pr = self.progress;
        currentImg = pr < 0.23 ? 0 : pr < 0.44 ? 1 : pr < 0.65 ? 2 : pr < 0.86 ? 3 : 4;
      },
    },
  });
  const reveal = (layer, t, at, d = 0.17) => {
    tl.to(layer, { clipPath: 'circle(0% at 50% 50%)', ease: 'power2.inOut', duration: d }, at)
      .to('.hero__bg', { backgroundColor: t.bg, ease: 'power1.inOut', duration: d }, at)
      .to('.hero__glow', { backgroundColor: t.glow, ease: 'power1.inOut', duration: d }, at)
      .to(lightTargets, { color: t.fg, ease: 'power1.inOut', duration: d }, at)
      .to('.hero__title em', { color: t.accent, ease: 'power1.inOut', duration: d }, at)
      // changement de POLICE/style synchronisé au milieu de la révélation
      .set('.hero__title', { fontFamily: t.font, fontSize: t.size, fontWeight: t.weight, letterSpacing: t.tracking }, at + d * 0.5);
  };
  reveal(stageLayers[0], THEMES[1], 0.08); // vraie photo → Minecraft
  reveal(stageLayers[1], THEMES[2], 0.30); // → Crayon
  reveal(stageLayers[2], THEMES[3], 0.52); // → Pixel
  reveal(stageLayers[3], THEMES[4], 0.74); // → One Piece
  // Sortie : le texte du hero s'efface (pas de rideau, pour laisser admirer l'entrée du manifeste)
  tl.to('.hero__intro, .hero__mark', { opacity: 0, ease: 'power2.in', duration: 0.12 }, 0.9);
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
    if (glow && sec.dataset.glow) gsap.to(glow, { backgroundColor: sec.dataset.glow, duration: 1, ease: 'power2.out', overwrite: 'auto' });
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
      url: 'crispy.kspynel.com', desc: "Site de commande pour une enseigne de restauration rapide premium. Interface gourmande, claire et fluide.",
      imgs: ['/visuals/showcase/crispy-1.webp', '/visuals/showcase/crispy-2.webp', '/visuals/showcase/crispy-3.webp'] },
    'visual-concept-1': { title: 'Vintage', cat: 'Site Web · E-commerce', year: '2026', client: 'Vintage Bénin', role: 'Web Design & Direction Artistique',
      url: 'vintage.bj', desc: "Maquette du site Vintage Bénin : achat-vente de pièces uniques de seconde main. Une direction rétro, colorée et vivante.",
      imgs: ['/visuals/showcase/vintage.webp'] },
  };
  const order = ['crispy', 'arbitra', 'scan360', 'nextgen', 'astro', 'visual-concept-1'];
  const items = order.map((id) => {
    const p = projects.find((x) => x.id === id) || {};
    const o = SC[id] || {};
    return {
      id, title: o.title || p.title, cat: o.cat || `${p.category} · ${p.year}`,
      client: o.client || p.client, role: o.role || p.role, desc: o.desc || p.description,
      url: o.url || `${id}.kspynel.com`, imgs: o.imgs || collectImages(p),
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
          <div class="browser__page">${p.imgs.map((s) => `<img src="${s}" alt="" loading="lazy" />`).join('')}</div>
        </div>
      </figure>
    </article>`).join('');

  gsap.matchMedia().add('(min-width: 821px)', () => {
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
  const track = document.getElementById('projets-grid');
  const section = document.getElementById('pslider');
  if (!track || !section) return;

  // ---- Lightbox (détail projet, défile via data-lenis-prevent) ----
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
    lbMedia.innerHTML = collectImages(p).map((s) => `<img class="lb-img" src="${s}" alt="${p.title}" loading="lazy" />`).join('');
    lb.scrollTop = 0;
    lb.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
  };
  const closeLB = () => {
    if (!lb) return;
    lb.classList.remove('is-open');
    document.documentElement.style.overflow = '';
  };
  document.getElementById('lb-close') && document.getElementById('lb-close').addEventListener('click', closeLB);
  lb && lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLB(); });

  const btns = gsap.utils.toArray('.filter__btn');
  const curEl = document.getElementById('pslide-current');
  const totEl = document.getElementById('pslide-total');
  const outer = (s) => s.querySelector('.pslide__outer');
  const inner = (s) => s.querySelector('.pslide__inner');
  const bgOf = (s) => s.querySelector('.pslide__bg');

  let st = null, slideEls = [], current = -1, slideTl = null, sliderObs = null, animating = false;

  const renderSlides = (list) => {
    track.innerHTML = list.map((p, i) => `
      <div class="pslide" data-id="${p.id}">
        <div class="pslide__outer"><div class="pslide__inner">
          <div class="pslide__bg" style="background-image:url('${p.heroImage}')">
            <div class="pslide__content">
              <span class="pslide__num pslide__anim">${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}</span>
              <h2 class="pslide__title pslide__anim">${p.title}</h2>
              <span class="pslide__cat pslide__anim">${p.category} · ${p.year}</span>
              <p class="pslide__desc pslide__anim">${p.description}</p>
              <a class="btn btn--primary pslide__view pslide__anim cursor-target" role="button" tabindex="0" data-id="${p.id}">Voir le projet <span class="btn__arrow">↗</span></a>
            </div>
          </div></div>
        </div>
      </div>`).join('');
    slideEls = gsap.utils.toArray('.pslide');
    if (totEl) totEl.textContent = String(list.length).padStart(2, '0');
    track.querySelectorAll('.pslide__view').forEach((el) => {
      const p = projects.find((x) => x.id === el.dataset.id);
      el.addEventListener('click', (e) => { e.preventDefault(); openLB(p); });
    });
  };

  const goto = (index, dir, onDone) => {
    if (index === current || !slideEls[index]) { onDone && onDone(); return; }
    const dF = dir === -1 ? -1 : 1;
    slideTl && slideTl.kill();
    slideTl = gsap.timeline({ defaults: { duration: 0.8, ease: 'power2.inOut' }, onComplete: () => onDone && onDone() });
    if (current >= 0 && slideEls[current]) {
      gsap.set(slideEls[current], { zIndex: 0 });
      slideTl.to(bgOf(slideEls[current]), { yPercent: -12 * dF }, 0).set(slideEls[current], { autoAlpha: 0 });
    }
    const s = slideEls[index];
    gsap.set(s, { autoAlpha: 1, zIndex: 1 });
    slideTl.fromTo([outer(s), inner(s)], { yPercent: (i) => (i ? -100 * dF : 100 * dF) }, { yPercent: 0 }, 0)
      .fromTo(bgOf(s), { yPercent: 12 * dF }, { yPercent: 0 }, 0)
      .fromTo(s.querySelectorAll('.pslide__anim'), { autoAlpha: 0, yPercent: 60 * dF }, { autoAlpha: 1, yPercent: 0, duration: 0.6, ease: 'power2', stagger: 0.05 }, 0.2);
    current = index;
    if (curEl) curEl.textContent = String(index + 1).padStart(2, '0');
  };

  // Slider PINNÉ : la section se fige plein écran, on parcourt les projets au scroll, sortie naturelle vers le footer
  const setupSlider = () => {
    if (st) { st.kill(); st = null; }
    current = -1;
    if (REDUCE) { gsap.set(slideEls, { clearProps: 'all' }); return; } // CSS montre les slides empilées
    gsap.set(slideEls, { autoAlpha: 0 });
    gsap.set(slideEls.map(outer), { yPercent: 100 });
    gsap.set(slideEls.map(inner), { yPercent: -100 });
    goto(0, 1);
    if (slideEls.length < 2) return;
    const n = slideEls.length;
    const idxFrom = (prog) => Math.round(gsap.utils.clamp(0, 1, prog) * (n - 1));
    st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: `+=${n * 110}%`, // ~1.1 écran par projet
      pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, ease: 'power1.inOut' },
      onUpdate: (self) => {
        const i = idxFrom(self.progress);
        if (i !== current) goto(i, i > current ? 1 : -1);
      },
    });
  };

  renderSlides(projects);
  setupSlider();

  // ---- Filtre : reconstruit le slider ----
  btns.forEach((btn) => btn.addEventListener('click', () => {
    btns.forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    const list = f === 'all' ? projects : projects.filter((p) => groupOf(p.category) === f);
    if (!list.length) return;
    renderSlides(list);
    setupSlider();
    ScrollTrigger.refresh();
    const top = section.offsetTop;
    window.__lenis ? window.__lenis.scrollTo(top) : window.scrollTo(0, top);
  }));

  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { setupSlider(); ScrollTrigger.refresh(); }, 250); });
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

/* ---------- Footer : vague qui rebondit élastiquement à l'arrivée (doc2) ---------- */
function initFooterWave() {
  const path = document.querySelector('#footer-wave-path');
  if (!path || REDUCE) return;
  const flat = 'M0 30 Q 360 30 720 30 T 1440 30';
  const wave = 'M0 30 Q 360 -18 720 30 T 1440 30';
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
    if (REDUCE) { el.textContent = target; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = Math.round(obj.v); },
    });
  });
}

/* ---------- Page /about : accordéon expertises (une ouverte à la fois) ---------- */
function initAbout() {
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
  const clock = document.getElementById('cotonou-time');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  }
  const form = document.getElementById('contact-form');
  if (!form) return;
  const btn = form.querySelector('.form__submit');
  const label = btn.querySelector('.btn__label') || btn;
  const status = document.getElementById('form-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    btn.disabled = true; status.textContent = '';
    label.textContent = 'Envoi...';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      label.textContent = 'Envoyé ✓';
      btn.classList.add('is-sent');
      status.textContent = 'Merci, je te réponds très vite.';
      form.reset();
    } catch {
      label.textContent = 'Réessayer';
      status.textContent = 'Oups, une erreur est survenue. Écris-moi directement à kspynel@gmail.com.';
      btn.disabled = false;
    }
  });
}

/* ---------- Transitions de page (doc12) : rideau MorphSVG + logotype ---------- */
function initPageTransition() {
  const overlay = document.getElementById('transition');
  const path = document.getElementById('transition-path');
  const logo = document.getElementById('transition-logo');
  if (!overlay || !path) return;
  const covered = 'M0 0 H100 V100 Q50 122 0 100 Z'; // couvre tout, bord bas convexe
  const open = 'M0 0 H100 V0 Q50 0 0 0 Z';           // retiré en haut

  // ENTER : le rideau (déjà couvert) se retire
  if (REDUCE) { overlay.style.visibility = 'hidden'; }
  else {
    gsap.set(path, { attr: { d: covered } });
    gsap.set(logo, { opacity: 1 });
    gsap.timeline()
      .to(logo, { opacity: 0, duration: 0.3, ease: 'power2.in' })
      .to(path, { duration: 0.8, ease: 'power4.inOut', morphSVG: open }, '-=0.1')
      .set(overlay, { visibility: 'hidden' });
  }

  // EXIT : au clic d'un lien interne, le rideau se referme puis navigue
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (a.target === '_blank' || a.hasAttribute('onclick')) return;
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (REDUCE) { window.location = href; return; }
      overlay.style.visibility = 'visible';
      gsap.timeline({ onComplete: () => { window.location = href; } })
        .set(path, { attr: { d: open } })
        .set(logo, { opacity: 0 })
        .to(path, { duration: 0.6, ease: 'power4.inOut', morphSVG: covered })
        .to(logo, { opacity: 1, duration: 0.25, ease: 'power2.out' }, '-=0.28');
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
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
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
