/* horloge.js — horloge virtuelle, injectée avant les scripts d'un site (Playwright add_init_script).
   Le site ne voit plus le temps réel : performance.now, Date.now, setTimeout/setInterval, requestAnimationFrame
   et toutes les animations (CSS, transitions, Web Animations) suivent un temps virtuel que le tournage avance image par image.
   On filme ainsi le vrai site, avec ses vraies animations, sans saccade et à n'importe quelle définition.
   API : await window.__horloge.avance(ms_absolu)  ·  window.__horloge.maintenant() */
(() => {
  'use strict';
  let now = 0;                                         // temps virtuel (ms)
  const reel = window.setTimeout.bind(window);         // le vrai temps, pour attendre le réseau
  const dateBase = Date.now();
  performance.now = () => now;
  Date.now = () => dateBase + now;

  // ---- minuteries
  let prochainId = 1;
  const minuteries = new Map();
  window.setTimeout = (fn, ms = 0, ...args) => { const id = prochainId++; minuteries.set(id, { at: now + Math.max(0, +ms || 0), fn, args }); return id; };
  window.setInterval = (fn, ms = 0, ...args) => { const id = prochainId++; const p = Math.max(1, +ms || 0); minuteries.set(id, { at: now + p, fn, args, periode: p }); return id; };
  window.clearTimeout = window.clearInterval = id => { minuteries.delete(id); };

  // ---- images d'animation
  let rafs = new Map(), rafId = 1;
  window.requestAnimationFrame = fn => { const id = rafId++; rafs.set(id, fn); return id; };
  window.cancelAnimationFrame = id => { rafs.delete(id); };

  // ---- animations : chacune reçoit son début virtuel, est mise en pause, puis placée à la main à chaque pas
  const debut = new WeakMap();
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    const a = animate.apply(this, args); debut.set(a, now); a.pause(); a.currentTime = 0; return a;
  };
  function synchronise() {
    for (const a of document.getAnimations()) {
      if (a.playState === 'idle') continue;
      if (!debut.has(a)) { debut.set(a, now); }
      const fin = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
      const local = (now - debut.get(a)) * (a.playbackRate || 1);
      if (Number.isFinite(fin) && local >= fin) { if (a.playState !== 'finished') { try { a.finish(); } catch (e) { /* déjà fini */ } } continue; }
      if (a.playState !== 'paused') a.pause();
      a.currentTime = Math.max(0, local);
    }
  }
  // laisse s'écouler toutes les promesses en attente (await, then) avant le pas suivant
  const vide = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });

  async function avance(cible) {
    for (let garde = 0; garde < 10000; garde++) {
      let suivante = null;
      for (const [id, m] of minuteries) if (m.at <= cible && (!suivante || m.at < suivante[1].at)) suivante = [id, m];
      if (!suivante) break;
      const [id, m] = suivante;
      now = Math.max(now, m.at);
      if (m.periode) m.at += m.periode; else minuteries.delete(id);
      try { m.fn(...m.args); } catch (e) { console.error(e); }
      synchronise(); await vide(); await vide();
    }
    now = Math.max(now, cible);
    const cbs = [...rafs.values()]; rafs = new Map();
    for (const fn of cbs) { try { fn(now); } catch (e) { console.error(e); } }
    await vide(); await vide();
    synchronise();
    await vide();
    synchronise();
  }
  // les images en cours de chargement (le réseau vit en temps réel) : on les attend avant de capturer, 4 s au plus
  const images = () => Promise.race([
    Promise.all([...document.images].filter(i => i.currentSrc && !(i.complete && i.naturalWidth))
      .map(i => new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }))
      .concat([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})))),
    new Promise(r => reel(r, 4000))]);
  window.__horloge = { avance, maintenant: () => now, synchronise, images };
})();
