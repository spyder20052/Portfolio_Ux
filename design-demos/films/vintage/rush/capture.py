"""capture.py — rushes du site Vintage : pleines pages à haute densité, ordinateur et téléphone.
   python3 rush/capture.py [desktop|mobile] [page...]"""
import sys, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE = "https://www.vintage-benin.shop"
PAGES = {
  "home": "/", "listings": "/listings", "how": "/how-it-works", "sell": "/sell",
  "donation": "/donation", "about": "/about", "app": "/app", "auth": "/auth?mode=register",
  "produit": "/produit/jupe-mini-plissee-mignonne", "faq": "/faq",
}
DEV = {
  "desktop": dict(viewport={"width":1440,"height":900}, device_scale_factor=2),
  "mobile":  dict(viewport={"width":390,"height":844}, device_scale_factor=3, is_mobile=True, has_touch=True,
                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"),
}
# retire les fenêtres flottantes : bulle de discussion, avis, invitation à se connecter
HIDE = """() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el);
  if (cs.position === 'fixed' && !el.classList.contains('enveloppe-barre') && !el.closest('.enveloppe-barre')
      && el.getBoundingClientRect().top > innerHeight * .5) el.style.setProperty('display', 'none', 'important'); } }"""
mode = sys.argv[1] if len(sys.argv) > 1 else "desktop"
names = sys.argv[2:] or list(PAGES)
out = Path(__file__).parent / mode; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="fr-FR", color_scheme="light", **DEV[mode])
    for n in names:
        pg = ctx.new_page()
        t0 = time.time()
        pg.goto(BASE + PAGES[n], wait_until="load", timeout=90000)
        pg.wait_for_timeout(4000)
        # défile toute la page pour déclencher le chargement paresseux et les apparitions
        h = pg.evaluate("document.documentElement.scrollHeight")
        y = 0
        while y < h:
            y += 350; pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(180)
            h = pg.evaluate("document.documentElement.scrollHeight")
        pg.wait_for_timeout(1500)
        pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1500)
        pg.add_style_tag(content=".efface-si-flux{display:none!important}")
        pg.evaluate(HIDE)
        pg.screenshot(path=str(out / f"{n}-top.png"))
        pg.screenshot(path=str(out / f"{n}-full.png"), full_page=True)
        print(n, mode, h, f"{time.time()-t0:.0f}s")
        pg.close()
    b.close()
