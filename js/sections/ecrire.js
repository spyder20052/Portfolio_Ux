/**
 * 07 — Ecrire.
 *
 * La matiere se pose. Elle arrive d'en haut, libre et grosse — ses
 * noyaux gonfles, la cage ouverte —, grossit au milieu de l'ecran, puis
 * la pastille du bouton se referme autour d'elle : le mot « Ecrire »
 * apparait, les faits et le pied aussi. Le bouton est son lit, et elle
 * y vit comme dans le titre : elle derive, cogne ses parois, vient voir
 * une main lente et fuit une main brusque (js/lib/matiere.js) — mais
 * ancree : son lit est le mot, un ressort l'y ramene et sa derive est
 * bornee a un cinquieme de la cage. Le mot, en encre, est evide dans
 * la matiere (le masque du dessin) : elle le contourne, il reste lisible
 * ou qu'elle soit.
 *
 * Le defilement reste natif, suivi avec un leger retard. Sans script ou
 * en mouvement reduit : la pastille fermee, la matiere posee.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';
import { creeMatiere } from '../lib/matiere.js';

const RETARD = 0.09;   // s, constante de temps du suivi
const COURSE = 1.6;    // hauteurs d'ecran de defilement
const PLEINE = 1.4;    // noyaux dessines, pastille fermee : plus gros que ceux de la simulation, la matiere remplit sa cage
const LIBRE = 0.9;     // noyaux dessines, cage ouverte : plus petits, la masse s'etire et montre ses bosses
const OUVERTE = 2.2;   // de combien la cage s'elargit quand la pastille est ouverte — en largeur surtout : la masse s'allonge, elle ne gonfle pas en boule
const HAUTE = 0.3;     // ... et en hauteur, un peu

export default defineSection('ecrire', '[data-ecrire]', (root) => {
  const vue = root.querySelector('[data-ecrire-vue]');
  const bouton = root.querySelector('[data-ecrire-bouton]');
  const goo = root.querySelector('[data-ecrire-goo]');
  const noyaux = goo ? [...goo.querySelectorAll('circle')] : [];
  const lettres = goo?.querySelector('[data-ecrire-lettres]');
  const creux = goo?.querySelector('[data-ecrire-creux]');
  const margePleine = goo?.querySelector('[data-ecrire-marge-pleine]');
  const margeRonde = goo?.querySelector('[data-ecrire-marge-ronde]');
  const ANCRE = 0.2;    // la derive de la matiere, en largeur de cage, de chaque cote de son lit
  const MARGE = 0.08;   // em : la marge entre les lettres et la matiere (jamais moins de 5,5 px)
  const FLOU = 1.65;    // la moitie ronde de la marge est un flou seuille : elle vaut 1,65 fois son ecart-type
  let actif = false, raf = 0, avant = 0, ys = 0, haut = 0, plage = 1, H = 0;
  let matiere = null, cageW = 0, cageH = 0, gonfle = 0, fin = false;
  let rayons = [];   // les rayons poses par la simulation ; le dessin en fait ce qu'il veut
  // Le dessin tel qu'il est ecrit dans la page : rendu a l'arret.
  const viewBox0 = goo?.getAttribute('viewBox');
  const noyaux0 = noyaux.map((n) => ['cx', 'cy', 'r'].map((a) => n.getAttribute(a)));
  let mx = 0, my = 0, mt = 0, vMain = 0, matiereT = 0;

  function mesure() {
    H = innerHeight;
    haut = root.getBoundingClientRect().top + scrollY;
    plage = Math.max(1, root.offsetHeight - H);
    root.style.setProperty('--ecrire-course', `${(H * COURSE).toFixed(0)}px`);
    const r = bouton.getBoundingClientRect();
    root.style.setProperty('--lb-h', `${(r.height / 2).toFixed(1)}px`);
    cageW = 0;   // la cage sera remesuree
    // Le mot et son creux : le dessin est en pixels des que le script a la
    // main, les deux textes prennent 20 % de la pastille (sans l'echelle
    // du bouton), et la marge suit.
    if (lettres && creux) {
      const k0 = parseFloat(bouton.style.getPropertyValue('--k')) || 1;
      const fs = (r.width / k0) * 0.2;
      lettres.style.fontSize = creux.style.fontSize = `${fs.toFixed(1)}px`;
      // La marge : une moitie en dilatation (les delies deviennent pleins),
      // une moitie en flou seuille (les angles s'arrondissent).
      const m = Math.max(5.5, fs * MARGE);
      margePleine?.setAttribute('radius', (m / 2).toFixed(2));
      margeRonde?.setAttribute('stdDeviation', (m / 2 / FLOU).toFixed(2));
    }
  }

  /* ── La matiere ───────────────────────────────────────────────── */
  function remue(dt) {
    if (!matiere || !bouton) return;
    const r = bouton.getBoundingClientRect();
    if (!r.width) return;
    const pres = mx > r.left - 260 && mx < r.right + 260 && my > r.top - 220 && my < r.bottom + 220;
    matiereT += dt || 0.016;
    // Loin de la main, trois fois moins souvent : le filtre de fusion est
    // ce qu'il y a de plus cher a redessiner ici.
    if (!pres && matiereT < 0.055) return;
    const pas = matiereT; matiereT = 0;
    // La cage est celle de la pastille au repos (sans l'echelle du
    // bouton), elargie tant que la pastille est ouverte : la matiere s'y
    // etale en lobes, et la fermeture la comprime dans la pastille. Le
    // dessin prend la taille de la cage, centre sur la pastille.
    const k = parseFloat(bouton.style.getPropertyValue('--k')) || 1;
    const w = (r.width / k) * (1 + gonfle * OUVERTE), h = (r.height / k) * (1 + gonfle * HAUTE);
    if (Math.abs(w - cageW) > 0.5 || Math.abs(h - cageH) > 0.5) {
      cageW = w; cageH = h; matiere.cage(w, h);
      rayons = noyaux.map((n) => parseFloat(n.getAttribute('r')));
      goo.style.width = `${w.toFixed(1)}px`; goo.style.height = `${h.toFixed(1)}px`;
    }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dedans = mx > r.left - 140 && mx < r.right + 140 && my > r.top - 100 && my < r.bottom + 100;
    matiere.pas(pas, { x: (mx - cx) / k + w / 2, y: (my - cy) / k + h / 2, v: vMain / k, dedans: dedans && mt > 0 });
    // Les noyaux dessines : petits tant que la cage est ouverte (la masse
    // s'etire, on voit ses bosses), pleins une fois la pastille fermee
    // (elle presse contre les parois). La simulation garde les siens.
    const taille = LIBRE + (PLEINE - LIBRE) * (1 - gonfle);
    noyaux.forEach((n, i) => n.setAttribute('r', ((rayons[i] || 0) * taille).toFixed(1)));
  }

  /* ── Une image ────────────────────────────────────────────────── */
  function dessine(y, dt) {
    const d = clamp(y / plage, 0, 1);
    // Elle descend et grossit, libre, puis se pose : la pastille se
    // referme sur elle entre 0,45 et 0,7 de la course.
    const pose = smooth(0.45, 0.7, d);
    const descend = smooth(0, 0.5, d);
    const ty = (-0.34 + 0.34 * descend) * H;
    const k = 1 + 0.35 * smooth(0.1, 0.45, d) * (1 - pose);
    bouton.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
    bouton.style.setProperty('--k', k.toFixed(4));
    bouton.style.setProperty('--ferme', pose.toFixed(3));
    gonfle = 1 - pose;
    bouton.toggleAttribute('data-ferme', pose >= 0.98);
    const f = d >= 0.74;
    if (f !== fin) { fin = f; root.toggleAttribute('data-fin', f); }
    remue(dt);
  }

  /* ── Le suivi ─────────────────────────────────────────────────── */
  function boucle(now) {
    raf = 0;
    const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 0.016;
    avant = now;
    const cible = scrollY - haut;
    ys += (cible - ys) * ease(dt, RETARD);
    if (Math.abs(cible - ys) < 0.25) ys = cible;
    dessine(ys, dt);
    // La boucle continue tant que la section est a l'ecran : la matiere
    // vit. Hors de l'ecran, elle dort.
    const r = root.getBoundingClientRect();
    const visible = r.bottom > 0 && r.top < innerHeight;
    if ((ys !== cible || visible) && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };
  const auPointeur = (e) => {
    if (!actif) return;
    const now = performance.now();
    const dt = mt ? Math.min(0.1, (now - mt) / 1000) : 0.016;
    vMain += (Math.hypot(e.clientX - mx, e.clientY - my) / dt - vMain) * 0.4;
    mx = e.clientX; my = e.clientY; mt = now;
    demande();
  };
  let minuteur = 0;
  const auRedim = () => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (actif) { mesure(); dessine(ys, 0.016); } }, 120); };

  function demarre() {
    if (actif || env.reduced || !bouton || !goo) return;
    actif = true;
    root.dataset.scene = '';
    mesure();
    matiere = creeMatiere(goo, { ancre: ANCRE });
    ys = scrollY - haut;
    dessine(ys, 0.016);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    addEventListener('pointermove', auPointeur, { passive: true });
    document.addEventListener('visibilitychange', demande);
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0; avant = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    removeEventListener('pointermove', auPointeur);
    document.removeEventListener('visibilitychange', demande);
    matiere = null; cageW = cageH = 0;
    delete root.dataset.scene;
    root.removeAttribute('data-fin'); fin = false;
    root.style.removeProperty('--ecrire-course'); root.style.removeProperty('--lb-h');
    bouton.removeAttribute('style'); bouton.removeAttribute('data-ferme');
    if (viewBox0) goo.setAttribute('viewBox', viewBox0);
    goo.removeAttribute('style');
    creux?.removeAttribute('style'); lettres?.removeAttribute('style');
    // A plat, le dessin est en unites de son viewBox (120 de large pour la
    // pastille) : la marge y est reposee pour valoir au moins 5,5 px.
    const lb = bouton.getBoundingClientRect().width || 120, m = Math.max(5.5, lb * 0.2 * MARGE) * 120 / lb;
    margePleine?.setAttribute('radius', (m / 2).toFixed(2));
    margeRonde?.setAttribute('stdDeviation', (m / 2 / FLOU).toFixed(2));
    noyaux.forEach((n, i) => ['cx', 'cy', 'r'].forEach((a, k) => n.setAttribute(a, noyaux0[i][k])));
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
