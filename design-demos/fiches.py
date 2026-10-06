"""Genere les dix-huit fiches dans index.html, a partir des faits connus.

La fiche est une phrase : les faits sont des pastilles collees dessus,
les visuels glisses entre les mots ; dessus le film, la presentation ;
dessous, toutes les images du travail. Marques dans la phrase :
[[pastille]], {{v:cle}} (l'image `cle`, en petit, dans le texte),
{{film}} (le film), <<site|Voir le site>> / <<proto|Le prototype>>.

Se relance sans doublon : il efface ce qu'il a genere, puis refait.

    python3 design-demos/fiches.py
"""
import re, pathlib, glob, os
from PIL import Image

RACINE = pathlib.Path('/Users/kspynel/TEK3/Project/Portfolio')
P = '/assets/projects/'
FLECHE = '<svg class="fiche__fleche" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
FIGMA = {
    'nextgen': 'https://www.figma.com/proto/Dud3EhOiK2vT00HF5B7qNS/Untitled?node-id=45-939&t=Yed49kabdS1fRalB-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1',
    'crispy': 'https://www.figma.com/proto/xSiBjZ3JN99ihmTEbOb0z4/resto?node-id=6-174&t=Yed49kabdS1fRalB-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1',
    'arbitra': 'https://www.figma.com/proto/b8TkVP7lMw4LAY9gOsnQi2/ArbitraChain?node-id=31-2&t=fgSWQafFTUAIM2VK-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=31%3A2',
}
NATIF = 'HTML, CSS, JS natifs'
# La disposition des images, selon la nature du travail : les ecrans
# debout sur le sol avec leur reflet (`sol`), les affiches et les photos
# epinglees au mur, penchees, qui se chevauchent (`mur`), les identites
# avec leur premiere image en grand (`planche`).
DISPOSITION = {'nextgen': 'sol', 'curious': 'sol', 'koya': 'sol', 'crispy': 'sol', 'visual-1': 'sol', 'arbitra': 'sol',
               'visual-3': 'mur', 'experiments-1': 'mur', 'visual-2': 'mur', 'lab': 'mur', 'scan360': 'mur', 'shooting-1': 'mur',
               'snaki': 'planche', 'zitawi': 'planche', 'branding-1': 'planche', 'branding-2': 'planche'}

# Une image : (cle, legende ou None). La cle est le nom du fichier sans
# `-medium.webp` ; `longue` pour une page entiere, a faire defiler.
def I(cle, cap=None, longue=False): return dict(type='img', cle=cle, cap=cap, longue=longue)
def plus(a, b, cap=None): return [I(f'plus-{n:02d}', cap) for n in range(a, b + 1)]
def film(src, poster, w, h, alt, cap, webm=False): return dict(src=src, poster=poster, w=w, h=h, alt=alt, cap=cap, webm=webm)
def boucle(base, poster, vignette, w, h, alt, cap): return dict(type='boucle', src=base, poster=poster, vignette=vignette, w=w, h=h, alt=alt, cap=cap)

