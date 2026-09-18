/**
 * 00 — La cinematique d'ouverture.
 *
 * Le recit du site commence ici, et il est tenu par un seul geste : le
 * visiteur entoure l'idee pour lui donner une forme. C'est lui qui
 * dessine la pastille du titre — et c'est de cette pastille que la
 * matiere s'echappera, tout en bas du hero.
 *
 *   1. une matiere libre derive et fuit la main
 *   2. « Entourez-la. » — une indication se dessine si l'on hesite
 *   3. le trace se referme, devient une capsule, et va se poser
 *      exactement sur la pastille du titre
 *
 * Le geste est volontairement tolerant : trois cents degres parcourus
 * autour de la matiere suffisent. Il n'y a rien a viser, rien a
 * refermer, et la matiere cesse de fuir des qu'on commence a dessiner —
 * sinon on lui courrait apres.
 *
 * Elle ne se joue qu'une fois par visite, jamais en mouvement reduit,
 * et se passe a tout moment.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';

const SVG = 'http://www.w3.org/2000/svg';
const CLE = 'kspynel:intro-vue';
const TOUR = Math.PI * 2;
const OBJECTIF = TOUR * 0.83;      // 300 degres : large, on ne doit pas viser
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default defineSection('intro', '[data-intro-scene]', (scene) => {
  const html = document.documentElement;

  // Elle ne se joue ni en mouvement reduit, ni deux fois.
  let deja = false;
  try { deja = sessionStorage.getItem(CLE) === '1'; } catch {}
  if (env.reduced || deja) { scene.remove(); return; }

  // Le hero attend : sa phrase ne se pose qu'apres.
  html.dataset.intro = 'hold';
  scene.hidden = false;

  const svg = scene.querySelector('[data-intro-svg]');
  const trace = scene.querySelector('[data-intro-trace]');
  const guide = scene.querySelector('[data-intro-guide]');
  const noyaux = [...scene.querySelectorAll('[data-intro-goo] circle')];
  const jauge = scene.querySelector('[data-intro-jauge]');
  const mot1 = scene.querySelector('[data-intro-mot1]');
  const mot2 = scene.querySelector('[data-intro-mot2]');
  const passer = scene.querySelector('[data-intro-passer]');

  // On ne parle pas de souris a un pouce : l'indication dit le geste
  // que la personne peut reellement faire.
  const auDoigt = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const petiteVoix = mot2.querySelector('small');
  if (petiteVoix) petiteVoix.textContent = auDoigt ? 'Un cercle du doigt suffit' : 'Un cercle \u00e0 la souris suffit';

  let W = 0, H = 0, cx = 0, cy = 0;          // la matiere
  let vx = 0, vy = 0, taille = 1;
  const points = [];                          // le trace en cours
  let long = 0;                               // le chemin parcouru
  let dessine = false, angle = 0, dernier = 0, fini = false;
  let ancre = null;                           // le centre autour duquel on tourne

  /**
   * Les rendez-vous de l'ouverture. Ils doivent tous pouvoir etre
   * annules d'un coup : sans cela, un mot programme avant le geste
   * reparaissait par-dessus la capture, et l'etat de la scene revenait
   * en arriere.
   */
  const rdv = [];
  const plusTard = (fn, ms) => { rdv.push(setTimeout(() => { if (!fini) fn(); }, ms)); };
  const oublie = () => { rdv.forEach(clearTimeout); rdv.length = 0; };

  function mesure() {
    W = window.innerWidth; H = window.innerHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // La matiere fait la taille d'une piece : assez grande pour qu'on
    // ait envie de l'entourer, assez petite pour qu'un geste suffise.
    taille = clamp(Math.min(W, H) * 0.075, 34, 72);
    noyaux.forEach((n, i) => n.setAttribute('r', (taille * [0.62, 0.52, 0.44][i]).toFixed(1)));
  }

  /* ── La matiere : elle derive, et elle fuit la main ─────────────── */
  const pointeur = { x: -1e4, y: -1e4, vu: false };
  function bouge(dt) {
    if (fini) return;
    // Cernee, elle se fige. C'est ce qu'on attend d'elle — et c'est
    // surtout la seule facon que le centre du geste reste le sien : si
    // elle derivait pendant qu'on tourne, on tournerait autour d'un
    // point qu'elle a quitte, et le cercle ne se fermerait jamais.
    if (dessine) {
      vx *= 1 - Math.min(1, dt * 6);
      vy *= 1 - Math.min(1, dt * 6);
      cx += vx * dt; cy += vy * dt;
      poseMatiere();
      return;
    }
    // Une derive lente, sans but : une idee ne tient pas en place.
    const t = performance.now() / 1000;
    vx += Math.cos(t * 0.7) * 26 * dt;
    vy += Math.sin(t * 0.53 + 1.3) * 22 * dt;

    // Elle fuit la main — mais plus des qu'on a commence a l'entourer :
    // sinon on lui courrait apres sans jamais pouvoir la cerner.
    if (pointeur.vu && !dessine) {
      const dx = cx - pointeur.x, dy = cy - pointeur.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < taille * 5) {
        const f = (1 - d / (taille * 5)) ** 2;
        vx += (dx / d) * f * 900 * dt;
        vy += (dy / d) * f * 900 * dt;
      }
    }
    // Un rappel vers le centre : elle ne doit jamais sortir du champ.
    vx += (W / 2 - cx) * 0.9 * dt;
    vy += (H / 2 - cy) * 0.9 * dt;
    vx *= 1 - Math.min(1, dt * 1.7);
    vy *= 1 - Math.min(1, dt * 1.7);
    cx = clamp(cx + vx * dt, taille * 2, W - taille * 2);
    cy = clamp(cy + vy * dt, taille * 2.6, H - taille * 3);
    poseMatiere();
  }

  function poseMatiere() {
    const t = performance.now() / 1000;
    const serre = dessine ? 0.4 : 1;           // cernee, elle se ramasse
    noyaux.forEach((n, i) => {
      const a = t * (0.9 + i * 0.25) + i * 2.2;
      n.setAttribute('cx', (cx + Math.cos(a) * taille * 0.3 * serre).toFixed(1));
      n.setAttribute('cy', (cy + Math.sin(a * 1.3) * taille * 0.22 * serre).toFixed(1));
    });
  }

  /* ── Le trace ──────────────────────────────────────────────────── */
  function chemin(pts) {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    return d;
  }

  function debut(e) {
    if (fini) return;
    dessine = true;
    angle = 0;
    points.length = 0;
    long = 0;
    ancre = { x: cx, y: cy };                  // on tourne autour d'elle, la ou elle est
    dernier = Math.atan2(e.clientY - ancre.y, e.clientX - ancre.x);
    points.push({ x: e.clientX, y: e.clientY });
    scene.dataset.etat = 'dessine';
    // La jauge se pose autour d'elle et part de la main : le visiteur
    // voit son propre geste se remplir.
    jauge.setAttribute('cx', ancre.x.toFixed(1));
    jauge.setAttribute('cy', ancre.y.toFixed(1));
    jauge.setAttribute('r', (taille * 2.3).toFixed(1));
    jauge.setAttribute('transform', `rotate(${(dernier * 180 / Math.PI).toFixed(1)} ${ancre.x.toFixed(1)} ${ancre.y.toFixed(1)})`);
    jauge.style.strokeDasharray = '0 1';
    // Le pointille cesse de se tracer et devient le rail de la jauge :
    // pendant le geste, il faut voir ou l'on va, pas une animation.
    guide.classList.remove('intro__guide--anime');
    guide.setAttribute('d', cercle(ancre.x, ancre.y, taille * 2.3));
    guide.style.opacity = '0.4';
    mot2.style.opacity = '0.35';          // le mot s'efface pendant le geste
  }

  function suit(e) {
    pointeur.x = e.clientX; pointeur.y = e.clientY; pointeur.vu = true;
    if (!dessine || fini) return;
    const p = points[points.length - 1];
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 3) return;
    points.push({ x: e.clientX, y: e.clientY });
    long += Math.hypot(e.clientX - p.x, e.clientY - p.y);

    // Trop pres du centre, un frisson de souris balaie un demi-tour :
    // on n'y compte pas d'angle. C'est ce qui fermait le cercle sur un
    // simple clic.
    const rayon = Math.hypot(e.clientX - ancre.x, e.clientY - ancre.y);
    if (rayon < taille * 1.15) { dernier = Math.atan2(e.clientY - ancre.y, e.clientX - ancre.x); return; }

    // L'angle parcouru autour de la matiere : c'est la seule mesure.
    // Peu importe la forme, peu importe qu'on referme.
    const a = Math.atan2(e.clientY - ancre.y, e.clientX - ancre.x);
    let d = a - dernier;
    if (d > Math.PI) d -= TOUR;
    if (d < -Math.PI) d += TOUR;
    angle += d;
    dernier = a;

    trace.setAttribute('d', chemin(points));
    const part = clamp(Math.abs(angle) / OBJECTIF, 0, 1);
    scene.style.setProperty('--part', part.toFixed(3));
    // Le cercle se remplit dans le sens ou l'on tourne : un decalage
    // negatif fait courir le trait en arriere du depart.
    jauge.style.strokeDasharray = `${part.toFixed(3)} 1`;
    jauge.style.strokeDashoffset = angle < 0 ? part.toFixed(3) : '0';
    // Un vrai tour, pas un sursaut : il faut aussi avoir parcouru du
    // chemin.
    if (part >= 1 && long > taille * 5) capture();
  }

  function fin() {
    if (fini) return;
    dessine = false;
    scene.dataset.etat = 'libre';
    mot2.style.opacity = '1';
    // Un tour inachevé s'efface : on recommence sans rien avoir casse.
    points.length = 0;
    angle = 0; long = 0;
    trace.setAttribute('d', '');
    scene.style.setProperty('--part', '0');
    jauge.style.strokeDasharray = '0 1';
    guide.style.opacity = '0';
    montreGuide(1600);
  }

  /* ── L'indication ──────────────────────────────────────────────── */
  let tGuide = 0;
  function montreGuide(delai) {
    clearTimeout(tGuide);
    tGuide = setTimeout(() => {
      if (fini || dessine) return;
      // Un cercle pointille se dessine autour d'elle : le geste attendu,
      // montre plutot qu'explique.
      const r = taille * 2.3;
      guide.setAttribute('d', cercle(cx, cy, r));
      guide.style.opacity = '';
      guide.classList.remove('intro__guide--anime');
      void guide.getBoundingClientRect();
      guide.classList.add('intro__guide--anime');
      montreGuide(4200);                        // il repasse tant qu'on hesite
    }, delai);
  }
  /**
   * Cercle et capsule s'ecrivent avec la meme suite de commandes — un
   * cercle n'est qu'une capsule sans cotes. C'est la condition pour que
   * le navigateur puisse passer de l'un a l'autre : deux chemins de
   * structures differentes ne s'interpolent pas, ils sautent.
   */
  function forme(x, y, w, h) {
    const r = h / 2, dx = Math.max(0, w / 2 - r);
    return `M${(x - dx).toFixed(1)},${(y - r).toFixed(1)}`
      + `h${(dx * 2).toFixed(1)}`
      + `a${r.toFixed(1)},${r.toFixed(1)} 0 0,1 0,${(r * 2).toFixed(1)}`
      + `h${(-dx * 2).toFixed(1)}`
      + `a${r.toFixed(1)},${r.toFixed(1)} 0 0,1 0,${(-r * 2).toFixed(1)}z`;
  }
  const cercle = (x, y, r) => forme(x, y, r * 2, r * 2);

  /* ── La capture ────────────────────────────────────────────────── */
  function capture() {
    if (fini) return;
    fini = true;
    dessine = false;
    scene.dataset.etat = 'pris';
    mot1.style.opacity = '0';
    mot2.style.opacity = '0';
    clearTimeout(tGuide);
    oublie();
    // L'animation du guide a une valeur finale : il faut la lui retirer,
    // sinon elle gagne sur le style en ligne et le guide reste affiche.
    guide.classList.remove('intro__guide--anime');
    guide.style.opacity = '0';

    // Le trace se regularise : le cercle du visiteur devient une forme.
    const r = taille * 2.2;
    trace.setAttribute('d', cercle(cx, cy, r));

    // Puis il va se poser exactement sur la pastille du titre. C'est la
    // meme forme : le visiteur a dessine la cage de la matiere.
    const cible = document.querySelector('[data-pill]')?.getBoundingClientRect();
    const fin2 = cible && cible.width
      ? { x: cible.left + cible.width / 2, y: cible.top + cible.height / 2, w: cible.width, h: cible.height }
      : { x: W / 2, y: H / 2, w: r * 2, h: r * 1.2 };

    trace.animate(
      [{ d: `path('${cercle(cx, cy, r)}')` },
       { d: `path('${forme(fin2.x, fin2.y, fin2.w, fin2.h)}')` }],
      { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' },
    );
    // La matiere suit sa cage.
    const goo = scene.querySelector('[data-intro-goo]');
    goo.animate(
      [{ transform: 'translate(0,0) scale(1)' },
       { transform: `translate(${(fin2.x - cx).toFixed(1)}px,${(fin2.y - cy).toFixed(1)}px) scale(${(fin2.h / (taille * 1.7)).toFixed(3)})`, transformOrigin: `${cx}px ${cy}px` }],
      { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' },
    );

    // Le trait s'efface juste avant la fin : c'est la vraie pastille du
    // titre, dessous, qui prend le relais — on ne doit pas voir deux
    // formes se superposer.
    trace.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: 260, delay: 700, easing: 'ease-out', fill: 'forwards' });
    setTimeout(termine, 880);
  }

  /** Le hero prend le relais : la phrase se pose autour de la forme. */
  function termine() {
    if (scene.dataset.etat === 'parti') return;
    scene.dataset.etat = 'parti';
    try { sessionStorage.setItem(CLE, '1'); } catch {}
    // Le hero reprend exactement ou l'ouverture s'arrete : la pastille
    // est deja a sa place, elle ne doit pas rejouer son entree. Sans ce
    // drapeau, elle repartirait de zero et l'on croirait a un
    // rechargement.
    html.dataset.fromIntro = '';
    window.dispatchEvent(new CustomEvent('kspynel:intro'));
    setTimeout(() => { arrete(); scene.remove(); }, 900);
  }

  /* ── Boucle ────────────────────────────────────────────────────── */
  let raf = 0, last = 0;
  function tourne(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    bouge(dt);
    raf = requestAnimationFrame(tourne);
  }

  /* ── Branchements ──────────────────────────────────────────────── */
  const onDown = (e) => {
    // Le bouton Passer n'est pas une surface a dessiner : sans cette
    // sortie, la capture du pointeur avale son clic.
    if (e.target.closest?.('[data-intro-passer]')) return;
    scene.setPointerCapture?.(e.pointerId);
    debut(e);
  };
  const onMove = (e) => suit(e);
  const onUp = () => fin();
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') termine(); };
  const onResize = () => { mesure(); poseMatiere(); };

  scene.addEventListener('pointerdown', onDown);
  scene.addEventListener('pointermove', onMove);
  scene.addEventListener('pointerup', onUp);
  scene.addEventListener('pointercancel', onUp);
  scene.addEventListener('pointerleave', onUp);
  passer.addEventListener('click', termine);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);

  function arrete() {
    cancelAnimationFrame(raf);
    oublie();
    clearTimeout(tGuide);
    clearTimeout(tSecours);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
  }

  // Filet : si personne ne joue, l'histoire avance quand meme.
  const tSecours = setTimeout(() => { if (!fini) capture(); }, 22000);

  mesure();
  cx = W / 2; cy = H * 0.46;
  poseMatiere();
  raf = requestAnimationFrame(tourne);
  // Les mots, puis l'invitation. Assez vite pour qu'on n'attende pas
  // son tour : l'ouverture dure trois secondes avant qu'on puisse agir.
  plusTard(() => { mot1.style.opacity = '1'; }, 420);
  plusTard(() => { mot1.style.opacity = '0'; }, 2700);
  plusTard(() => { mot2.style.opacity = '1'; scene.dataset.etat = 'libre'; }, 3100);
  montreGuide(3900);

  return arrete;
});
