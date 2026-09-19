/**
 * 03 — Le travail : elle traverse.
 *
 * Le hero finit par une evasion : la matiere sort de sa cage et occupe
 * l'ecran. Elle ne disparait pas pour autant. Ici, elle descend la page
 * le long d'un fil, s'arrete a chaque realisation, entre dedans — et
 * c'est par elle que le visuel se revele. Derriere elle le fil est en
 * couleur, devant il n'est qu'un trait : on voit ou l'on en est sans
 * qu'aucun compteur ne le dise.
 *
 * Trois regles tenues :
 *   — le defilement n'est jamais detourne. Elle est toujours a hauteur
 *     d'oeil, c'est la page qui passe sous elle.
 *   — une realisation ouverte le reste. On peut remonter pour relire.
 *   — sans script ni en mouvement reduit, tout est deja ouvert : le fil
 *     est un recit, pas une condition pour voir le travail.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease, courbeParPoints } from '../lib/courbe.js';

export default defineSection('travail', '[data-travail], .travail', (section) => {
  const svg = section.querySelector('[data-fil]');
  const reste = section.querySelector('[data-fil-reste]');
  const fait = section.querySelector('[data-fil-fait]');
  const masse = section.querySelector('[data-fil-masse]');
  const noyaux = masse ? [...masse.querySelectorAll('circle')] : [];
  const RAYONS = noyaux.map((n) => +n.getAttribute('r'));
  const action = section.querySelector('[data-travail-action]');
  const bande = section.querySelector('[data-suite]');
  const suite = [...section.querySelectorAll('[data-suite-une]')].map((el) => ({ el, s: 0, la: false }));
  const oeuvres = [...section.querySelectorAll('.oeuvre')].map((el) => ({
    el,
    vue: el.querySelector('.oeuvre__vue'),
    img: el.querySelector('.oeuvre__image'),
    y0: 0, y1: 0, ouvert: 0, pose: false, frappee: false, incl: 99,
  }));
  if (!svg || !oeuvres.length) return;

  /* ── Mouvement reduit : le fil n'a rien a raconter ────────────── */
  function poseTout() {
    section.classList.remove('est-scenarisee');
    svg.hidden = true;
    oeuvres.forEach((o) => {
      o.el.style.setProperty('--ouvre', '1');
      o.el.classList.add('est-ouverte', 'est-entiere');
    });
    suite.forEach((u) => u.el.classList.add('est-la'));
    action?.classList.add('est-pleine');
  }
  if (env.reduced) { poseTout(); return; }

  let W = 0, H = 0, chemin = null, ancres = [];
  let herY = 0, cible = 0;                 // sa hauteur sur le fil, lissee
  const main = { x: 0, y: 0, vu: false };  // la main du visiteur
  let penche = { x: 0, y: 0 };

  /* ── Mise en page : le fil passe par le centre de chaque visuel ─ */
  function mesure(profondeur = 0) {
    const r = section.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(section.offsetHeight);

    const haut = r.top + window.scrollY;

    // La bande des quatorze se dimensionne toute seule : il faut au fil
    // assez de longueur pour les egrener sans qu'elles se touchent.
    // Deux jambes horizontales fournissent deja l'essentiel ; le reste
    // se gagne en hauteur.
    if (bande && suite.length) {
      const petite = W < 720;
      const besoin = (petite ? 74 : 116) * (suite.length + 0.6);
      // Trois jambes, pas une : la longueur se gagne en largeur, et la
      // bande reste courte. Avec une seule, il fallait dix-huit cents
      // pixels de haut pour quatorze vignettes — un desert.
      const jambe = W * 0.72;
      const vertical = 3 * Math.sqrt(Math.max(0, (besoin / 3) ** 2 - jambe ** 2));
      // Le plancher tient compte des deux rangs que dessinent les deux
      // jambes : sous 470 px ils se touchent, quelle que soit la largeur.
      bande.style.height = `${Math.round(clamp(vertical + 170, 440, 1700))}px`;
    }

    ancres = [];
    // Elle vient d'en haut, dans l'axe de la page.
    ancres.push({ x: W / 2, y: -40 });
    for (const o of oeuvres) {
      const b = o.vue.getBoundingClientRect();
      o.y0 = b.top + window.scrollY - haut;
      o.y1 = o.y0 + b.height;
      ancres.push({ x: b.left + b.width / 2 - r.left, y: o.y0 + b.height / 2 });
    }
    // La bande des quatorze : le fil y fait une grande boucle, et
    // c'est sur elle qu'elles sont egrenees.
    let bandeHaut = 0, bandeBas = 0;
    if (bande && suite.length) {
      const bb = bande.getBoundingClientRect();
      bandeHaut = bb.top + window.scrollY - haut;
      bandeBas = bandeHaut + bb.height;
      const dedans = bb.height;
      ancres.push({ x: W * 0.14, y: bandeHaut + dedans * 0.24 });
      ancres.push({ x: W * 0.86, y: bandeHaut + dedans * 0.54 });
      ancres.push({ x: W * 0.16, y: bandeHaut + dedans * 0.84 });
    }

    // Et elle finit dans le bouton.
    if (action) {
      const b = action.getBoundingClientRect();
      ancres.push({ x: b.left + 30 - r.left, y: b.top + window.scrollY - haut + b.height / 2 });
    }

    // Sur une colonne, tous les centres sont alignes : le fil serait
    // une barre. On glisse alors un point entre chaque paire, ecarte
    // d'un cote puis de l'autre — elle serpente au lieu de tomber.
    const serpente = [];
    for (let i = 0; i < ancres.length; i++) {
      serpente.push(ancres[i]);
      const b = ancres[i + 1];
      if (!b) continue;
      if (Math.abs(b.x - ancres[i].x) < W * 0.08) {
        serpente.push({ x: W / 2 + (i % 2 ? -1 : 1) * W * 0.26, y: (ancres[i].y + b.y) / 2 });
      }
    }
    chemin = courbeParPoints(serpente);

    // On les pose sur la portion de fil qui traverse la bande, de part
    // et d'autre du trait. Un intervalle regulier en longueur ne suffit
    // pas : dans les virages, le fil revient sur lui-meme et deux
    // voisines se retrouvent cote a cote. On les ecarte donc ensuite,
    // comme on tient les noyaux de la matiere.
    if (bande && suite.length) {
      const dans = chemin.pts.filter((p) => p.y > bandeHaut + 30 && p.y < bandeBas - 20);
      if (dans.length > 2) {
        const s0 = dans[0].s, s1 = dans[dans.length - 1].s;
        const petite = W < 720;
        const bb = bande.getBoundingClientRect();
        const bg = bb.left - r.left, bw = bb.width, bh = bb.height;
        const MARGE = petite ? 10 : 16;

        const boites = suite.map((u, i) => {
          const im = u.el.querySelector('img');
          const large = (petite ? 52 : 78) + ((i * 7) % 3) * (petite ? 6 : 13);
          const haute = large * (im.height / im.width || 1);
          const cible = s0 + (s1 - s0) * ((i + 0.5) / suite.length);
          const p = pointDeLongueur(cible);
          const cote = i % 2 ? 1 : -1;
          const ecart = (petite ? 30 : 44) * cote;
          u.s = cible;
          return { u, large, haute,
                   x: p.x - bg + Math.sin(p.a) * -ecart,
                   y: p.y - bandeHaut + Math.cos(p.a) * ecart };
        });

        // On separe librement, sans les contraindre : recadrer a chaque
        // passe defaisait le travail de la precedente, et une paire
        // finissait toujours collee.
        for (let k = 0; k < 14; k++) {
          for (let i = 0; i < boites.length; i++) {
            for (let m = i + 1; m < boites.length; m++) {
              const a = boites[i], b2 = boites[m];
              const dx = b2.x - a.x, dy = b2.y - a.y;
              const mx = (a.large + b2.large) / 2 + MARGE;
              const my = (a.haute + b2.haute) / 2 + MARGE;
              const px = mx - Math.abs(dx), py = my - Math.abs(dy);
              if (px <= 0 || py <= 0) continue;          // elles ne se touchent pas
              if (px / mx < py / my) {
                const d = (dx < 0 ? -px : px) / 2 || px / 2;
                a.x -= d; b2.x += d;
              } else {
                const d = (dy < 0 ? -py : py) / 2 || py / 2;
                a.y -= d; b2.y += d;
              }
            }
          }
          // Seule la largeur est une vraie limite : la page ne defile
          // pas de cote. La hauteur, elle, s'ajuste apres coup.
          for (const b2 of boites) b2.x = clamp(b2.x, b2.large / 2 + 4, bw - b2.large / 2 - 4);
        }

        // La bande prend la hauteur de ce qu'elle contient, et tout est
        // recale dessus : personne n'est pousse dehors.
        let hautMin = Infinity, basMax = -Infinity;
        for (const b2 of boites) {
          hautMin = Math.min(hautMin, b2.y - b2.haute / 2);
          basMax = Math.max(basMax, b2.y + b2.haute / 2);
        }
        const MARGE_H = petite ? 40 : 70;
        const decale = MARGE_H - hautMin;
        for (const b2 of boites) b2.y += decale;
        const hauteurJuste = Math.round(basMax - hautMin + MARGE_H * 2);
        // Changer sa hauteur deplace tout ce qui suit — le bouton, donc
        // la fin du fil. On remesure une fois, pas davantage.
        if (Math.abs(hauteurJuste - Math.round(bh)) > 4 && profondeur < 2) {
          bande.style.height = `${hauteurJuste}px`;
          mesure(profondeur + 1);
          return;
        }
        bande.style.height = `${hauteurJuste}px`;

        boites.forEach((b2, i) => {
          b2.u.el.style.setProperty('--t', `${b2.large.toFixed(0)}px`);
          b2.u.el.style.setProperty('--r', `${(((i * 37) % 11) - 5) * 0.9}deg`);
          b2.u.el.style.left = `${b2.x.toFixed(1)}px`;
          b2.u.el.style.top = `${b2.y.toFixed(1)}px`;
        });
      }
    }
  }

  /**
   * Le choc. L'image s'arrondit jusqu'a la capsule, se tasse, puis
   * revient : c'est la forme du site qui la traverse une seconde. Elle
   * ne parait pas de loin, elle est touchee.
   */
  function frappe(o) {
    if (!o.img?.animate) return;
    o.img.animate([
      { borderRadius: '12px', scale: '1' },
      { borderRadius: '42px', scale: '0.978', offset: 0.32 },
      { borderRadius: '18px', scale: '1.006', offset: 0.68 },
      { borderRadius: '12px', scale: '1' },
    ], { duration: 820, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  /** Le point situe a cette longueur depuis le depart du fil. */
  function pointDeLongueur(cible) {
    const pts = chemin.pts;
    let lo = 0, hi = pts.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s < cible) lo = m; else hi = m; }
    const A = pts[lo], B = pts[hi], f = clamp((cible - A.s) / ((B.s - A.s) || 1), 0, 1);
    return { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, a: A.a };
  }

  /** Le point du fil a cette hauteur : le fil descend, donc y est trie. */
  function surLeFil(y) {
    const pts = chemin.pts;
    if (!pts.length) return { x: W / 2, y, s: 0 };
    let lo = 0, hi = pts.length - 1;
    if (y <= pts[0].y) return { ...pts[0], s: 0 };
    if (y >= pts[hi].y) return { ...pts[hi], s: chemin.length };
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].y < y) lo = m; else hi = m; }
    const A = pts[lo], B = pts[hi], f = clamp((y - A.y) / ((B.y - A.y) || 1), 0, 1);
    return { x: A.x + (B.x - A.x) * f, y, s: A.s + (B.s - A.s) * f };
  }

  /* ── Boucle ────────────────────────────────────────────────────── */
  let raf = 0, last = 0, running = false, visible = false;
  let dernierVb = '', dernierReste = -1;

  function rend(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;

    const r = section.getBoundingClientRect();
    // La fenetre du dessin se cale sur l'ecran : les coordonnees du fil
    // restent celles de la section, et rien n'est peint hors champ.
    const vb = `${(-r.left).toFixed(1)} ${(-r.top).toFixed(1)} ${window.innerWidth} ${window.innerHeight}`;
    if (vb !== dernierVb) { svg.setAttribute('viewBox', vb); dernierVb = vb; }

    // Elle est a hauteur d'oeil : c'est la page qui passe sous elle.
    // Sauf tout en bas, ou le regard ne peut plus descendre : sur le
    // dernier demi-ecran elle prend de l'avance, sinon elle n'arrive
    // jamais au bouton et le voyage reste sans fin.
    const bas = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
    const rab = clamp(1 - bas / (window.innerHeight * 0.5), 0, 1);
    cible = window.innerHeight * (0.5 + rab * 0.52) - r.top;
    herY += (cible - herY) * ease(dt, 0.09);
    const pt = surLeFil(herY);

    // Le fil derriere elle prend la couleur, devant il reste un trait.
    // On n'ecrit que si ca change vraiment : au repos, rien a repeindre.
    const restant = chemin.length - pt.s;
    if (Math.abs(restant - dernierReste) > 0.8) {
      fait.style.strokeDashoffset = restant.toFixed(1);
      dernierReste = restant;
    }

    // Chaque realisation s'ouvre a son arrivee, et ne se referme pas :
    // on doit pouvoir remonter pour relire.
    let dedans = 0;
    for (const o of oeuvres) {
      const h = o.y1 - o.y0;
      const ouvre = smooth(o.y0 - h * 0.28, o.y0 + h * 0.42, herY);
      if (ouvre > o.ouvert) {
        o.ouvert = ouvre;
        o.el.style.setProperty('--ouvre', ouvre.toFixed(3));
        if (ouvre > 0.02 && !o.pose) { o.pose = true; o.el.classList.add('est-ouverte'); }
        // Le contact. Elle ne fait pas apparaitre le visuel de loin :
        // elle le touche, et il repond — il s'arrondit une seconde
        // comme une capsule, encaisse, puis reprend sa forme.
        if (ouvre > 0.45 && !o.frappee) { o.frappee = true; frappe(o); }
        // Entierement ouverte : on retire le masque, il n'a plus rien a
        // decouper et il coute une passe de composition a chaque image.
        if (ouvre > 0.999) o.el.classList.add('est-entiere');
      }

      // La profondeur : le visuel s'incline selon sa place a l'ecran.
      // Il se presente en montant, nous fait face au milieu, se couche
      // en sortant. C'est la seule chose qui donne une epaisseur a la
      // page — et elle ne coute qu'une rotation.
      const milieu = (o.y0 + o.y1) / 2 - (herY - window.innerHeight * 0.5) - window.innerHeight * 0.5;
      const incl = clamp(milieu / (window.innerHeight * 0.85), -1, 1);
      if (Math.abs(incl - o.incl) > 0.004) {
        o.incl = incl;
        o.vue.style.setProperty('--incl', incl.toFixed(3));
      }
      // Elle est dans le cadre : elle s'arrondit et gonfle. Entre deux,
      // elle s'etire en goutte — c'est le meme corps qui se faufile.
      dedans = Math.max(dedans, smooth(o.y0 - 40, o.y0 + h * 0.3, herY) * (1 - smooth(o.y1 - h * 0.3, o.y1 + 40, herY)));
    }

    // Elle sent la main, comme dans le hero — mais calmement : ici elle
    // est curieuse, elle ne fuit pas.
    let vx = 0, vy = 0;
    if (main.vu) {
      const dx = main.x - r.left - pt.x, dy = main.y - r.top - pt.y;
      const d = Math.hypot(dx, dy) || 1;
      const pres = 1 - smooth(120, 520, d);
      vx = (dx / d) * pres * 16; vy = (dy / d) * pres * 16;
    }
    penche.x += (vx - penche.x) * ease(dt, 0.14);
    penche.y += (vy - penche.y) * ease(dt, 0.14);

    // Entre deux realisations elle se faufile : mince, etiree, pressee.
    // Dans le cadre elle s'arrondit et prend toute sa taille. C'est le
    // meme corps, et c'est lui qui donne le rythme de la descente.
    const t = now / 1000;
    const large = 0.55 + dedans * 0.85;
    const haute = 1.7 - dedans * 0.85;
    noyaux.forEach((n, i) => {
      const a = t * (0.8 + i * 0.22) + i * 2.1;
      n.setAttribute('cx', (pt.x + penche.x + Math.cos(a) * 7 * large).toFixed(1));
      n.setAttribute('cy', (pt.y + penche.y + Math.sin(a * 1.2) * 13 * haute).toFixed(1));
      n.setAttribute('r', (RAYONS[i] * (0.78 + dedans * 0.55)).toFixed(1));
    });

    // Les quatorze arrivent une a une, quand elle passe devant elles.
    for (const u of suite) {
      if (!u.la && pt.s > u.s - 40) { u.la = true; u.el.classList.add('est-la'); }
    }

    // Le bout du voyage : elle se pose dans le bouton, qui l'accueille.
    if (action) {
      const arrivee = pt.s / chemin.length > 0.985;
      action.classList.toggle('est-pleine', arrivee);
      masse.style.opacity = arrivee ? '0' : '1';
    }

    raf = requestAnimationFrame(rend);
  }

  function reveille() {
    if (running || !visible || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(rend);
  }
  function dors() { cancelAnimationFrame(raf); raf = 0; running = false; }

  /* ── Branchements ──────────────────────────────────────────────── */
  const onScroll = () => reveille();
  const onResize = () => { mesure(); reveille(); };
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    main.x = e.clientX; main.y = e.clientY; main.vu = true;
  };
  const onLeave = () => { main.vu = false; };
  const onCache = () => { if (document.hidden) dors(); else { onResize(); } };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    // Fixe, il couvrirait le reste du site : hors de la section, il
    // n'existe pas.
    svg.style.display = visible ? '' : 'none';
    if (visible) { mesure(); reveille(); } else dors();
  }, { rootMargin: '25% 0px' });
  io.observe(section);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onCache);
  // Les visuels arrivent apres : leur hauteur change le trace du fil.
  section.querySelectorAll('.oeuvre__vue img').forEach((i) => {
    if (!i.complete) i.addEventListener('load', onResize, { once: true });
  });
  const stopEnv = onEnvChange(() => { if (env.reduced) { dors(); poseTout(); } });

  // A partir d'ici, le script prend la main : c'est lui qui ouvre.
  section.classList.add('est-scenarisee');
  svg.style.display = 'none';
  mesure();
  herY = window.innerHeight * 0.5 - section.getBoundingClientRect().top;

  return () => {
    dors(); io.disconnect(); stopEnv?.();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onCache);
  };
});
