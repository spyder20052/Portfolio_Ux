"""Captures de la démo sans serveur : Playwright sert les fichiers du dossier demo/ sous http://hero.local/."""
import sys, os, mimetypes, asyncio
from playwright.async_api import async_playwright
DEMO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'demo')
OUT = sys.argv[1]
mimetypes.add_type('text/javascript', '.js'); mimetypes.add_type('image/webp', '.webp')

async def sert(route):
    chemin = route.request.url.split('hero.local/', 1)[1].split('?')[0] or 'index.html'
    f = os.path.join(DEMO, chemin)
    if not os.path.isfile(f): return await route.fulfill(status=404, body='')
    await route.fulfill(path=f, content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')

async def page(b, nom, w, h, mvt=True, actions=None, attente=3200, mobile=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 800 else 1,
                              reduced_motion='reduce' if not mvt else 'no-preference', has_touch=mobile, is_mobile=mobile)
    p = await ctx.new_page(); erreurs = []
    p.on('console', lambda m: m.type in ('error', 'warning') and erreurs.append(m.text))
    p.on('pageerror', lambda e: erreurs.append(str(e)))
    await p.route('http://hero.local/**', sert)
    await p.goto('http://hero.local/' + (('?v=' + nom.split('-')[1]) if nom.startswith('v-') else '')); await p.wait_for_timeout(attente)
    if actions: await actions(p)
    await p.screenshot(path=f'{OUT}/{nom}.png')
    print(nom, 'console:', erreurs or 'vide')
    await ctx.close()

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        await page(b, '1-chargement', 1440, 900, attente=1100)
        await page(b, '2-desktop', 1440, 900, attente=4500)
        async def souris(p):
            await p.mouse.move(1300, 200); await p.wait_for_timeout(1500)
        await page(b, '3-souris', 1440, 900, actions=souris, attente=4500)
        async def defile(p):
            await p.mouse.wheel(0, 400); await p.wait_for_timeout(1200)
        await page(b, '4-defile', 1440, 900, actions=defile, attente=4500)
        await page(b, '5-mobile', 390, 844, mobile=True, attente=4500)
        await page(b, '6-mobile-couche', 844, 390, mobile=True, attente=4500)
        await page(b, '7-tablette', 768, 1024, mobile=True, attente=4500)
        await page(b, '8-1024', 1024, 768, attente=4500)
        await page(b, '9-large', 1920, 1080, attente=4500)
        await page(b, '10-calme', 1440, 900, mvt=False, attente=1500)
        async def clavier(p):
            for _ in range(2): await p.keyboard.press('Tab')
        await page(b, '11-clavier', 1440, 900, actions=clavier, attente=4500)
        await page(b, '12-petit', 360, 640, mobile=True, attente=4500)
        await b.close()
asyncio.run(main())
