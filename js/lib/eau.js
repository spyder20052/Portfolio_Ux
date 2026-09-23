/**
 * eau — une nappe d'eau, calculee, rendue sur deux toiles.
 *
 * Une seule simulation sert trois choses a la fois :
 *   le fond      les taches de couleur du monde, vues a travers l'eau :
 *                la houle les deplace, donc elles ondulent
 *   la lumiere   les caustiques, ces filets de lumiere qu'on voit au
 *                fond d'une piscine, projetes par-dessus le travail
 *   le mouvement la pente de l'eau, lue par le ruban pour faire deriver
 *                les cartes — elles flottent au lieu d'etre posees
 *
 * Le calcul est la methode classique des rides : la hauteur suivante
 * d'un point est la moyenne de ses voisins moins sa hauteur precedente,
 * amortie. Une grille grossiere (une cellule pour seize pixels) suffit :
 * on la dessine en petit et on laisse le navigateur l'agrandir — c'est
 * ce flou qui fait l'eau, et c'est ce qui tient soixante images par
 * seconde sur un telephone.
 */

const AMORTI = 0.972;      // ce qui reste d'une onde d'une image a l'autre
const CELLULE = 18;        // pixels d'ecran par cellule
const MAX = 150;           // jamais plus de cellules que ca sur un cote
const REFRAC = 0.1;        // de combien la houle deplace ce qu'on voit, en cellules
const HAUT = 55;           // hauteur maximale d'une onde : au-dela, l'eau se casse
const TAU_TEINTE = 0.55;   // secondes pour prendre la couleur d'un visuel

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** Les trois taches du fond : elles derivent, lentement et sans retour. */
const TACHES = [
  { x: 0.34, y: 0.66, r: 0.62, vx: 0.031, vy: 0.019, a: 0.9 },
  { x: 0.49, y: 0.19, r: 0.55, vx: -0.024, vy: 0.027, a: 0.8 },
  { x: 0.81, y: 0.87, r: 0.48, vx: 0.019, vy: -0.023, a: 0.85 },
];

