/**
 * marquee — bandeau defilant, boucle sans couture.
 *
 * Duplique le groupe jusqu'a couvrir deux fois la largeur visible,
 * puis translate. Se met en pause au survol et au focus clavier.
 * Immobile en mouvement reduit : le contenu reste lisible et
 * atteignable au defilement horizontal natif.
 */
import { env } from './env.js';

export function initMarquee(root, { speed = 60, direction = 1 } = {}) {
  const track = root.querySelector('.marquee__track');
  const group = track?.querySelector('.marquee__group');
  if (!track || !group) return () => {};

  if (env.reduced) {
    root.style.overflowX = 'auto';
    return () => {};
  }

  // Assez de copies pour que la boucle ne montre jamais de vide.
  const needed = Math.ceil((root.offsetWidth * 2) / Math.max(group.offsetWidth, 1)) + 1;
  for (let i = 0; i < needed; i++) {
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }

  const span = group.offsetWidth;
  let offset = 0;
  let last = performance.now();
  let paused = false;
  let frame = 0;

  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused) {
      offset -= speed * dt * direction;
      if (Math.abs(offset) >= span) offset += span * Math.sign(direction || 1);
      track.style.transform = `translate3d(${offset}px,0,0)`;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  const pause = () => { paused = true; };
  const play  = () => { paused = false; last = performance.now(); };
  root.addEventListener('pointerenter', pause);
  root.addEventListener('pointerleave', play);
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', play);

  return () => {
    cancelAnimationFrame(frame);
    root.removeEventListener('pointerenter', pause);
    root.removeEventListener('pointerleave', play);
    root.removeEventListener('focusin', pause);
    root.removeEventListener('focusout', play);
  };
}
