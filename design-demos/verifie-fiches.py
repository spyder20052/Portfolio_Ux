"""Sonde des fiches (la carte qui s'ouvre) : ouvre la fiche du travail
vise depuis le ruban, capture pendant et apres l'ouverture, verifie que
le film reprend la ou la carte en etait, defile dans la fiche, passe a
la suivante (le ruban voyage), balaie au doigt sur petit ecran, ferme,
et verifie que le focus revient et que le ruban est sur la fiche lue.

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
  const r = document.querySelector('#realisations');
  const vue = r.querySelector('[data-fiche-vue]');
  const f = vue?.querySelector('.fiche');
  const corps = vue?.querySelector('[data-fiche-corps]');
  const media = f?.querySelector('[data-fiche-media]');
  const mb = media?.getBoundingClientRect();
  const film = f?.querySelector('.fiche__video');
  const cv = r.querySelector('[data-carte][data-vise] .carte__video');
  return { ouverte: !!(vue && !vue.hidden), fiche: f?.id, rubanFiche: r.hasAttribute('data-fiche'),
    vise: r.querySelector('[data-carte][data-vise] b')?.textContent, bouton: r.querySelector('[data-ruban-fiche]')?.getAttribute('aria-label'),
    focus: document.activeElement?.className || document.activeElement?.tagName, scrollY, scrollTop: corps?.scrollTop,
    media: mb ? [Math.round(mb.left), Math.round(mb.top), Math.round(mb.width), Math.round(mb.height)] : null, transform: media?.style.transform || '',
    film: film ? { t: +film.currentTime.toFixed(2), paused: film.paused, controls: film.controls, src: (film.currentSrc || '').split('/').pop() } : null,
    carteFilm: cv ? { t: +cv.currentTime.toFixed(2), paused: cv.paused } : null,
    debordX: corps ? corps.scrollWidth > corps.clientWidth + 1 : false, images: f ? f.querySelectorAll('.fiche__images > li').length : 0,
    ouverteAttr: f?.hasAttribute('data-ouverte') };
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
            # Sans scene : la planche, et l'annexe au bout de l'ancre.
            a = page.locator(f'.carte a[href="#fiche-{CARTE}"]')
            await a.scroll_into_view_if_needed(); await page.wait_for_timeout(300)
            await a.click(); await page.wait_for_timeout(900)
            print("annexe:", await page.evaluate(f"(()=>{{const f=document.getElementById('fiche-{CARTE}'); const r=f.getBoundingClientRect(); return {{visible: getComputedStyle(f.closest('.fiches')).display, top: Math.round(r.top), hash: location.hash}}}})()"))
            await page.screenshot(path=f"{S}{PREF}-annexe.png")
            print("erreurs:", err); await nav.close(); return
        await page.evaluate("window.scrollTo(0, innerHeight * 1.5)"); await page.wait_for_timeout(1200)
        await page.locator('[data-ruban-regle] button').nth(CARTE - 1).click(); await page.wait_for_timeout(2400)
        avant = await page.evaluate(ETAT); print("avant:", {k: avant[k] for k in ('vise', 'carteFilm', 'bouton')})
        carte = await page.evaluate("(()=>{const i=document.querySelector('[data-carte][data-vise] figure > img').getBoundingClientRect(); return [Math.round(i.left), Math.round(i.top), Math.round(i.width), Math.round(i.height)]})()")
        print("carte:", carte)
        await page.locator('[data-ruban-fiche]').click()
        await page.wait_for_timeout(120)
        await page.screenshot(path=f"{S}{PREF}-1-ouvre.png")
        await page.wait_for_timeout(900)
        e = await page.evaluate(ETAT); print("ouverte:", {k: e[k] for k in ('ouverte', 'fiche', 'rubanFiche', 'media', 'transform', 'film', 'carteFilm', 'focus', 'bouton', 'images', 'ouverteAttr', 'debordX')})
        await page.screenshot(path=f"{S}{PREF}-2-fiche.png")
        # On defile dans la fiche : la page ne bouge pas.
        await page.mouse.move(W / 2, H / 2)
        for _ in range(3):
            await page.mouse.wheel(0, 500); await page.wait_for_timeout(250)
        await page.wait_for_timeout(500)
        e = await page.evaluate(ETAT); print("defile:", {k: e[k] for k in ('scrollTop', 'scrollY')})
        await page.screenshot(path=f"{S}{PREF}-3-images.png")
        # La suivante : la carte se referme, le ruban voyage, la suivante s'ouvre.
        await page.keyboard.press("ArrowRight")
        await page.wait_for_timeout(700)
        await page.screenshot(path=f"{S}{PREF}-4-voyage.png")
        await page.wait_for_timeout(1500)
        e = await page.evaluate(ETAT); print("suivante:", {k: e[k] for k in ('ouverte', 'fiche', 'vise', 'media', 'transform', 'ouverteAttr', 'film')})
        await page.screenshot(path=f"{S}{PREF}-5-suivante.png")
        # Retour par la fleche.
        await page.locator('[data-fiche-prec]').click(); await page.wait_for_timeout(2300)
        e = await page.evaluate(ETAT); print("precedente:", e["fiche"], e["vise"])
        if W < 700:
            await page.evaluate("""()=>{const c=document.querySelector('[data-fiche-corps]');
              const o={pointerType:'touch', bubbles:true, pointerId:1};
              c.dispatchEvent(new PointerEvent('pointerdown',{...o, clientX:300, clientY:400}));
              c.dispatchEvent(new PointerEvent('pointerup',{...o, clientX:120, clientY:410}));}""")
            await page.wait_for_timeout(2300)
            e = await page.evaluate(ETAT); print("balayage:", e["fiche"], e["vise"])
        # Le clavier : Tab depuis le bouton.
        await page.keyboard.press("Tab"); await page.keyboard.press("Tab")
        await page.wait_for_timeout(200)
        print("focus apres 2 Tab:", await page.evaluate("()=>(document.activeElement?.className||document.activeElement?.tagName) + ' ' + (document.activeElement?.getAttribute('aria-label')||'').slice(0,40)"))
        await page.screenshot(path=f"{S}{PREF}-6-clavier.png")
        # Echap : la carte se referme, le focus revient, le ruban est sur la fiche lue.
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(200)
        await page.screenshot(path=f"{S}{PREF}-7-ferme.png")
        await page.wait_for_timeout(800)
        e = await page.evaluate(ETAT); print("fermee:", {k: e[k] for k in ('ouverte', 'fiche', 'rubanFiche', 'vise', 'focus', 'bouton', 'carteFilm', 'scrollY')})
        await page.screenshot(path=f"{S}{PREF}-8-retour.png")
        print("erreurs:", err)
        await nav.close()

asyncio.run(main())