export function creeEau(toileFond, toileLumiere) {
  let nx = 0, ny = 0, W = 0, H = 0;
  let h1 = null, h2 = null, pix = null, pixL = null, img = null, imgL = null;
  const cf = toileFond.getContext('2d', { alpha: false });
  const cl = toileLumiere.getContext('2d');
  let temps = 0, derive = 0, courant = 0, agitation = 0;
  let sol = [226, 226, 226];
  const teintes = [[200, 200, 200], [200, 200, 200], [200, 200, 200]];
  const cibles = [[200, 200, 200], [200, 200, 200], [200, 200, 200]];

  function mesure(w, h) {
    W = Math.max(1, w); H = Math.max(1, h);
    nx = Math.min(MAX, Math.max(24, Math.round(W / CELLULE)));
    ny = Math.min(MAX, Math.max(24, Math.round(H / CELLULE)));
    toileFond.width = nx; toileFond.height = ny;
    toileLumiere.width = nx; toileLumiere.height = ny;
    h1 = new Float32Array(nx * ny);
    h2 = new Float32Array(nx * ny);
    img = cf.createImageData(nx, ny);
    imgL = cl.createImageData(nx, ny);
    pix = new Uint32Array(img.data.buffer);
    pixL = new Uint32Array(imgL.data.buffer);
  }

  /**
   * Le monde ou l'on est : le sol de l'eau, et les couleurs du visuel qui
   * passe. On ne les prend jamais pures — l'eau les delaye vers son sol,
   * sinon une affiche noire eteint la piece et le texte devient illisible.
   */
  function monde(solHex, cols, melange = 0.45) {
    sol = hex(solHex);
    cols.forEach((c, i) => {
      if (i > 2) return;
      const t = hex(c);
      cibles[i] = t.map((v, k) => Math.round(v + (sol[k] - v) * melange));
    });
  }

  /**
   * Une poussee dans l'eau, en pixels d'ecran. Elle est toujours etalee
   * sur plusieurs cellules : une impulsion sur une seule cellule excite
   * la grille a sa frequence limite et la fait grelotter en damier au
   * lieu de faire des ondes.
   */
  function pousse(x, y, force) {
    if (!h1) return;
    const cx = Math.round((x / W) * (nx - 1)), cy = Math.round((y / H) * (ny - 1));
    if (cx < 2 || cy < 2 || cx > nx - 3 || cy > ny - 3) return;
    const f = clamp(force, -14, 14);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const d = Math.hypot(i, j);
        if (d > 2.2) continue;
        h1[(cy + j) * nx + cx + i] += f * (1 - d / 2.6);
      }
    }
    agitation = Math.min(1, agitation + Math.abs(f) / 60);
  }

  /** Le courant : le defilement pousse l'eau, comme une main sous la surface. */
  function pousseCourant(v) { courant = clamp(v, -2200, 2200); }

  /** Une onde posee en douceur autour d'une cellule. */
  function pousseCellule(cx, cy, f) {
    for (let j = -2; j <= 2; j++) {
      const y = cy + j;
      if (y < 1 || y > ny - 2) continue;
      for (let i = -2; i <= 2; i++) {
        const x = cx + i;
        if (x < 1 || x > nx - 2) continue;
        const d = Math.hypot(i, j);
        if (d > 2.2) continue;
        h1[y * nx + x] += f * (1 - d / 2.6);
      }
    }
    agitation = Math.min(1, agitation + Math.abs(f) / 60);
  }

  function simule(dt) {
    // Le courant fait glisser toute la nappe, et amene de nouvelles rides.
    derive += (courant / CELLULE) * dt;
    const pas = Math.trunc(derive);
    if (pas) {
      derive -= pas;
      const d = clamp(pas, -3, 3);
      for (let y = 0; y < ny; y++) {
        const l = y * nx;
        if (d > 0) { h1.copyWithin(l, l + d, l + nx); h1.fill(0, l + nx - d, l + nx); }
        else { h1.copyWithin(l - d, l, l + nx + d); h1.fill(0, l, l - d); }
      }
    }
    // Le courant amene de nouvelles ondes par le bord d'ou il vient.
    // Elles se suivent le long d'une sinusoide lente : du bruit tire au
    // hasard, cellule par cellule, ne fait pas de la houle mais un
    // grelottement en damier.
    const force = Math.min(1, Math.abs(courant) / 700);
    if (force > 0.08) {
      const bord = courant > 0 ? nx - 5 : 4;
      const y = Math.round((ny - 7) * (0.5 + 0.5 * Math.sin(temps * 1.9))) + 3;
      pousseCellule(bord, y, Math.sin(temps * 5.5) * 7 * force);
    }

    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const i = y * nx + x;
        const moy = (h1[i - 1] + h1[i + 1] + h1[i - nx] + h1[i + nx]) * 0.25;
        // Un soupcon de lissage a chaque pas : sans lui, la grille garde
        // une oscillation d'une cellule sur deux, et le fond est un damier.
        const v = ((moy * 2 - h2[i]) * AMORTI) * 0.85 + moy * 0.15;
        h2[i] = v > HAUT ? HAUT : v < -HAUT ? -HAUT : v;
      }
    }
    const t = h1; h1 = h2; h2 = t;
    agitation *= Math.exp(-dt / 1.4);
  }

  /** La couleur du fond en un point, hors houle : le sol et ses trois taches. */
  function tache(k, x, y) {
    const T = TACHES[k];
    const cx = T.x + Math.sin(temps * T.vx * 6.28 + k) * 0.06;
    const cy = T.y + Math.cos(temps * T.vy * 6.28 + k * 2) * 0.05;
    const dx = (x - cx) * 1.15, dy = y - cy;
    const d = (dx * dx + dy * dy) / (T.r * T.r);
    return d >= 1 ? 0 : (1 - d) * (1 - d) * T.a;
  }

  function rend(dt) {
    // Les couleurs rejoignent celles du visuel du moment, sans a-coup.
    const k = 1 - Math.exp(-dt / TAU_TEINTE);
    for (let i = 0; i < 3; i++)
      for (let c = 0; c < 3; c++) teintes[i][c] += (cibles[i][c] - teintes[i][c]) * k;

    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = y * nx + x;
        // La pente de l'eau a cet endroit : elle refracte, et elle brille.
        const xa = x > 0 ? i - 1 : i, xb = x < nx - 1 ? i + 1 : i;
        const ya = y > 0 ? i - nx : i, yb = y < ny - 1 ? i + nx : i;
        // La pente est lue sur deux cellules de chaque cote : lue sur une
        // seule, elle laisse passer le grelottement de la grille et le
        // fond se met a damier.
        const xc = x > 1 ? i - 2 : xa, xd = x < nx - 2 ? i + 2 : xb;
        const yc = y > 1 ? i - 2 * nx : ya, yd = y < ny - 2 ? i + 2 * nx : yb;
        const px = (h1[xa] - h1[xb]) * 0.6 + (h1[xc] - h1[xd]) * 0.2;
        const py = (h1[ya] - h1[yb]) * 0.6 + (h1[yc] - h1[yd]) * 0.2;
        const u = (x + clamp(px * REFRAC, -3, 3)) / nx;
        const v = (y + clamp(py * REFRAC, -3, 3)) / ny;

        let r = sol[0], g = sol[1], b = sol[2];
        for (let t = 0; t < 3; t++) {
          const w = tache(t, u, v);
          if (w <= 0) continue;
          const c = teintes[t];
          r += (c[0] - r) * w; g += (c[1] - g) * w; b += (c[2] - b) * w;
        }
        // Le relief : la face qui regarde la lumiere s'eclaire, l'autre non.
        const ombre = clamp((px * 0.5 + py * 0.9) * 1.15, -24, 24);
        r = clamp(r + ombre, 0, 255); g = clamp(g + ombre, 0, 255); b = clamp(b + ombre, 0, 255);
        pix[i] = 0xff000000 | (b << 16) | (g << 8) | r;

        // Les caustiques : la ou l'eau se creuse, la lumiere se concentre.
        const lap = (h1[xa] + h1[xb] + h1[ya] + h1[yb] - 4 * h1[i]) * 0.6
          + (h1[xc] + h1[xd] + h1[yc] + h1[yd] - 4 * h1[i]) * 0.2;
        const l = clamp(lap * 13, 0, 210) | 0;
        pixL[i] = (l << 24) | 0x00ffffff;
      }
    }
    cf.putImageData(img, 0, 0);
    cl.putImageData(imgL, 0, 0);
  }

  function pas(dt) {
    if (!h1) return;
    temps += dt;
    simule(Math.min(dt, 0.05));
    rend(Math.min(dt, 0.05));
  }

  /** La pente de l'eau a un endroit de l'ecran : le ruban s'en sert pour
      faire deriver les cartes. */
  function pente(x, y, out) {
    out.x = 0; out.y = 0;
    if (!h1) return out;
    const cx = clamp(Math.round((x / W) * (nx - 1)), 1, nx - 2);
    const cy = clamp(Math.round((y / H) * (ny - 1)), 1, ny - 2);
    const i = cy * nx + cx;
    out.x = h1[i - 1] - h1[i + 1];
    out.y = h1[i - nx] - h1[i + nx];
    return out;
  }

  /** L'eau s'est-elle calmee ? Alors le ruban peut s'endormir. */
  const vivante = () => agitation > 0.004;

  function calme() { if (h1) { h1.fill(0); h2.fill(0); } agitation = 0; }

  return { mesure, monde, pousse, pousseCourant, pas, pente, vivante, calme };
}
