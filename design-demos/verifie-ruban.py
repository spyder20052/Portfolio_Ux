#!/usr/bin/env python3
"""
Sonde du ruban : capture la traversee et le ruban a plusieurs instants,
et verifie ce qui doit l'etre — pas d'erreur, pas de debord, le texte
jamais couvert, la vue collee sans saut a la bascule.

    python3 design-demos/verifie-ruban.py [sortie] [largeur hauteur] [schema]
"""
import asyncio, sys, json
from playwright.async_api import async_playwright

URL = "http://localhost:5190/"
SORTIE = sys.argv[1] if len(sys.argv) > 1 else "design-demos/screenshots/"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H = int(sys.argv[3]) if len(sys.argv) > 3 else 900
SCHEMA = sys.argv[4] if len(sys.argv) > 4 else "light"
REDUIT = len(sys.argv) > 5 and sys.argv[5] == "reduit"

SONDE = """()=>{
  const r = (el) => el.getBoundingClientRect();
  const vue = document.querySelector('[data-ruban-vue]');
  const textes = [...document.querySelectorAll('.ruban__nom, .ruban__date, .ruban__titre, .ruban__texte, .ruban__projet, .ruban__detail, .ruban__lien:not([hidden])')];
  // Le nom roule : la couche qui sort (invisible, translatee vers le
  // haut) ne compte pas, seule la couche en place est du texte.
  const corps = (el) => el.querySelector('.roule[data-dedans]:not([data-dehors])') || el;
  const lignes = [];
  for (const el of textes) { const g = document.createRange(); g.selectNodeContents(corps(el));
    lignes.push(...[...g.getClientRects()].filter((x) => x.width > 1)); }
  const cartes = [...document.querySelectorAll('[data-carte]')].filter((c) => getComputedStyle(c).visibility === 'visible');
  // On teste ce qui est vraiment peint sous chaque ligne, pas la boite
  // englobante : une carte inclinee est bien plus haute hors de l'ecran
  // qu'a l'ecran.
  const st = document.createElement('style');
  st.textContent = '.ruban__vue .carte, .ruban__vue .carte * { pointer-events: auto !important; }';
  document.head.append(st);
  const touches = [];
  const vis = (el) => +getComputedStyle(el.closest('[data-ruban-texte]')).opacity > 0.05;
  for (const el of textes) {
    if (!vis(el)) continue;
    const g = document.createRange(); g.selectNodeContents(corps(el));
    for (const o of [...g.getClientRects()].filter((x) => x.width > 1)) {
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 2; j++) {
        const x = o.left + (o.width * i) / 8, y = o.top + (o.height * j) / 2;
        if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue;
        const c = document.elementsFromPoint(x, y).find((n) => n.closest?.('[data-carte]'));
        if (!c) continue;
        touches.push(c.closest('[data-carte]').querySelector('b').textContent);
      }
    }
  }
  st.remove();
  return { y: scrollY, max: document.documentElement.scrollHeight - innerHeight,
    posees: [...document.querySelectorAll('[data-carte]')].filter((c) => c.style.transform).length,
    plongee: document.documentElement.dataset.plongee, fixe: vue.hasAttribute('data-fixe'),
    vueTop: Math.round(r(vue).top), cartes: cartes.length, couvre: [...new Set(touches)],
    debord: document.documentElement.scrollWidth > innerWidth };
}"""

async def main():
    async with async_playwright() as p:
        nav = await p.chromium.launch()
        ctx = await nav.new_context(viewport={"width": W, "height": H}, color_scheme=SCHEMA,
                                    has_touch=W < 700, reduced_motion="reduce" if REDUIT else "no-preference")
        page = await ctx.new_page()
        err = []
        page.on("pageerror", lambda e: err.append(str(e)[:300]))
        page.on("console", lambda m: err.append(m.text[:200]) if m.type == "error" else None)
        await page.goto(URL, wait_until="load")
        await page.wait_for_timeout(2600)
        passer = page.locator('[data-intro-passer]')
        if await passer.is_visible(): await passer.click(); await page.wait_for_timeout(1500)
        # la fin du ruban, pas celle de la page : d'autres sections suivent
        max_ = await page.evaluate("(()=>{const r=document.querySelector('#realisations'); return r.getBoundingClientRect().top + scrollY + r.offsetHeight - innerHeight;})()")
        # instants : fractions de la traversee (hauteur d'ecran * 0.9), puis du reste
        plong = H * 0.9
        ys = [0, plong*0.06, plong*0.14, plong*0.3, plong*0.5, plong*0.7, plong, plong + H*0.5]
        ys += [plong + (max_ - plong) * f for f in (0.3, 0.55, 0.8, 1.0)]
        for i, y in enumerate(ys):
            await page.evaluate(f"window.scrollTo(0, {y})")
            await page.wait_for_timeout(900)
            s = await page.evaluate(SONDE)
            await page.screenshot(path=f"{SORTIE}ruban-{W}-{i:02d}.png")
            print(i, json.dumps(s, ensure_ascii=False))
        print("erreurs", err or "aucune")
        await ctx.close(); await nav.close()

asyncio.run(main())
