"""Sonde de la jonction ruban -> ronde : capture la fin du ruban et la
ronde qui se forme par-dessus, a quatre instants ; verifie que le dernier
travail reste au point de mire pendant la pause, et que la ronde est en
place a la fin de l'entree.

  python3 design-demos/verifie-jonction.py W H [schema]
"""
import asyncio, sys
from playwright.async_api import async_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); SCHEMA = sys.argv[3] if len(sys.argv) > 3 else "light"
S = "design-demos/screenshots/"
async def main():
    async with async_playwright() as p:
        nav = await p.chromium.launch()
        page = await (await nav.new_context(viewport={"width": W, "height": H}, color_scheme=SCHEMA, has_touch=W < 700)).new_page()
        err = []; page.on("pageerror", lambda e: err.append(str(e)[:200])); page.on("console", lambda m: err.append(m.text[:200]) if m.type == "error" else None)
        await page.goto("http://localhost:5190/", wait_until="load"); await page.wait_for_timeout(2600)
        passer = page.locator('[data-intro-passer]')
        if await passer.is_visible(): await passer.click(); await page.wait_for_timeout(1500)
        g = await page.evaluate("(()=>{const r=document.querySelector('[data-ronde]'); const q=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ruban-queue'))||0; return {haut: r.getBoundingClientRect().top + scrollY, queue: q};})()")
        print("ronde haut", round(g["haut"]), "queue", g["queue"])
        for i, f in enumerate((0.12, 0.4, 0.7, 1.0)):
            await page.evaluate(f"window.scrollTo(0, {g['haut'] + g['queue'] * f})"); await page.wait_for_timeout(1300)
            e = await page.evaluate("(()=>{const r=document.querySelector('[data-ronde]'); return {e: r.style.getPropertyValue('--e'), entree: r.hasAttribute('data-entree'), vise: document.querySelector('[data-carte][data-vise] b')?.textContent, devant: r.querySelector('[data-devant] b')?.textContent, pointer: getComputedStyle(r.querySelector('[data-ronde-vue]')).pointerEvents};})()")
            print(f, e)
            await page.screenshot(path=f"{S}jonction-{W}-{i}.png")
        print("erreurs:", err)
        await nav.close()
asyncio.run(main())
