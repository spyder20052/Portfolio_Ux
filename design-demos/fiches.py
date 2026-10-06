"""Genere les dix-huit fiches dans index.html, a partir des faits connus.

La fiche, c'est la carte du ruban qui s'ouvre : son film ou son image
en grand, trois lignes de texte, puis toutes les images du travail, une
par une, pleine largeur. Rien d'autre. Le script l'ouvre dans la vue du
ruban (la carte visee grandit jusqu'a sa place) ; sans lui, les fiches
sont une annexe apres la planche, et chaque legende y mene.

Se relance sans doublon : il efface ce qu'il a genere, puis refait.

    python3 design-demos/fiches.py
"""
import re, pathlib
from PIL import Image

RACINE = pathlib.Path('/Users/kspynel/TEK3/Project/Portfolio')
P = '/assets/projects/'
FLECHE = '<svg class="fiche__fleche" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
FIGMA = {
    'nextgen': 'https://www.figma.com/proto/Dud3EhOiK2vT00HF5B7qNS/Untitled?node-id=45-939&t=Yed49kabdS1fRalB-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1',
    'crispy': 'https://www.figma.com/proto/xSiBjZ3JN99ihmTEbOb0z4/resto?node-id=6-174&t=Yed49kabdS1fRalB-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1',
    'arbitra': 'https://www.figma.com/proto/b8TkVP7lMw4LAY9gOsnQi2/ArbitraChain?node-id=31-2&t=fgSWQafFTUAIM2VK-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=31%3A2',
}

# Une image : (cle, legende ou None). La cle est le nom du fichier sans
# `-medium.webp` ; `longue` pour une page entiere, a faire defiler.
def I(cle, cap=None, longue=False): return dict(type='img', cle=cle, cap=cap, longue=longue)
def plus(a, b, cap=None): return [I(f'plus-{n:02d}', cap) for n in range(a, b + 1)]
def film(src, poster, w, h, alt, webm=False): return dict(src=src, poster=poster, w=w, h=h, alt=alt, webm=webm)
def boucle(base, poster, w, h, alt, cap): return dict(type='boucle', src=base, poster=poster, w=w, h=h, alt=alt, cap=cap)