FICHES = [
 dict(d='nextgen', nom='NextGen', site=None, proto=FIGMA['nextgen'], film=None,
  phrase="[[Web design]] [[2025]] est un site maquetté sur [[Figma]] : quatre univers en images — Landscapes {{v:cover}}, Cold {{v:gallery-01}}, Natural {{v:gallery-02}}, Flying {{v:hero}} — et un carrousel pour passer de l'un à l'autre. <<proto|Le prototype>>",
  images=[I('cover','Landscapes'), I('gallery-01','Cold'), I('gallery-02','Natural'), I('hero','Flying'), I('gallery-03')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None, film=None,
  phrase="[[Affiche]] [[2026]] — des affiches pour the ants, le BDE d'Epitech Bénin : la Movie Night du 28 mars {{v:gallery-01}} à Future Studio, popcorn et boisson offerts ; un sondage aux étudiants {{v:gallery-03}} ; un Hack & Snack {{v:plus-01}} et une compétition de jeu {{v:plus-02}} ; les vœux de l'année {{v:plus-03}}, Noël {{v:plus-09}} et le Carême {{v:hero}} ; et ma propre campagne {{v:gallery-02}}, candidat designer.",
  images=[I('gallery-01','La Movie Night'), I('gallery-02','Ma campagne'), I('gallery-03','Le sondage'), I('plus-01','Hack & Snack'), I('plus-02','La compétition'), I('plus-03','Les vœux'), I('plus-09','Noël'), I('hero','Le Carême')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None, film=None,
  phrase="[[Identité visuelle]] [[2025]] est une marque de bubble tea : son identité, et les visuels de ses parfums — Menthe Latté {{v:cover}}, Sweet Tropik {{v:gallery-01}}, Straw Milo {{v:plus-04}}, Menthe Fraise {{v:plus-05}}.",
  images=[I('cover','Menthe Latté'), I('gallery-01','Sweet Tropik'), I('plus-04','Straw Milo'), I('plus-05','Menthe Fraise')]),
 dict(d='curious', nom='Curious.', site='https://curious-kspynel.vercel.app', proto=None,
  film=film(f'{P}curious/presentation-1280', f'{P}curious/cover-medium.webp', 1600, 876, 'Le site Curious., filmé', 'Le site, filmé', webm=True),
  phrase="[[Landing page]] [[2026]] vend les mix Curious., Key Lime Pie {{v:dossier/sachet-lime}} et Cheese Cake {{v:dossier/sachet-cheese}}. Packaging, illustrations et lettrage sont de Sergio Laskin {{v:dossier/post-01}} ; l'adaptation web, les textes et le code sont de moi, en [["+NATIF+"]] : un yaourt en [[WebGL]] où le coulis s'enroule {{v:tourbillon-960}}, le panier dans la page, le clavier et le mouvement réduit respectés. <<site|Voir le site>>",
  images=[I('cover','L’accueil'),
          boucle(f'{P}curious/tourbillon-960', f'{P}curious/tourbillon.webp', f'{P}curious/tourbillon-coulis.webp', 960, 526, 'Le chargement du site : deux gouttes tombent dans le yaourt, le coulis s’enroule', 'Le coulis qui s’enroule'),
          I('dossier/sachet-lime','Key Lime Pie'), I('dossier/sachet-cheese','Cheese Cake'), I('dossier/personnage-lime'), I('dossier/personnage-cheese'), I('dossier/logo','Le logo'), I('dossier/part'), I('dossier/citronnier'),
          I('dossier/post-01','Le post d’origine'), I('dossier/post-02'), I('dossier/post-03'), I('dossier/post-04'), I('dossier/post-05'), I('dossier/post-06')]),
 dict(d='koya', nom='Kôya', site='https://koya-drab.vercel.app', proto=None,
  film=film(f'{P}koya/presentation-1280', f'{P}koya/cover-medium.webp', 1600, 781, 'Le site Kôya, filmé', 'Le site, filmé', webm=True),
  phrase="[[Site vitrine]] [[2026]] est le site d'un restaurant de cuisine béninoise à Haie Vive, [[Cotonou]] : poisson braisé, riz au gras, aloko, les créations de la maison {{v:cover}} — le concept {{v:plus-02}}, la carte {{v:plus-03}}, la réservation {{v:plus-04}} —, en [["+NATIF+"]]. <<site|Voir le site>>",
  images=[I('cover','L’accueil'), I('plus-02','Le concept'), I('plus-03','La carte'), I('plus-04','La réservation'), I('page','La page entière, à faire défiler', longue=True)]),
 dict(d='crispy', nom='Crispy', site=None, proto=FIGMA['crispy'],
  film=film(f'{P}crispy/presentation-1280', f'{P}crispy/film-medium.webp', 1280, 720, 'Le film de Mr Crispy : le menu tourne, 27 secondes', 'Le film', webm=True),
  phrase="[[Identité visuelle]] [[2024]] — Mr Crispy, un restaurant : son identité et son site, maquettés sur [[Figma]] — trois accueils, burger {{v:gallery-01}}, pizza {{v:gallery-02}}, wrap {{v:gallery-03}}, et les vues mobiles {{v:cover}}. <<proto|Le prototype>>",
  images=[I('gallery-01','Burger'), I('gallery-02','Pizza'), I('gallery-03','Wrap'), I('cover','Sur mobile'), I('hero')]),
 dict(d='zitawi', nom='Zitawi', site=None, proto=None, film=None,
  phrase="[[Branding]] [[2024]] — un restaurant : frites, burgers, pizzas {{v:cover}}, et ses cartes — sandwichs {{v:gallery-01}}, pizzas {{v:gallery-02}}, plats {{v:hero}}.",
  images=[I('cover','Le visuel'), I('gallery-01','Sandwichs'), I('gallery-02','Pizzas'), I('hero','Plats')]),
 dict(d='shooting-1', nom='In Haircare', site=None, proto=None, film=None,
  phrase="[[Direction artistique]] [[2026]] — un shooting pour une marque de soins capillaires, sans studio : des [[images générées]], dirigées comme un shooting — le tube Easy Care {{v:gallery-01}}, les portraits {{v:cover}} {{v:plus-01}}, trois modèles ensemble {{v:hero}}, et les tubes à plat {{v:plus-05}}.",
  images=[I('hero','Trois modèles'), I('gallery-01','Le tube Easy Care'), I('cover'), I('gallery-02'), I('gallery-03'), I('plus-01'), I('plus-02'), I('plus-03'), I('plus-04'), I('plus-05','Les tubes'), I('plus-06')]),
 dict(d='visual-1', nom='Vintage', site='https://www.vintage-benin.shop', proto=None,
  film=film(f'{P}visual-1/film-son-1280.mp4', f'{P}visual-1/film-medium.webp', 1280, 720, 'Le film de Vintage, 32 secondes, avec le son', 'Le film, avec le son'),
  phrase="[[Web design]] [[2026]] est une boutique de seconde main à Cotonou, en ligne : achetez, vendez et recommencez {{v:gallery-01}}. J'y suis [[CTO & lead developer]] depuis octobre 2025 — direction technique et conception [[UI/UX]] ; le site est en [[React]] et [[Tailwind]]. L'accueil, le colis {{v:gallery-02}}, les pépites {{v:gallery-03}}, et la page entière {{v:plus-01}}. <<site|Voir le site>>",
  images=[I('gallery-01','L’accueil'), I('gallery-02','Le colis'), I('gallery-03','Explorer les pépites'), I('plus-01','La page entière, à faire défiler', longue=True)]),
 dict(d='experiments-1', nom='Halloween BDE', site=None, proto=None, film=None,
  phrase="[[Affiche]] [[2024]] — la soirée Halloween de the ants, samedi 1er novembre à Cotonou, lieu mystère : deux teasers « coming soon » {{v:cover}} {{v:hero}}, l'affiche {{v:gallery-01}}, les deux DJ, Charity {{v:gallery-02}} et Alex Panda {{v:gallery-03}}, la billetterie {{v:plus-05}} et le ticket d'entrée {{v:plus-13}}.",
  images=[I('cover','Coming soon'), I('hero'), I('gallery-01','L’affiche'), I('gallery-02','DJ Charity'), I('gallery-03','DJ Alex Panda')] + plus(1, 12) + [I('plus-13','Le ticket d’entrée')]),
 dict(d='branding-1', nom='ArbitraChain', site=None, proto=None, film=None,
  phrase="[[Logotype]] [[2025]] — le logotype d'une plateforme d'arbitrage sur CEX, DEX et Forex : un A pris dans une chaîne {{v:gallery-02}}, en bleu et vert {{v:cover}}, en noir {{v:gallery-01}}, en blanc sur noir {{v:hero}}.",
  images=[I('cover','Bleu et vert'), I('gallery-01','Noir'), I('gallery-02','Le signe'), I('hero','Blanc sur noir')]),
 dict(d='arbitra', nom='Arbitra', site=None, proto=FIGMA['arbitra'], film=None,
  phrase="[[Interface]] [[2025]] — l'interface d'ArbitraChain, maquettée sur [[Figma]] : le tableau de bord {{v:gallery-03}}, les tarifs {{v:tarif}}, la connexion {{v:connexion}} et l'inscription {{v:plus-01}}, la newsletter {{v:newsletter}}, le contact {{v:gallery-02}}, l'accueil sur mobile {{v:gallery-01}} et la page d'accueil entière {{v:page}}. <<proto|Le prototype>>",
  images=[I('gallery-03','Le tableau de bord'), I('tarif','Les tarifs'), I('connexion','La connexion'), I('plus-01','L’inscription'), I('newsletter','La newsletter'), I('gallery-02','Le contact'), I('gallery-01','L’accueil, sur mobile'), I('page','L’accueil, la page entière', longue=True)]),
 dict(d='visual-2', nom='Vintage Social', site='https://www.vintage-benin.shop', proto=None,
  film=film(f'{P}visual-2/film-son-864.mp4', f'{P}visual-2/film-medium.webp', 864, 1080, 'Le film de Vintage au format 4:5, avec le son', 'Le film, 4:5'),
  phrase="[[Contenu de marque]] [[2026]] — Vintage sur les réseaux : vendez, achetez, donnez {{v:cover}} ; un jeu concours sur sept jours {{v:gallery-01}} {{v:gallery-02}} ; « trouve ta pépite en 7 jours » {{v:gallery-03}} ; la livraison 100 % interne {{v:hero}} ; soixante posts du fil {{v:plus-10}} {{v:plus-30}} {{v:plus-50}}, les cartes de visite {{v:plus-62}} — et le film au format [[4:5]], avec le son.",
  images=[I('cover','Vendez, achetez, donnez'), I('gallery-01','Le jeu concours'), I('gallery-02','Le grand gagnant'), I('gallery-03','Ta pépite en 7 jours'), I('hero','La livraison')] + plus(1, 60) + [I('plus-62','La carte de visite'), I('plus-61')]),
 dict(d='lab', nom='Design Lab', site=None, proto=None, film=None,
  phrase="[[Affiche]] [[2025]] — les affiches du Students Innovation Lab, le FreeProject d'Epitech : la session du 19 au 24 février 2026 au Hub {{v:cover}}, ce que le SIL apporte {{v:gallery-01}}, l'appel à cofounder du 3 au 6 mars {{v:hero}}, et le titre seul {{v:gallery-02}}.",
  images=[I('cover','Du 19 au 24 février'), I('gallery-01','Ce que le SIL apporte'), I('hero','Appel à cofounder'), I('gallery-02','Le titre')]),
 dict(d='scan360', nom='Scan 360', site=None, proto=None, film=None,
  phrase="[[UI/UX Design]] [[2026]] est une newsletter de veille technologique : son identité et ses visuels — « 3 infos qui comptent cette semaine » {{v:cover}}, une couleur par info {{v:gallery-01}} {{v:gallery-02}} {{v:hero}}.",
  images=[I('cover','3 infos cette semaine'), I('gallery-01','En vert'), I('gallery-02','En violet'), I('hero','En rouge')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None, film=None,
  phrase="[[Packaging]] [[2025]] — les canettes de la gamme Snaki, un parfum par couleur {{v:gallery-02}} : Mangue {{v:plus-01}}, Fraise {{v:plus-02}}, Raisin {{v:plus-03}}, Chocolat {{v:gallery-03}} — « tout à 1 500 F » {{v:hero}}.",
  images=[I('gallery-02','Les canettes'), I('plus-01','Mangue'), I('plus-02','Fraise'), I('plus-03','Raisin'), I('gallery-03','Chocolat'), I('hero','La gamme')]),
 dict(d='branding-2', nom='Ilôt Foncier', site=None, proto=None, film=None,
  phrase="[[Branding]] [[2023]] — le logotype : une maison sur son îlot {{v:gallery-03}}, en blanc sur orange {{v:cover}}, en bleu {{v:gallery-01}}, en orange {{v:hero}}, et ses deux couleurs {{v:plus-01}}.",
  images=[I('cover','Blanc sur orange'), I('gallery-01','Bleu'), I('gallery-02','Le signe, sur orange'), I('gallery-03','Le signe'), I('hero','Orange'), I('plus-01','Les couleurs')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None, film=None,
  phrase="[[Affiche]] [[2026]] — « Just come to Chill Guy » {{v:cover}}, pour the ants : venez, on discute autour d'une bonne musique, à manger, à boire à volonté — le 29 mars, 18 h 30, Espace Coworking, cinq tickets Koba à gagner. Et les plannings du mois, d'octobre {{v:plus-08}} à mars {{v:plus-06}}.",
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
    # Les images : chacune son identifiant, pour y aller depuis la phrase.
    par_cle = {}
    for k, v in enumerate(f['images'], 1):
        v['id'] = f'{ident}-v{k}'
        if v['type'] == 'img':
            v['petite'], v['moyenne'] = fichiers(f['d'], v['cle'])
            v['w'], v['h'] = taille(v['moyenne'])
            par_cle[v['cle']] = v
        else:
            par_cle[v['src'].split('/')[-1]] = v
    # La phrase : les marques deviennent pastilles, petits visuels et liens.
    compteur = [0]
    def suivant():
        j = compteur[0]; compteur[0] += 1; return j
    PENTES = ('-2.5deg', '2deg', '-1.2deg', '1.6deg')
    pentes = [0]
    def pastille(m):
        r = PENTES[pentes[0] % len(PENTES)]; pentes[0] += 1
        return f'<span class="fiche__pastille" style="--i:{suivant()};--r:{r}">{typo(m.group(1))}</span>'
    def oeil(m):
        cle = m.group(1)
        if cle == 'film':
            fl = f['film']; src = fl['poster']; w, h = taille(src); cible = f'{ident}-film'; cap = fl['cap']
        else:
            v = par_cle[cle]
            if v['type'] == 'img': src, w, h, cible, cap = v['petite'], v['w'], v['h'], v['id'], v['cap'] or f['nom']
            else: src = v['vignette']; w, h = taille(src); cible, cap = v['id'], v['cap']
        return (f'<a class="fiche__oeil" href="#{cible}" aria-label="Voir : {typo(cap)}" style="--i:{suivant()}">'
                f'<img src="{src}" width="{w}" height="{h}" alt="" loading="lazy" decoding="async"></a>')
    def lien(m):
        cle, texte = m.group(1), m.group(2)
        href = f['site'] if cle == 'site' else f['proto']
        assert href, (f['nom'], cle)
        return f'<a class="fiche__lien" href="{href}" target="_blank" rel="noopener" style="--i:{suivant()}">{texte}{FLECHE}</a>'
    morceaux = re.split(r'(\[\[.*?\]\]|\{\{(?:v:[\w/-]+|film)\}\}|<<.*?>>)', f['phrase'])
    out = []
    for mcx in morceaux:
        if mcx.startswith('[['): out.append(re.sub(r'\[\[(.*?)\]\]', pastille, mcx))
        elif mcx.startswith('{{'): out.append(re.sub(r'\{\{(?:v:)?([\w/-]+)\}\}', oeil, mcx))
        elif mcx.startswith('<<'): out.append(re.sub(r'<<(\w+)\|(.*?)>>', lien, mcx))
        else: out.append(typo(mcx))
    phrase_html = ''.join(out)
    # La ponctuation qui suit une pastille ou un petit visuel lui reste
    # collee : sans marge, et dans un span insecable (jusqu'a la premiere
    # balise fermante seulement).
    phrase_html = re.sub(r'(<(a|span) class="fiche__(?:oeil|pastille|lien)")([^>]*>(?:(?!</\2>).)*</\2>)( ?[,.;:!?…»])',
                         lambda m: f'<span class="fiche__lie">{m.group(1)} data-suite{m.group(3)}{m.group(4)}</span>', phrase_html)
    # Le film : la presentation, en grand, avec son reflet.
    film_html = ''
    if f['film']:
        fl = f['film']; base = fl['src']
        if fl['webm']:
            video = (f'<video class="fiche__video" controls playsinline preload="none" poster="{fl["poster"]}" width="{fl["w"]}" height="{fl["h"]}" data-film="{base}" aria-label="{typo(fl["alt"])}">'
                     f'<source src="{base}.mp4" type="video/mp4"></video>')
        else:
            video = (f'<video class="fiche__video" controls playsinline preload="none" poster="{fl["poster"]}" width="{fl["w"]}" height="{fl["h"]}" aria-label="{typo(fl["alt"])}">'
                     f'<source src="{base}" type="video/mp4"></video>')
        pw, ph = taille(fl['poster'])
        film_html = (f'\n        <figure class="fiche__film" id="{ident}-film" style="--arf:{fl["w"]/fl["h"]:.4f}" data-fiche-film>{video}'
                     f'<img class="fiche__reflet" src="{fl["poster"]}" width="{pw}" height="{ph}" alt="" aria-hidden="true" loading="lazy" decoding="async">'
                     f'<figcaption><span class="fiche__etiquette">{typo(fl["cap"])}</span></figcaption></figure>')
    # Toutes les images, a leur format.
    lis = []
    dispo = DISPOSITION[f['d']]
    for k, v in enumerate(f['images']):
        pente = ((k * 7) % 5 - 2) * 1.3   # au mur, chaque image penche un peu, a sa facon
        if v['type'] == 'img':
            ar = v['w'] / v['h']
            if v['longue']:
                corps = f'<img src="{v["moyenne"]}" width="{v["w"]}" height="{v["h"]}" alt="{typo(v["cap"] or f["nom"])}" loading="lazy" decoding="async">'
            elif v['petite'] == v['moyenne']:
                corps = f'<img src="{v["moyenne"]}" width="{v["w"]}" height="{v["h"]}" alt="{typo(v["cap"] or f["nom"])}" loading="lazy" decoding="async">'
            else:
                corps = (f'<img src="{v["petite"]}" srcset="{v["petite"]} 600w, {v["moyenne"]} 1200w" sizes="(min-width: 900px) {min(60, max(14, round(ar * 18)))}vw, {min(100, max(30, round(ar * 45)))}vw" '
                         f'width="{v["w"]}" height="{v["h"]}" alt="{typo(v["cap"] or f["nom"])}" loading="lazy" decoding="async">')
            attrs = ' data-longue' if v['longue'] else ''
            # Debout sur le sol : son reflet, retourne par la feuille de styles.
            if dispo == 'sol' and not v['longue']:
                corps += f'<img class="fiche__sol" src="{v["petite"]}" width="{v["w"]}" height="{v["h"]}" alt="" aria-hidden="true" loading="lazy" decoding="async">'
        else:
            ar = v['w'] / v['h']
            corps = (f'<video muted loop playsinline preload="none" poster="{v["poster"]}" width="{v["w"]}" height="{v["h"]}" data-film="{v["src"]}" data-boucle aria-label="{typo(v["alt"])}">'
                     f'<source src="{v["src"]}.mp4" type="video/mp4"></video>')
            attrs = ''
        legende = f'<figcaption><span class="fiche__etiquette">{typo(v["cap"])}</span></figcaption>' if v['cap'] else ''
        lis.append(f'          <li id="{v["id"]}" style="--ar:{ar:.4f};--i:{k};--pente:{pente:.1f}"{attrs}><figure>{corps}{legende}</figure></li>')
    lis.append('          <li class="fiche__cale" aria-hidden="true"></li>')
    lien_attr = f' data-lien="{f["site"] or f["proto"]}"' if (f['site'] or f['proto']) else ''
    return f'''      <article class="fiche" id="{ident}" style="--teinte:{teinte}" data-mur="{mur}" data-titre="{f["nom"]}" data-nature="{typo(nature)}"{lien_attr}>
        <p class="fiche__compte"><b>{n:02d}</b> / 18</p>{film_html}
        <div class="fiche__phrase"><h3 class="fiche__nom" id="{ident}-nom">{f["nom"]}</h3> {phrase_html}</div>
        <ul class="fiche__images" data-fiche-images data-disposition="{dispo}">
{chr(10).join(lis)}
        </ul>
      </article>'''

articles = '\n'.join(rend(i, f, t, m, nat) for i, (f, (m, t), nat) in enumerate(zip(FICHES, cartes, natures)))

PLUS = '<svg class="ruban__plus" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
GAUCHE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
DROITE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SECTION = f'''
    <!-- ══ Les fiches ════════════════════════════════════════════════
         La vue en details de chaque travail. Le film en grand, la
         presentation ; une phrase, ou les faits sont des pastilles
         collees et les visuels glisses entre les mots ; puis toutes les
         images du travail, a leur format. Avec le script, elles
         s'ouvrent depuis le ruban dans la boite qui suit, et l'on passe
         de l'une a l'autre ; sans lui, elles sont cette annexe, apres la
         planche, et chaque legende y mene. ══════════════════════════ -->
    <section class="fiches" id="fiches" aria-labelledby="fiches-nom" data-fiches>
      <h2 class="fiches__tete" id="fiches-nom">Les fiches</h2>
      <p class="fiches__sous">Un travail, une phrase : ce qu'il est, pour qui, avec quoi — et toutes ses images.</p>
{articles}
    </section>
    <dialog class="fiche-boite" data-fiche-boite data-lenis-prevent aria-label="La fiche">
      <div class="fiche-boite__mur" data-fiche-mur aria-hidden="true"><i></i><img alt="" decoding="async"></div>
      <div class="fiche-boite__lavis" aria-hidden="true"></div>
      <div class="fiche-boite__corps" data-fiche-corps></div>
      <div class="fiche-boite__vague" data-fiche-vague aria-hidden="true"></div>
      <header class="fiche-boite__haut">
        <p class="fiche-boite__compte"><span class="fiche-boite__roule" data-fiche-compte aria-hidden="true"></span> / 18</p>
        <button class="fiche-boite__fermer" type="button" data-fiche-fermer>Fermer<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>
      </header>
      <!-- La matiere suit dans la fiche, a la couleur du travail : la meme
           que dans le titre et au pied du ruban. Le script la fait vivre. -->
      <span class="fiche-boite__marque" data-fiche-marque aria-hidden="true">
        <svg class="fiche-boite__goo" data-fiche-goo viewBox="0 0 120 60" aria-hidden="true">
          <defs>
            <filter id="fiche-goo" x="-35%" y="-45%" width="170%" height="190%">
              <feGaussianBlur stdDeviation="5" result="f"/>
              <feColorMatrix in="f" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12"/>
            </filter>
            <linearGradient id="fiche-deg" x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0" stop-color="var(--forme-a)"/><stop offset="1" stop-color="var(--forme-b)"/>
            </linearGradient>
          </defs>
          <g filter="url(#fiche-goo)" fill="url(#fiche-deg)">
            <circle r="12" cx="54" cy="28"/><circle r="11" cx="66" cy="32"/><circle r="10" cx="60" cy="24"/><circle r="9" cx="64" cy="35"/>
          </g>
        </svg>
      </span>
      <nav class="fiche-boite__pied" aria-label="D’une fiche à l’autre">
        <button class="fiche-boite__fleche" type="button" data-fiche-prec aria-label="Fiche précédente">{GAUCHE}</button>
        <p class="fiche-boite__ligne"><span class="fiche-boite__nature" data-fiche-nature></span><a class="fiche-boite__lien" data-fiche-lien href="#" target="_blank" rel="noopener" hidden>Voir le site{FLECHE.replace('fiche__fleche', 'fiche-boite__fleche-lien')}</a></p>
        <button class="fiche-boite__fleche" type="button" data-fiche-suiv aria-label="Fiche suivante">{DROITE}</button>
      </nav>
      <p class="visually-hidden" aria-live="polite" data-fiche-annonce></p>
    </dialog>
'''

# ── Dans la page ──────────────────────────────────────────────────
# Deja genere ? On efface, puis on refait.
if 'id="fiches"' in html:
    a = html.index('\n    <!-- ══ Les fiches'); b = html.index('</dialog>', a) + len('</dialog>\n')
    html = html[:a] + html[b:]
    html = re.sub(r' <a class="carte__fiche" href="#fiche-\d+">La fiche</a>', '', html)
    html = re.sub(r'\n\s*<button class="ruban__fiche"[^\n]*</button>', '', html)
    assert 'class="fiche' not in html and 'data-fiche' not in html and 'data-ruban-fiche' not in html, 'reste'
# 1. L'annexe et la boite, juste apres le ruban.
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
# 3. Le bouton « La fiche » a cote du nom, dans la scene.
ancre = '<span class="ruban__detail" data-ruban-detail aria-hidden="true"></span>'
assert ancre in html
html = html.replace(ancre, ancre + '\n              <button class="ruban__fiche" type="button" data-ruban-fiche>La fiche' + PLUS + '</button>', 1)
(RACINE / 'index.html').write_text(html, encoding='utf-8')
print('ok', len(articles), 'images :', sum(len(f['images']) for f in FICHES))
