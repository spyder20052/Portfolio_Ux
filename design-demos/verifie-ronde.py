"""Sonde de la ronde : capture le bloc a trois instants de sa course,
verifie qu'elle tourne (la piece de devant change), qu'un clic ouvre la
fiche, que le clavier y arrive, et qu'il n'y a ni erreur ni debord.

  python3 design-demos/verifie-ronde.py W H schema [reduit] [prefixe]
"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = "http://localhost:5190/"
S = "design-demos/screenshots/"
W, H = int(sys.argv[1]), int(sys.argv[2])
SCHEMA = sys.argv[3]
REDUIT = len(sys.argv) > 4 and sys.argv[4] == "reduit"
PREF = sys.argv[5] if len(sys.argv) > 5 else f"ronde-{W}{'-reduit' if REDUIT else ''}"

ETAT = """()=>{
  const r = document.querySelector('[data-ronde]');
  const devant = r.querySelector('[data-devant] b')?.textContent;
  const ps = [...r.querySelectorAll('[data-ronde-piece]')].map((p) => { const b = p.getBoundingClientRect(); return [p.querySelector('b').textContent, Math.round(b.left), Math.round(b.top), Math.round(b.width)]; });
  return { scene: r.hasAttribute('data-scene'), devant, top: Math.round(r.getBoundingClientRect().top), pieces: ps,
    debord: document.documentElement.scrollWidth > innerWidth,
    outils: getComputedStyle(r.querySelector('[data-devant] .ronde__outils') || r.querySelector('.ronde__outils')).opacity };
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
        haut = await page.evaluate("(()=>{const r=document.querySelector('[data-ronde]'); return r.getBoundingClientRect().top + scrollY;})()")
        plage = await page.evaluate("(()=>{const r=document.querySelector('[data-ronde]'); return r.offsetHeight - innerHeight;})()")
        devants = []
        for i, f in enumerate((0.0, 0.3, 0.62)):
            await page.evaluate(f"window.scrollTo(0, {haut + plage * f})")
            await page.wait_for_timeout(1100)
            e = await page.evaluate(ETAT)
            devants.append(e["devant"])
            print(f"{f}: devant={e['devant']} top={e['top']} outils={e['outils']} debord={e['debord']}")
            await page.screenshot(path=f"{S}{PREF}-{i}.png")
            if REDUIT: break
        print("pieces:", e["pieces"])
        # Le clavier : Tab jusqu'a une piece, puis Entree ouvre sa fiche.
        if not REDUIT:
            await page.locator('.ronde__lien').first.focus()
            await page.keyboard.press("Tab")   # la deuxieme piece, au clavier : l'anneau de focus se voit
            print("focus:", await page.evaluate("document.activeElement?.getAttribute('aria-label')"))
            await page.screenshot(path=f"{S}{PREF}-clavier.png")
            await page.keyboard.press("Enter"); await page.wait_for_timeout(800)
            print("fiche par clavier:", await page.evaluate("(()=>{const b=document.querySelector('[data-fiche-boite]'); return [b.open, b.querySelector('.fiche')?.id]})()"))
            await page.keyboard.press("Escape"); await page.wait_for_timeout(500)
            print("focus apres:", await page.evaluate("document.activeElement?.className"))
            # Un clic sur la piece de devant.
            box = await page.locator('[data-devant] .ronde__lien').bounding_box()
            await page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2); await page.wait_for_timeout(800)
            print("fiche par clic:", await page.evaluate("(()=>{const b=document.querySelector('[data-fiche-boite]'); return [b.open, b.querySelector('.fiche')?.id]})()"))
            await page.keyboard.press("Escape"); await page.wait_for_timeout(400)
        print("tourne:", len(set(devants)) > 1 if not REDUIT else "n/a", "erreurs:", err)
        await nav.close()

asyncio.run(main())