# Le texte : ce que le travail est, pour qui, avec quoi. Factuel (les
# visuels, le CV, les sites) ; Spynel complete.
FICHES = [
 dict(d='nextgen', nom='NextGen', site=None, proto=FIGMA['nextgen'], film=None, image='cover',
  texte="Un site maquetté sur Figma : quatre univers en images, Landscapes, Cold, Natural, Flying, et un carrousel pour passer de l'un à l'autre.",
  images=[I('cover','Landscapes'), I('gallery-01','Cold'), I('gallery-02','Natural'), I('hero','Flying'), I('gallery-03')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None, film=None, image='gallery-01',
  texte="Des affiches pour the ants, le BDE d'Epitech Bénin : la Movie Night du 28 mars à Future Studio, un sondage aux étudiants, un Hack & Snack, une compétition de jeu, les vœux, Noël, le Carême, et ma propre campagne de candidat designer.",
  images=[I('gallery-01','La Movie Night'), I('gallery-02','Ma campagne'), I('gallery-03','Le sondage'), I('plus-01','Hack & Snack'), I('plus-02','La compétition'), I('plus-03','Les vœux'), I('plus-09','Noël'), I('hero','Le Carême')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None, film=None, image='cover',
  texte="Une marque de bubble tea : son identité, et les visuels de ses parfums, Menthe Latté, Sweet Tropik, Straw Milo, Menthe Fraise.",
  images=[I('cover','Menthe Latté'), I('gallery-01','Sweet Tropik'), I('plus-04','Straw Milo'), I('plus-05','Menthe Fraise')]),
 dict(d='curious', nom='Curious.', site='https://curious-kspynel.vercel.app', proto=None, image='cover',
  film=film(f'{P}curious/presentation-1280', f'{P}curious/cover-medium.webp', 1600, 876, 'Le site Curious., filmé', webm=True),
  texte="La landing page des mix Curious., Key Lime Pie et Cheese Cake. Packaging, illustrations et lettrage sont de Sergio Laskin ; l'adaptation web, les textes et le code sont de moi, en HTML, CSS et JavaScript natifs : un yaourt en WebGL où le coulis s'enroule, le panier dans la page, le clavier et le mouvement réduit respectés.",
  images=[boucle(f'{P}curious/tourbillon-960', f'{P}curious/tourbillon.webp', 960, 526, 'Le chargement du site : deux gouttes tombent dans le yaourt, le coulis s’enroule', 'Le chargement : le coulis qui s’enroule'),
          I('dossier/sachet-lime','Key Lime Pie'), I('dossier/sachet-cheese','Cheese Cake'), I('dossier/personnage-lime'), I('dossier/personnage-cheese'), I('dossier/logo','Le logo'), I('dossier/part'), I('dossier/citronnier'),
          I('dossier/post-01','Le post d’origine, de Sergio Laskin'), I('dossier/post-02'), I('dossier/post-03'), I('dossier/post-04'), I('dossier/post-05'), I('dossier/post-06')]),
 dict(d='koya', nom='Kôya', site='https://koya-drab.vercel.app', proto=None, image='cover',
  film=film(f'{P}koya/presentation-1280', f'{P}koya/cover-medium.webp', 1600, 781, 'Le site Kôya, filmé', webm=True),
  texte="Le site d'un restaurant de cuisine béninoise à Haie Vive, Cotonou : poisson braisé, riz au gras, aloko, les créations de la maison, la carte, et la réservation d'une table. En HTML, CSS et JavaScript natifs.",
  images=[I('plus-02','Le concept'), I('plus-03','La carte'), I('plus-04','La réservation'), I('page','La page entière, à faire défiler', longue=True)]),
 dict(d='crispy', nom='Crispy', site=None, proto=FIGMA['crispy'], image='film',
  film=film(f'{P}crispy/presentation-1280', f'{P}crispy/film-medium.webp', 1280, 720, 'Le film de Mr Crispy : le menu tourne, 27 secondes', webm=True),
  texte="Mr Crispy, un restaurant : son identité et son site, maquettés sur Figma. Trois accueils, burger, pizza, wrap, les vues mobiles, et le film du menu qui tourne.",
  images=[I('gallery-01','Burger'), I('gallery-02','Pizza'), I('gallery-03','Wrap'), I('cover','Sur mobile'), I('hero')]),
 dict(d='zitawi', nom='Zitawi', site=None, proto=None, film=None, image='cover',
  texte="Un restaurant : frites, burgers, pizzas, et ses cartes, sandwichs, pizzas, plats.",
  images=[I('cover','Le visuel'), I('gallery-01','Sandwichs'), I('gallery-02','Pizzas'), I('hero','Plats')]),
 dict(d='shooting-1', nom='In Haircare', site=None, proto=None, film=None, image='hero',
  texte="Un shooting pour une marque de soins capillaires, sans studio : des images générées, dirigées comme un shooting. Le tube Easy Care, les portraits, trois modèles ensemble, les tubes à plat.",
  images=[I('hero','Trois modèles'), I('gallery-01','Le tube Easy Care'), I('cover'), I('gallery-02'), I('gallery-03'), I('plus-01'), I('plus-02'), I('plus-03'), I('plus-04'), I('plus-05','Les tubes'), I('plus-06')]),
 dict(d='visual-1', nom='Vintage', site='https://www.vintage-benin.shop', proto=None, image='film',
  film=film(f'{P}visual-1/film-son-1280.mp4', f'{P}visual-1/film-medium.webp', 1280, 720, 'Le film de Vintage, 32 secondes, avec le son'),
  texte="Une boutique de seconde main à Cotonou, en ligne : achetez, vendez et recommencez. J'y suis CTO et lead developer depuis octobre 2025, direction technique et conception UI/UX ; le site est en React et Tailwind. Son film, 32 secondes, avec le son.",
  images=[I('gallery-01','L’accueil'), I('gallery-02','Le colis'), I('gallery-03','Explorer les pépites'), I('plus-01','La page entière, à faire défiler', longue=True)]),
 dict(d='experiments-1', nom='Halloween BDE', site=None, proto=None, film=None, image='gallery-01',
  texte="La soirée Halloween de the ants, samedi 1er novembre à Cotonou, lieu mystère : deux teasers, l'affiche, les deux DJ, Charity et Alex Panda, la billetterie et le ticket d'entrée.",
  images=[I('cover','Coming soon'), I('hero'), I('gallery-01','L’affiche'), I('gallery-02','DJ Charity'), I('gallery-03','DJ Alex Panda')] + plus(1, 12) + [I('plus-13','Le ticket d’entrée')]),
 dict(d='branding-1', nom='ArbitraChain', site=None, proto=None, film=None, image='cover',
  texte="Le logotype d'une plateforme d'arbitrage sur CEX, DEX et Forex : un A pris dans une chaîne, en bleu et vert, en noir, en blanc sur noir.",
  images=[I('cover','Bleu et vert'), I('gallery-01','Noir'), I('gallery-02','Le signe'), I('hero','Blanc sur noir')]),
 dict(d='arbitra', nom='Arbitra', site=None, proto=FIGMA['arbitra'], film=None, image='gallery-03',
  texte="L'interface d'ArbitraChain, maquettée sur Figma : le tableau de bord, les tarifs, la connexion et l'inscription, la newsletter, le contact, l'accueil sur mobile et la page d'accueil entière.",
  images=[I('gallery-03','Le tableau de bord'), I('tarif','Les tarifs'), I('connexion','La connexion'), I('plus-01','L’inscription'), I('newsletter','La newsletter'), I('gallery-02','Le contact'), I('gallery-01','L’accueil, sur mobile'), I('page','L’accueil, la page entière', longue=True)]),
 dict(d='visual-2', nom='Vintage Social', site='https://www.vintage-benin.shop', proto=None, image='film',
  film=film(f'{P}visual-2/film-son-864.mp4', f'{P}visual-2/film-medium.webp', 864, 1080, 'Le film de Vintage au format 4:5, avec le son'),
  texte="Vintage sur les réseaux : vendez, achetez, donnez ; un jeu concours sur sept jours ; trouve ta pépite en 7 jours ; la livraison 100 % interne ; soixante posts du fil, les cartes de visite, et le film au format 4:5, avec le son.",
  images=[I('cover','Vendez, achetez, donnez'), I('gallery-01','Le jeu concours'), I('gallery-02','Le grand gagnant'), I('gallery-03','Ta pépite en 7 jours'), I('hero','La livraison')] + plus(1, 60) + [I('plus-62','La carte de visite'), I('plus-61')]),
 dict(d='lab', nom='Design Lab', site=None, proto=None, film=None, image='cover',
  texte="Les affiches du Students Innovation Lab, le FreeProject d'Epitech : la session du 19 au 24 février 2026 au Hub, ce que le SIL apporte, l'appel à cofounder du 3 au 6 mars, et le titre seul.",
  images=[I('cover','Du 19 au 24 février'), I('gallery-01','Ce que le SIL apporte'), I('hero','Appel à cofounder'), I('gallery-02','Le titre')]),
 dict(d='scan360', nom='Scan 360', site=None, proto=None, film=None, image='cover',
  texte="Une newsletter de veille technologique : son identité et ses visuels, « 3 infos qui comptent cette semaine », une couleur par info.",
  images=[I('cover','3 infos cette semaine'), I('gallery-01','En vert'), I('gallery-02','En violet'), I('hero','En rouge')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None, film=None, image='gallery-02',
  texte="Les canettes de la gamme Snaki, un parfum par couleur : Mangue, Fraise, Raisin, Chocolat, « tout à 1 500 F ».",
  images=[I('gallery-02','Les canettes'), I('plus-01','Mangue'), I('plus-02','Fraise'), I('plus-03','Raisin'), I('gallery-03','Chocolat'), I('hero','La gamme')]),
 dict(d='branding-2', nom='Ilôt Foncier', site=None, proto=None, film=None, image='cover',
  texte="Le logotype : une maison sur son îlot, en blanc sur orange, en bleu, en orange, et ses deux couleurs.",
  images=[I('cover','Blanc sur orange'), I('gallery-01','Bleu'), I('gallery-02','Le signe, sur orange'), I('gallery-03','Le signe'), I('hero','Orange'), I('plus-01','Les couleurs')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None, film=None, image='cover',
  texte="« Just come to Chill Guy », pour the ants : venez, on discute autour d'une bonne musique, à manger, à boire à volonté. Le 29 mars, 18 h 30, Espace Coworking, cinq tickets Koba à gagner. Et les plannings du mois, d'octobre à mars.",
  images=[I('cover','Chill Guy'), I('plus-08','Octobre'), I('plus-07','Novembre'), I('plus-05','Janvier'), I('plus-04','Février'), I('plus-06','Mars')]),
]

# ── Les cartes du ruban : teintes, mur, nature, dans l'ordre ──────
html = (RACINE / 'index.html').read_text(encoding='utf-8')
cartes = re.findall(r'<li class="carte" data-mur="([^"]+)" data-teintes="([^"]+)"', html)
natures = re.findall(r'<figcaption><b>[^<]+</b> <span>([^<]+)</span>', html)[:18]
assert len(cartes) == 18 == len(FICHES) == len(natures), (len(cartes), len(FICHES), len(natures))

def plus_coloree(cols):
    """La meme regle que le ruban (plusColoree) : la teinte la plus coloree."""
    best, score = cols[0], -1
    for c in cols:
        r, g, b = (int(c[i:i+2], 16) / 255 for i in (1, 3, 5))
        mx, mn = max(r, g, b), min(r, g, b); l = (mx + mn) / 2
        sat = 0 if mx == mn else (mx - mn) / (1 - abs(2 * l - 1))
        note = sat * (1 - abs(l - 0.55) * 1.2)
        if note > score: score, best = note, c
    return best

def typo(s):
    """Les espaces de la typographie francaise."""
    s = re.sub(r' ([:;!?»])', ' \\1', s)
    s = s.replace('« ', '« ').replace(' —', ' —')
    return s

def taille(src):
    return Image.open(RACINE / 'public' / src.lstrip('/')).size

def fichiers(d, cle):
    """Les versions d'une image : (petite, moyenne) ; les pieces du
    dossier Curious n'ont qu'une taille."""
    moy = f'{P}{d}/{cle}-medium.webp'
    if (RACINE / 'public' / moy.lstrip('/')).exists():
        pet = f'{P}{d}/{cle}-small.webp'
        return (pet if (RACINE / 'public' / pet.lstrip('/')).exists() else moy), moy
    seul = f'{P}{d}/{cle}.webp'
    assert (RACINE / 'public' / seul.lstrip('/')).exists(), (d, cle)
    return seul, seul

def rend(i, f, teintes, mur, nature):
    n = i + 1
    ident = f'fiche-{n}'
    teinte = plus_coloree(teintes.split(','))
    # Le media : le film, en grand ; sinon l'image de la carte.
    if f['film']:
        fl = f['film']; base = fl['src']
        src_mp4 = f'{base}.mp4' if fl['webm'] else base
        attrs = f' data-film="{base}"' if fl['webm'] else ''
        media = (f'<video class="fiche__video" muted loop playsinline preload="none" poster="{fl["poster"]}" width="{fl["w"]}" height="{fl["h"]}"{attrs} aria-label="{typo(fl["alt"])}">'
                 f'<source src="{src_mp4}" type="video/mp4"></video>')
        ar = fl['w'] / fl['h']
    else:
        pet, moy = fichiers(f['d'], f['image'])
        gr = f'{P}{f["d"]}/{f["image"]}-large.webp'
        w, h = taille(moy); ar = w / h
        srcset = f'{pet} 600w, {moy} 1200w' + (f', {gr} 1600w' if (RACINE / 'public' / gr.lstrip('/')).exists() else '')
        media = f'<img class="fiche__image" src="{moy}" srcset="{srcset}" sizes="100vw" width="{w}" height="{h}" alt="{f["nom"]}" loading="lazy" decoding="async">'
    # Le lien : le site, ou le prototype.
    lien = ''
    if f['site']: lien = f'<a class="fiche__lien" href="{f["site"]}" target="_blank" rel="noopener">Voir le site{FLECHE}</a>'
    elif f['proto']: lien = f'<a class="fiche__lien" href="{f["proto"]}" target="_blank" rel="noopener">Le prototype{FLECHE}</a>'
    # Toutes les images, une par une.
    lis = []
    for k, v in enumerate(f['images']):
        if v['type'] == 'img':
            pet, moy = fichiers(f['d'], v['cle'])
            w, h = taille(moy)
            alt = typo(v['cap'] or f['nom'])
            if v['longue'] or pet == moy:
                corps = f'<img src="{moy}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">'
            else:
                corps = f'<img src="{pet}" srcset="{pet} 600w, {moy} 1200w" sizes="(min-width: 1200px) 1100px, 92vw" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">'
            attrs = ' data-longue' if v['longue'] else ''
        else:
            corps = (f'<video muted loop playsinline preload="none" poster="{v["poster"]}" width="{v["w"]}" height="{v["h"]}" data-film="{v["src"]}" data-boucle aria-label="{typo(v["alt"])}">'
                     f'<source src="{v["src"]}.mp4" type="video/mp4"></video>')
            attrs = ''
        legende = f'<figcaption>{typo(v["cap"])}</figcaption>' if v['cap'] else ''
        lis.append(f'          <li{attrs}><figure>{corps}{legende}</figure></li>')
    lien_attr = f' data-lien="{f["site"] or f["proto"]}"' if (f['site'] or f['proto']) else ''
    return f'''      <article class="fiche" id="{ident}" style="--teinte:{teinte};--arm:{ar:.4f}" data-titre="{f["nom"]}" data-nature="{typo(nature)}"{lien_attr}>
        <h3 class="fiche__nom" id="{ident}-nom">{f["nom"]} <span class="fiche__nature">{typo(nature)}</span></h3>
        <figure class="fiche__media" data-fiche-media>{media}</figure>
        <p class="fiche__texte">{typo(f["texte"])} {lien}</p>
        <ul class="fiche__images">
{chr(10).join(lis)}
        </ul>
      </article>'''

articles = '\n'.join(rend(i, f, t, m, nat) for i, (f, (m, t), nat) in enumerate(zip(FICHES, cartes, natures)))

PLUS = '<svg class="ruban__plus" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
GAUCHE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
DROITE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SECTION = f'''
    <!-- ══ Les fiches ════════════════════════════════════════════════
         La vue en details de chaque travail : son film ou son image en
         grand, trois lignes, puis toutes ses images. Avec le script,
         la carte visee du ruban s'ouvre et devient la fiche, dans la
         vue du ruban ; sans lui, elles sont cette annexe, apres la
         planche, et chaque legende y mene. ══════════════════════════ -->
    <section class="fiches" id="fiches" aria-labelledby="fiches-nom" data-fiches>
      <h2 class="fiches__tete" id="fiches-nom">Les fiches</h2>
{articles}
    </section>
'''
# La vue de la fiche, dans la vue du ruban : la fiche y est deplacee a
# l'ouverture. Deux fleches en haut a droite ; fermer, c'est le bouton
# « La fiche » du ruban, qui change de mot.
VUE = f'''        <div class="fiche-vue" data-fiche-vue hidden>
          <div class="fiche-vue__corps" data-fiche-corps role="dialog" aria-modal="true" aria-label="La fiche" data-lenis-prevent tabindex="-1"></div>
          <nav class="fiche-vue__nav" aria-label="D’une fiche à l’autre">
            <button class="fiche-vue__fleche" type="button" data-fiche-prec aria-label="Fiche précédente">{GAUCHE}</button>
            <button class="fiche-vue__fleche" type="button" data-fiche-suiv aria-label="Fiche suivante">{DROITE}</button>
          </nav>
          <p class="visually-hidden" aria-live="polite" data-fiche-annonce></p>
        </div>
'''

# ── Dans la page ──────────────────────────────────────────────────
# Deja genere ? On efface, puis on refait.
if 'id="fiches"' in html:
    a = html.index('\n    <!-- ══ Les fiches'); b = html.index('</section>', a) + len('</section>\n')
    html = html[:a] + html[b:]
    if '<dialog class="fiche-boite"' in html:
        a = html.index('    <dialog class="fiche-boite"'); b = html.index('</dialog>', a) + len('</dialog>\n')
        html = html[:a] + html[b:]
    if 'data-fiche-vue' in html:
        a = html.index('        <div class="fiche-vue"'); b = html.index('</div>\n', html.index('data-fiche-annonce', a)) + len('</div>\n')
        html = html[:a] + html[b:]
    html = re.sub(r' <a class="carte__fiche" href="#fiche-\d+">La fiche</a>', '', html)
    html = re.sub(r'\n\s*<button class="ruban__fiche"[^\n]*</button>', '', html)
    assert 'class="fiche' not in html and 'data-fiche' not in html and 'data-ruban-fiche' not in html, 'reste'
# 1. L'annexe, juste apres le ruban.
i = html.index('data-ruban-regle')
j = html.index('</section>', i) + len('</section>')
html = html[:j] + '\n' + SECTION + html[j:]
# 2. « La fiche » dans la legende de chaque carte de la planche.
n = [0]
def legende(m):
    n[0] += 1
    return m.group(1) + f' <a class="carte__fiche" href="#fiche-{n[0]}">La fiche</a></figcaption>'
debut = html.index('data-ruban-piste'); fin = html.index('</ul>', debut)
piste = re.sub(r'(<figcaption>.*?)</figcaption>', legende, html[debut:fin], flags=re.S)
assert n[0] == 18, n
html = html[:debut] + piste + html[fin:]
# 3. Le bouton « La fiche » a cote du nom, dans la scene ; il dit « Fermer » quand elle est ouverte.
ancre = '<span class="ruban__detail" data-ruban-detail aria-hidden="true"></span>'
assert ancre in html
html = html.replace(ancre, ancre + '\n              <button class="ruban__fiche" type="button" data-ruban-fiche><span class="ruban__fiche-ouvre">La fiche</span><span class="ruban__fiche-ferme">Fermer</span>' + PLUS + '</button>', 1)
# 4. La vue de la fiche, dans la vue du ruban, avant le pied.
pied = '        <div class="ruban__pied" data-ruban-texte>'
assert pied in html
html = html.replace(pied, VUE + pied, 1)
(RACINE / 'index.html').write_text(html, encoding='utf-8')
print('ok', len(articles), 'images :', sum(len(f['images']) for f in FICHES))
