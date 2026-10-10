/**
 * matiere — la meme matiere que dans le titre, dans une autre cage.
 *
 * Quatre noyaux fondus par un filtre, tenus les uns aux autres : une
 * seule masse, jamais quatre billes. Elle derive, cogne les parois,
 * vient voir une main qui s'approche doucement et detale si la main
 * arrive vite. Quand sa cage s'allonge, elle s'y etale.
 *
 * Le hero a la sienne, ecrite dans sa section et validee ; celle-ci est
 * autonome pour ne pas y toucher. Les regles sont les memes.
 */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/**
 * @param {SVGElement} svg
 * @param {{ancre?: number}} [options]
 *        `ancre` : la matiere a un lit. Un ressort ramene sa masse au
 *        centre de la cage, et sa derive est bornee a plus ou moins
 *        `ancre` fois la largeur de la cage (0,2 : un cinquieme de
 *        chaque cote). Elle vit toujours — elle cogne, vient voir, fuit —
 *        mais elle revient. Sans l'option, elle derive dans toute la
 *        cage, comme avant.
 */
export function creeMatiere(svg, { ancre = 0 } = {}) {
  const noyaux = [...svg.querySelectorAll('circle')];
  const blobs = noyaux.map((el, i) => {
    const a = (i / noyaux.length) * Math.PI * 2;
    return { el, x: 0, y: 0, vx: Math.cos(a * 2.3 + 1) * 14 + 4, vy: Math.sin(a * 1.7) * 12 + 3, r: 10 };
  });
  const liens = blobs.slice(1).map((b, i) => ({ a: blobs[i], b }));
  let W = 0, H = 0, pose = false;

  function cage(w, h) {
    W = Math.max(1, w); H = Math.max(1, h);
    svg.setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
    const r = H * 0.33;
    blobs.forEach((b, i) => {
      b.r = r * [1, 0.9, 0.82, 0.74][i % 4];
      b.el.setAttribute('r', b.r.toFixed(1));
      if (!pose) { b.x = W / 2 + Math.cos(i) * r * 0.5; b.y = H / 2 + Math.sin(i) * r * 0.3; }
    });
    pose = true;
  }

  /** Les maillons restent a portee : la masse s'etire sans se couper. */
  function relie() {
    for (let k = 0; k < 3; k++) {
      for (const l of liens) {
        const max = (l.a.r + l.b.r) * 0.72;
        const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= max) continue;
        const c = (d - max) / 2, ux = dx / d, uy = dy / d;
        l.a.x += ux * c; l.a.y += uy * c;
        l.b.x -= ux * c; l.b.y -= uy * c;
      }
    }
  }

  /**
   * @param {number} dt
   * @param {{x:number,y:number,v:number,dedans:boolean}|null} main
   *        position dans la cage, vitesse en pixels par seconde
   */
  function pas(dt, main) {
    if (!W) return;
    const d = Math.min(dt, 0.05);
    if (main && main.dedans) {
      // Approchee doucement, elle vient voir ; approchee vite, elle fuit.
      const peur = clamp((main.v - 320) / 700, 0, 1);
      const sens = 1 - 2 * peur;
      for (const b of blobs) {
        const dx = main.x - b.x, dy = main.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        const pres = 1 - clamp(dist / (W * 0.9), 0, 1);
        const f = pres * (34 + peur * 190) * sens;
        b.vx += (dx / dist) * f * d;
        b.vy += (dy / dist) * f * d;
      }
    }
    // Le centre de la masse rappelle chaque noyau : serre en hauteur,
    // lache en largeur — elle epouse la capsule au lieu de faire une boule.
    let mx = 0, my = 0;
    for (const b of blobs) { mx += b.x; my += b.y; }
    mx /= blobs.length; my /= blobs.length;
    const cx = W / 2, cy = H / 2;
    // Ancree, elle est rappelee plus fort vers son lit, et la ou elle est
    // partie compte : loin du centre, le rappel grandit.
    const rappel = ancre ? 0.35 + 1.6 * Math.min(1, Math.abs(mx - cx) / (ancre * W)) : 0.35;
    for (const b of blobs) {
      b.vx += (mx - b.x) * 0.9 * d + (cx - b.x) * rappel * d;
      b.vy += (my - b.y) * 3.6 * d + (cy - b.y) * 1.2 * d;
      b.vx *= Math.exp(-d / 0.9); b.vy *= Math.exp(-d / 0.9);
      // Une vitesse de croisiere : sans elle, la matiere s'endort.
      const vit = Math.hypot(b.vx, b.vy);
      if (vit < 12) { b.vx += (Math.random() - 0.5) * 30 * d * 8; b.vy += (Math.random() - 0.5) * 18 * d * 8; }
      b.x += b.vx * d; b.y += b.vy * d;
      // Les parois de la capsule.
      if (b.x < b.r * 0.6) { b.x = b.r * 0.6; b.vx = Math.abs(b.vx); }
      if (b.x > W - b.r * 0.6) { b.x = W - b.r * 0.6; b.vx = -Math.abs(b.vx); }
      if (b.y < b.r * 0.55) { b.y = b.r * 0.55; b.vy = Math.abs(b.vy); }
      if (b.y > H - b.r * 0.55) { b.y = H - b.r * 0.55; b.vy = -Math.abs(b.vy); }
    }
    relie();
    if (ancre) {
      // La derive bornee : la masse ne depasse pas son lit. Au bord, elle
      // cogne, comme contre une paroi, et repart vers le centre.
      let gx = 0;
      for (const b of blobs) gx += b.x;
      gx /= blobs.length;
      const borne = ancre * W, exces = gx - cx;
      if (Math.abs(exces) > borne) {
        const corr = exces - Math.sign(exces) * borne;
        for (const b of blobs) { b.x -= corr; b.vx = -Math.sign(exces) * Math.abs(b.vx) * 0.6; }
      }
    }
    for (const b of blobs) {
      b.el.setAttribute('cx', b.x.toFixed(1));
      b.el.setAttribute('cy', b.y.toFixed(1));
    }
  }

  return { cage, pas };
}
