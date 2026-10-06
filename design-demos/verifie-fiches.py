"""Sonde des fiches : ouvre la fiche d'un travail depuis le ruban, capture,
defile dedans, passe a la suivante et revient, balaie au doigt sur petit
ecran, verifie le clavier, ferme, et verifie que le focus revient.

  python3 design-demos/verifie-fiches.py W H schema [reduit] [carte] [prefixe]
"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = "http://localhost:5190/"
S = "design-demos/screenshots/"
W, H = int(sys.argv[1]), int(sys.argv[2])
SCHEMA = sys.argv[3]
REDUIT = len(sys.argv) > 4 and sys.argv[4] == "reduit"
CARTE = int(sys.argv[5]) if len(sys.argv) > 5 else 4
PREF = sys.argv[6] if len(sys.argv) > 6 else f"fiche-{W}{'-reduit' if REDUIT else ''}"

ETAT = """()=>{
  const b = document.querySelector('[data-fiche-boite]');
  const f = b.querySelector('.fiche');
  const corps = b.querySelector('[data-fiche-corps]');
  const film = f?.querySelector('.fiche__video');
  return { open: b.open, fiche: f?.id, compte: b.querySelector('[data-fiche-compte]')?.dataset.mot, teinte: b.style.getPropertyValue('--teinte'),
    nature: b.querySelector('[data-fiche-nature]')?.textContent, lien: b.querySelector('[data-fiche-lien]')?.textContent?.trim(),
    focus: document.activeElement?.className || document.activeElement?.tagName, scrollY, scrollTop: corps.scrollTop,
    debordX: corps.scrollWidth > corps.clientWidth + 1, images: f ? f.querySelectorAll('.fiche__images > li:not(.fiche__cale)').length : 0,
    film: film ? { src: (film.currentSrc || '').split('/').pop(), t: +film.currentTime.toFixed(2), paused: film.paused, controls: film.controls, muted: film.muted } : null,
    vise: document.querySelector('[data-carte][data-vise] b')?.textContent, htmlFiche: document.documentElement.hasAttribute('data-fiche') };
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
            a = page.locator(f'.carte a[href="#fiche-{CARTE}"]')
            await a.scroll_into_view_if_needed(); await page.wait_for_timeout(300)
            await a.click()
        else:
            await page.evaluate("window.scrollTo(0, innerHeight * 1.5)"); await page.wait_for_timeout(1200)
            await page.locator('[data-ruban-regle] button').nth(CARTE - 1).click(); await page.wait_for_timeout(1800)
            await page.locator('[data-ruban-fiche]').click()
        await page.wait_for_timeout(1400)
        e = await page.evaluate(ETAT); print("ouverte:", e)
        await page.screenshot(path=f"{S}{PREF}-1-haut.png")
        await page.mouse.move(W / 2, H / 2)
        for _ in range(3):
            await page.mouse.wheel(0, 500); await page.wait_for_timeout(250)
        await page.wait_for_timeout(400)
        e = await page.evaluate(ETAT); print("apres defilement:", {k: e[k] for k in ('scrollTop', 'scrollY', 'debordX')})
        await page.screenshot(path=f"{S}{PREF}-2-images.png")
        await page.keyboard.press("ArrowRight")
        await page.wait_for_timeout(350)
        await page.screenshot(path=f"{S}{PREF}-3-passage.png")
        await page.wait_for_timeout(700)
        e = await page.evaluate(ETAT); print("suivante:", {k: e[k] for k in ('fiche', 'compte', 'teinte', 'nature', 'lien', 'scrollTop', 'images', 'film')})
        await page.screenshot(path=f"{S}{PREF}-4-suivante.png")
        await page.locator('[data-fiche-prec]').click(); await page.wait_for_timeout(1000)
        e = await page.evaluate(ETAT); print("precedente:", e["fiche"], e["compte"])
        if W < 700:
            await page.evaluate("""()=>{const c=document.querySelector('[data-fiche-corps]');
              const o={pointerType:'touch', bubbles:true, pointerId:1};
              c.dispatchEvent(new PointerEvent('pointerdown',{...o, clientX:300, clientY:400}));
              c.dispatchEvent(new PointerEvent('pointerup',{...o, clientX:120, clientY:410}));}""")
            await page.wait_for_timeout(1000)
            e = await page.evaluate(ETAT); print("balayage:", e["fiche"], e["compte"])
        await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab")
        await page.wait_for_timeout(200)
        print("focus apres 3 Tab:", await page.evaluate("()=>document.activeElement?.className + ' ' + (document.activeElement?.getAttribute('aria-label')||document.activeElement?.textContent||'').slice(0,40)"))
        await page.screenshot(path=f"{S}{PREF}-5-clavier.png")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(1800)
        e = await page.evaluate(ETAT); print("fermee:", {k: e[k] for k in ('open', 'fiche', 'focus', 'vise', 'scrollY', 'htmlFiche')})
        await page.screenshot(path=f"{S}{PREF}-6-retour.png")
        print("erreurs:", err)
        await nav.close()

asyncio.run(main())
