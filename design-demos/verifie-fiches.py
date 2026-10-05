"""Sonde des fiches : ouvre la fiche d'un travail depuis le ruban, capture,
verifie le clavier et la fermeture.

  python3 fiche-sonde.py W H schema [reduit] [carte] [prefixe]
"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = "http://localhost:5190/"
S = "design-demos/screenshots/"
W, H = int(sys.argv[1]), int(sys.argv[2])
SCHEMA = sys.argv[3]
REDUIT = sys.argv[4] == "reduit"
CARTE = int(sys.argv[5]) if len(sys.argv) > 5 else 4
PREF = sys.argv[6] if len(sys.argv) > 6 else f"f{CARTE}-{W}-{SCHEMA}{'-reduit' if REDUIT else ''}"

ETAT = """()=>{
  const b = document.querySelector('[data-fiche-boite]');
  const f = b.querySelector('.fiche');
  const corps = b.querySelector('[data-fiche-corps]');
  return { open: b.open, fiche: f?.id, label: b.getAttribute('aria-labelledby'), teinte: b.style.getPropertyValue('--teinte'),
    focus: document.activeElement?.className || document.activeElement?.tagName, scrollY, html: document.documentElement.dataset.plongee,
    debordX: corps.scrollWidth > corps.clientWidth + 1, hauteurCorps: corps.scrollHeight,
    pastilles: f ? f.querySelectorAll('.fiche__pastille').length : 0, yeux: f ? f.querySelectorAll('.fiche__oeil').length : 0,
    phraseW: f ? Math.round(f.querySelector('.fiche__phrase').getBoundingClientRect().width) : 0,
    videoSrc: f?.querySelector('video')?.currentSrc || f?.querySelector('video')?.getAttribute('src') || '' };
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
        if REDUIT:
            # La planche : la legende de la carte mene a la fiche.
            a = page.locator(f'.carte a[href="#fiche-{CARTE}"]')
            await a.scroll_into_view_if_needed(); await page.wait_for_timeout(300)
            await page.screenshot(path=f"{S}{PREF}-0-planche.png")
            await a.click()
        else:
            y = await page.evaluate(f"(()=>{{const c=[...document.querySelectorAll('[data-carte]')][{CARTE-1}]; return window.__y ?? null;}})()")
            # On va a la carte par la regle (son bouton), comme un visiteur.
            await page.evaluate("window.scrollTo(0, innerHeight * 0.9 + innerHeight * 0.6)")
            await page.wait_for_timeout(1200)
            await page.locator('[data-ruban-regle] button').nth(CARTE - 1).click()
            await page.wait_for_timeout(1800)
            await page.screenshot(path=f"{S}{PREF}-0-ruban.png")
            etat0 = await page.evaluate("()=>({vise: document.querySelector('[data-carte][data-vise] b')?.textContent, label: document.querySelector('[data-ruban-fiche]')?.getAttribute('aria-label')})")
            print("ruban:", etat0)
            await page.locator('[data-ruban-fiche]').click()
        await page.wait_for_timeout(1400)
        print("ouverte:", await page.evaluate(ETAT))
        await page.screenshot(path=f"{S}{PREF}-1-fiche.png")
        # Le defilement de la boite, pas de la page.
        await page.mouse.move(W / 2, H / 2)
        await page.mouse.wheel(0, 700)
        await page.wait_for_timeout(700)
        e = await page.evaluate(ETAT)
        st = await page.evaluate("document.querySelector('[data-fiche-corps]').scrollTop")
        print("apres molette: scrollTop boite", st, "page", e["scrollY"])
        await page.screenshot(path=f"{S}{PREF}-2-bas.png")
        # Le clavier : Tab parcourt la boite, Echap ferme, le focus revient.
        await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab")
        await page.wait_for_timeout(200)
        print("focus apres 3 Tab:", await page.evaluate("()=>document.activeElement?.className + ' ' + (document.activeElement?.getAttribute('aria-label')||document.activeElement?.textContent||'').slice(0,40)"))
        await page.screenshot(path=f"{S}{PREF}-3-clavier.png")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(500)
        e = await page.evaluate(ETAT)
        print("fermee:", e)
        await page.screenshot(path=f"{S}{PREF}-4-retour.png")
        # Une deuxieme ouverture, pour s'assurer que la fiche est bien rangee.
        if not REDUIT:
            await page.locator('[data-ruban-fiche]').click(); await page.wait_for_timeout(800)
            e2 = await page.evaluate(ETAT); print("reouverte:", e2["open"], e2["fiche"])
            await page.keyboard.press("Escape"); await page.wait_for_timeout(400)
        print("erreurs:", err)
        await nav.close()

asyncio.run(main())
