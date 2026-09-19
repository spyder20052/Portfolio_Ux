#!/usr/bin/env python3
"""
Sonde du hero : verifie qu'aucune carte ne passe jamais sur ce qu'il faut lire.

La collision est testee contre les LIGNES DE TEXTE reellement ecrites, pas
contre la boite du texte : un titre centre est bien plus etroit que son
conteneur, et mesurer la boite ferait fuir les courbes pour rien.

    node ./node_modules/vite/bin/vite.js --port 5190     # dans un autre terminal
    python3 design-demos/verifie-hero.py

Les tailles couvrent les hauteurs reelles de Safari mobile (553, 664) et de
portable (610, 657), ou la barre du navigateur mange l'ecran.
"""
import asyncio
import sys
from playwright.async_api import async_playwright

URL = "http://localhost:5190/"
SORTIE = "design-demos/screenshots/"

TAILLES = [
    (1440, 900, "light", "hero-clair.png"),
    (1440, 900, "dark", "hero-sombre.png"),
    (1920, 1080, "light", "hero-1920.png"),
    (1366, 657, "light", None),
    (1280, 610, "light", None),
    (1024, 768, "light", None),
    (768, 1024, "light", "hero-768.png"),
    (412, 790, "light", None),
    (390, 844, "light", None),
    (390, 664, "light", "hero-390.png"),
    (375, 553, "light", "hero-375-court.png"),
    (360, 640, "light", None),
    (320, 568, "light", None),
]

SONDE = """()=>{
  const lignes = (el) => { const r = document.createRange(); r.selectNodeContents(el);
    return [...r.getClientRects()].filter((x) => x.width > 1 && x.height > 1); };
  const vu = (el) => el && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  const obstacles = [
    ...lignes(document.querySelector('[data-hero-title]')),
    ...lignes(document.querySelector('.hero__lead')),
    ...['[data-hero-cta]', '.nav__brand', '[data-theme-toggle]', '.nav__cta', '[data-pause]']
        .map((s) => document.querySelector(s)).filter(vu).map((el) => el.getBoundingClientRect()),
  ];
  const cartes = [...document.querySelectorAll('.chain__card')]
    .filter((c) => c.style.visibility === 'visible' && +c.style.opacity > 0.1);
  let touches = 0;
  for (const c of cartes) {
    const r = c.querySelector('.chain__face').getBoundingClientRect();
    if (obstacles.some((o) => r.right > o.left + 2 && r.left < o.right - 2 && r.bottom > o.top + 2 && r.top < o.bottom - 2)) touches++;
  }
  return { cartes: cartes.length, collisions: touches,
    hautes: cartes.filter((c) => c.getBoundingClientRect().top < innerHeight / 2).length,
    tailles: [...new Set(cartes.map((c) => c.style.getPropertyValue('--cw')))],
    // La matiere doit etre dans sa cage, et y rester tant qu'on n'a pas
    // defile : c'est tout le sujet de la scene.
    matiere: (() => {
      const pil = document.querySelector('[data-pill]');
      const noyaux = [...document.querySelectorAll('[data-pill] .goo circle')];
      if (!pil || !noyaux.length) return 'absente';
      const b = pil.getBoundingClientRect();
      const dehors = noyaux.filter((n) => {
        const r = n.getBoundingClientRect();
        return r.right < b.left - 4 || r.left > b.right + 4
            || r.bottom < b.top - 4 || r.top > b.bottom + 4;
      }).length;
      return dehors ? `${dehors} dehors` : `${noyaux.length} en cage`;
    })(),
    debord: document.documentElement.scrollWidth > innerWidth };
}"""


async def mesure(nav, w, h, schema, capture, instants=4):
    ctx = await nav.new_context(viewport={"width": w, "height": h}, color_scheme=schema, has_touch=w < 700)
    page = await ctx.new_page()
    erreurs = []
    page.on("pageerror", lambda e: erreurs.append(str(e)[:200]))
    page.on("console", lambda m: erreurs.append(m.text[:160]) if m.type == "error" else None)
    # `load`, pas `networkidle` : depuis que la page porte vingt visuels
    # differes, le reseau ne retombe jamais dans les trente secondes, et
    # ce n'est pas ce qu'on mesure ici. Le hero est pose des `load`.
    await page.goto(URL, wait_until="load")
    await page.wait_for_timeout(2600)

    pire, dernier = 0, None
    for _ in range(instants):          # la chaine bouge : on regarde plusieurs fois
        dernier = await page.evaluate(SONDE)
        pire = max(pire, dernier["collisions"])
        await page.wait_for_timeout(700)

    if capture:
        await page.screenshot(path=SORTIE + capture)
    await ctx.close()

    fuite = 'dehors' in str(dernier["matiere"]) or dernier["matiere"] == 'absente'
    etat = "ok " if pire == 0 and not dernier["debord"] and not erreurs and not fuite else "NON"
    print(f"{etat} {w:>4}x{h:<4} {schema:5} {dernier['cartes']:>2} cartes "
          f"(dont {dernier['hautes']} en haut, tailles {dernier['tailles']}) "
          f"collisions {pire}  matiere {dernier['matiere']}  "
          f"debord {dernier['debord']}  erreurs {erreurs or 'aucune'}")
    return pire == 0 and not dernier["debord"] and not erreurs and not fuite


async def main():
    async with async_playwright() as p:
        nav = await p.chromium.launch()
        resultats = [await mesure(nav, *t) for t in TAILLES]
        await nav.close()
    print(f"\n{sum(resultats)}/{len(resultats)} tailles sans defaut.")
    sys.exit(0 if all(resultats) else 1)


asyncio.run(main())
