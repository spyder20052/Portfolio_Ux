"""calques.py — captures en calques du site Vintage, avec la position de chaque élément nommé.
   Sortie : rush/calques/<appareil>/<page>[-variante].png  +  <page>.json (boîtes en px CSS, repère du document)
            rush/calques/<appareil>/pieces/<nom>.png (éléments isolés, fond transparent)
   python3 rush/calques.py desktop|mobile [page…]"""
import sys, json, time, urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE = "https://www.vintage-benin.shop"
DEV = {
  "desktop": dict(viewport={"width": 1440, "height": 900}, device_scale_factor=2),
  "mobile": dict(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
                 user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"),
}
mode = sys.argv[1]; only = sys.argv[2:]
OUT = Path(__file__).parent / "calques" / mode; (OUT / "pieces").mkdir(parents=True, exist_ok=True)
CLEAN = """() => {
  // fenêtres flottantes : bulle, avis, invitation à se connecter, bulle d'aide des catégories
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' && !el.closest('.enveloppe-barre') && el.getBoundingClientRect().top > innerHeight * .45) el.style.setProperty('display', 'none', 'important');
  }
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length < 4 && /Touche une catégorie pour filtrer/.test(el.textContent || '')) {
      let c = el; while (c.parentElement && getComputedStyle(c).position === 'static') c = c.parentElement;
      c.style.setProperty('display', 'none', 'important');
    }
  }
  // les apparitions au défilement : tout est posé
  document.querySelectorAll('.hero-enter-1,.hero-enter-2,.hero-enter-3,.hero-enter-4,.hero-enter-5').forEach(e => { e.style.animation = 'none'; e.style.opacity = 1; e.style.transform = 'none'; });
}"""
STYLE = ".efface-si-flux{display:none!important} *{caret-color:transparent!important}"
# boîtes nommées : nom -> expression JS qui rend un élément (ou une liste)
BOX = r"""(spec) => {
  const box = el => { const r = el.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10); };
  const area = e => { const r = e.getBoundingClientRect(); return r.width * r.height || 1e12; };
  const byText = (sel, re) => [...document.querySelectorAll(sel)].filter(e => new RegExp(re).test((e.innerText || e.getAttribute('aria-label') || '').trim()) && e.getBoundingClientRect().width > 0).sort((a, b) => area(a) - area(b))[0];
  const up = (el, n) => { while (el && n--) el = el.parentElement; return el; };
  const out = {};
  for (const [k, js] of Object.entries(spec)) {
    try { const r = eval(js); if (!r) { out[k] = null; continue; }
      out[k] = (r.length !== undefined && !(r instanceof Element)) ? [...r].map(box) : box(r); } catch (e) { out[k] = 'ERR ' + e.message; }
  }
  out.__page = [document.documentElement.scrollWidth, document.documentElement.scrollHeight];
  return out; }"""
CARD = "[...document.querySelectorAll('a[href^=\"/produit/\"].block')].map(a => { let c = a; for (let i = 0; i < 6; i++) { c = c.parentElement; if (/\\d\\s?F/.test(c.innerText || '') && c.getBoundingClientRect().height > a.getBoundingClientRect().height + 40) break; } return c; })"
PAGES = {
  "home": dict(url="/", spec={
     "barre": "document.querySelector('.enveloppe-barre').children[0]",
     "enveloppe": "document.querySelector('.enveloppe-barre')",
     "logo": "document.querySelector('.enveloppe-barre img[alt=\"Vintage\"]')",
     "recherche": "[...document.querySelectorAll('.enveloppe-barre input')].find(i => i.getBoundingClientRect().width > 0)",
     "hero": "document.querySelector('.video-hero-container')",
     "badge": "byText('.video-hero-container div', '^La marketplace')",
     "h1": "document.querySelector('h1.font-display')",
     "h1l1": "document.querySelector('h1.font-display')",
     "roue": "document.querySelector('h1.font-display > span')",
     "sous": "document.querySelector('.video-hero-container p')",
     "cta": "document.querySelector('.video-hero-container a[href=\"/listings\"]')",
     "vendre": "document.querySelector('.video-hero-container a[href=\"/sell\"]')",
     "confiance": "document.querySelector('.video-hero-container .hero-enter-5')",
     "confiance_items": "document.querySelector('.video-hero-container .hero-enter-5').children",
     "categories": "[...document.querySelector('.video-hero-container').parentElement.children].find(c => c.classList.contains('bg-white'))",
     "engagements": "byText('h2,h3', '^Acheter ici').closest('section')",
     "engagements_cartes": "byText('h2,h3', '^Acheter ici').closest('section').querySelectorAll('li')",
     "pourvous": "up(byText('h2,h3', '^Pour vous'), 3)",
     "cartes_pourvous": CARD,
     "cartons": "byText('div', '^Il reste plein de cartons[\\s\\S]*Déballer')",
     "cartons_btn": "byText('a,button', 'Déballer la suite')",
     "cartons_mascotte": "document.querySelector('img[src*=\"mascotte-colis\"]')",
     "vends": "document.querySelector('.from-tomato')",
     "vends_flux": "[...document.querySelector('.from-tomato').querySelectorAll('div')].find(d => /Inutilisé/.test(d.innerText||'') && /bg-white/.test(d.className) )",
     "vends_btn": "document.querySelector('.from-tomato a[href=\"/sell\"]')",
     "vends_etapes": "[...document.querySelector('.from-tomato').querySelectorAll('div')].filter(d => /^(Inutilisé|Tu publies|On livre|Tu es payé)/.test((d.innerText||'').trim()) && d.children.length >= 2 && d.getBoundingClientRect().width < 200)",
     "etapes": "up(byText('h2,h3', '^Comment ça marche'), 2)",
     "etapes_cartes": "up(byText('h2,h3', '^Comment ça marche'), 2).querySelector('.grid').children",
     "pourquoi": "up(byText('h2,h3', '^Pourquoi Vintage'), 2)",
     "pourquoi_cartes": "up(byText('h2,h3', '^Pourquoi Vintage'), 2).querySelector('.grid').children",
     "final": "document.querySelector('.evt-cta-final')",
     "footer": "document.querySelector('footer')",
  }),
  "chaussures": dict(url="/listings?category=" + urllib.parse.quote("Chaussures"), spec={
     "titre": "byText('h1', 'pépites')", "filtres": "byText('button', '^Filtres')",
     "onglets": "byText('button', '^Occasion').parentElement",
     "puces": "byText('button', '^Chaussures$').parentElement",
     "puce_chaussures": "byText('button', '^Chaussures$')", "puce_femme": "byText('button', '^Vêtements Femme$')", "puce_tout": "byText('button', '^Tout$')",
     "cartes": CARD,
     "coeurs": "[...document.querySelectorAll('button')].filter(b => /favoris|^\\d+$/.test((b.getAttribute('aria-label')||b.innerText||'').trim()) && b.getBoundingClientRect().width < 60)",
     "liens": "[...document.querySelectorAll('a[href^=\"/produit/\"].block')]",
  }),
  "femme": dict(url="/listings?category=" + urllib.parse.quote("Vêtements Femme"), spec={
     "puces": "byText('button', '^Chaussures$').parentElement", "puce_chaussures": "byText('button', '^Chaussures$')", "puce_femme": "byText('button', '^Vêtements Femme$')",
     "cartes": CARD, "liens": "[...document.querySelectorAll('a[href^=\"/produit/\"].block')]",
  }),
  "produit": dict(url="/produit/nike-air-max-plus-tn-drift-photos-and-cacao", spec={
     "photo": "document.querySelector('main img')",
     "titre": "document.querySelector('h1')",
     "prix": "document.querySelector('span.font-display.text-cerulean')",
     "prix_fcfa": "document.querySelector('span.font-display.text-cerulean').nextElementSibling",
     "prix_bloc": "document.querySelector('span.font-display.text-cerulean').parentElement.parentElement",
     "ancien": "document.querySelector('span.font-display.text-cerulean').parentElement.parentElement.querySelector('.line-through')",
     "remise": "document.querySelector('span.font-display.text-cerulean').parentElement.parentElement.querySelector('.rounded-lg')",
     "commander": "[...document.querySelectorAll('button,a')].find(e => /^Commander/.test((e.innerText||'').trim()) && e.getBoundingClientRect().width > 0)",
     "garantie": "up(byText('p,span,div', '^Satisfait ou remboursé$'), 2)",
     "argent": "up(byText('p,span,div', '^Ton argent reste chez Vintage$'), 2)",
     "paiement": "up(byText('p,span,div', '^Payez comme vous voulez$'), 2)",
     "coeur": "[...document.querySelectorAll('button')].find(b => /ajouter au/i.test(b.getAttribute('aria-label')||'') && b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().top < 700)",
     "vignettes": "[...document.querySelectorAll('main img')].slice(1, 6)",
  }),
  "app": dict(url="/app", spec={
     "mascotte": "[...document.querySelectorAll('main img')][0]",
     "titre": "byText('h1,h2', 'dans ta poche')",
     "qr": "up(byText('p,div,span,h3', '^Scanne avec ton téléphone'), 2)",
     "telephones": "[...document.querySelectorAll('main img')].slice(1)",
  }),
  "comment": dict(url="/how-it-works", spec={
     "titre": "byText('h1,h2', 'Comment ça marche')",
     "qr": "up(byText('h2,h3', 'double validation'), 2)",
  }),
  "vendre": dict(url="/sell", spec={ "titre": "byText('h1,h2', 'crée ton compte')" }),
}
def settle(pg):
    pg.wait_for_timeout(3500)
    h = pg.evaluate("document.documentElement.scrollHeight"); y = 0; cap = 9000
    while y < min(h, cap):
        y += 300; pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(140); h = pg.evaluate("document.documentElement.scrollHeight")
    pg.wait_for_timeout(1200); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1200)
    pg.add_style_tag(content=STYLE); pg.evaluate(CLEAN); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="fr-FR", color_scheme="light", **DEV[mode])
    for name, P in PAGES.items():
        if only and name not in only: continue
        t0 = time.time(); pg = ctx.new_page()
        pg.goto(BASE + P["url"], wait_until="load", timeout=90000); settle(pg)
        if name == "home":  # la roue du titre arrêtée sur « découvrez. » pour la pleine page
            pg.evaluate("document.querySelector('.hero-word-cycle').style.cssText='animation:none;transform:translateY(-1.1em)'")
        boxes = pg.evaluate(BOX, P["spec"]); vw = DEV[mode]["viewport"]["width"]
        H = min(boxes["__page"][1], 7600 if mode == "desktop" else 9800)
        pg.screenshot(path=str(OUT / f"{name}-page.png"), full_page=True, clip={"x": 0, "y": 0, "width": vw, "height": H})
        boxes["__clip"] = H
        if name == "home":
            # calque d'interface du héros : vidéo, voile, grain et titre retirés, fond transparent
            pg.evaluate("""() => { const h = document.querySelector('.video-hero-container');
              h.querySelectorAll('video,img,.video-hero-overlay,.hero-background-text').forEach(e => e.style.visibility = 'hidden');
              [...h.children].forEach(c => { if (getComputedStyle(c).backgroundImage.includes('noise')) c.style.visibility = 'hidden'; });
              h.style.background = 'transparent'; document.querySelector('h1.font-display').style.visibility = 'hidden';
              for (let e = h.parentElement; e; e = e.parentElement) e.style.background = 'transparent';
              document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; }""")
            pg.screenshot(path=str(OUT / "home-ui.png"), omit_background=True)
        if name in ("chaussures", "femme"):
            # le décor sans les cartes : les cartes sont posées une à une dans le film
            # les cartes visibles : les 10 premières (ordinateur, 2 rangées de 5) ; sur téléphone, les 4 premières de chaque colonne
            xs = [c[0] for c in boxes["cartes"]]
            if mode == "mobile":
                gauche = [i for i, x in enumerate(xs) if x <= 100][:4]; droite = [i for i, x in enumerate(xs) if x > 100][:4]; vis = gauche + droite
            else: vis = list(range(min(15, len(xs))))
            boxes["visibles"] = vis
            hs = pg.evaluate_handle(CARD)
            for i in vis:
                e = hs.evaluate_handle(f"a => a[{i}]").as_element()
                e.screenshot(path=str(OUT / "pieces" / f"{name}-carte-{i:02d}.png"), omit_background=True)
            pg.evaluate(f"() => {{ for (const c of {CARD}) c.style.visibility = 'hidden'; }}")
            pg.screenshot(path=str(OUT / f"{name}-decor.png"), full_page=True, clip={"x": 0, "y": 0, "width": vw, "height": H})
        if name == "produit":
            pg.evaluate("""() => { const p = document.querySelector('span.font-display.text-cerulean'), b = p.parentElement.parentElement;
              [p, b.querySelector('.line-through'), b.querySelector('.rounded-lg')].forEach(e => e.style.visibility = 'hidden'); }""")
            pg.screenshot(path=str(OUT / "produit-sansprix.png"), full_page=True, clip={"x": 0, "y": 0, "width": vw, "height": H})
        if name == "home":
            for k in ("engagements", "cartons", "vends", "vends_flux", "etapes", "pourquoi", "final"):
                if isinstance(boxes.get(k), list):
                    x, y, w, h = boxes[k]; pg.goto  # noqa
            # pièces isolées : on les découpe dans la pleine page (repère du document)
        json.dump(boxes, open(OUT / f"{name}.json", "w"), indent=1, ensure_ascii=False)
        print(name, mode, {k: (v if not isinstance(v, list) or not v or not isinstance(v[0], list) else f'{len(v)} boîtes') for k, v in boxes.items()}, f"{time.time()-t0:.0f}s", flush=True)
        pg.close()
    b.close()
