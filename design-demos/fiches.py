"""Genere les dix-huit fiches dans index.html, a partir des faits connus.

La fiche est une phrase : les faits sont des pastilles collees dessus,
les visuels glisses entre les mots ; dessous, les visuels en grand.
Marques dans la phrase : [[pastille]], {{v:N}} (le visuel N, en petit,
dans le texte), <<site|Voir le site>> / <<proto|Le prototype>> (un lien).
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
NATIF = 'HTML, CSS, JS natifs'

def img(d, nom, alt, cap):
    return dict(type='img', src=f'{P}{d}/{nom}-medium.webp', alt=alt, cap=cap)
def boucle(base, poster, vignette, w, h, alt, cap):
    return dict(type='boucle', src=base, poster=poster, vignette=vignette, w=w, h=h, alt=alt, cap=cap)
def film(src, poster, w, h, alt, cap, webm=False):
    return dict(type='film', src=src, poster=poster, w=w, h=h, alt=alt, cap=cap, webm=webm)

FICHES = [
 dict(d='nextgen', nom='NextGen', site=None, proto=FIGMA['nextgen'],
  phrase="[[Web design]] [[2025]] est un site maquetté sur [[Figma]] : quatre univers en images — Landscapes {{v:1}}, Cold {{v:2}}, Natural {{v:3}}, Flying {{v:4}} — et un carrousel pour passer de l'un à l'autre. <<proto|Le prototype>>",
  visuels=[img('nextgen','cover','Site NextGen, univers Landscapes','Landscapes'), img('nextgen','gallery-01','Site NextGen, univers Cold','Cold'), img('nextgen','gallery-02','Site NextGen, univers Natural','Natural'), img('nextgen','hero','Site NextGen, univers Flying','Flying')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None,
  phrase="[[Affiche]] [[2026]] — des affiches pour the ants, le BDE d'Epitech Bénin : la Movie Night du 28 mars {{v:1}} à Future Studio, popcorn et boisson offerts ; un sondage aux étudiants {{v:3}} ; un mot pour le Carême {{v:4}} ; et ma propre campagne {{v:2}}, candidat designer.",
  visuels=[img('visual-3','gallery-01','Affiche Movie Night : 28 mars, 18 h 30, Future Studio','La Movie Night'), img('visual-3','gallery-02','Affiche de campagne : Votez Spynel, designer','Ma campagne'), img('visual-3','gallery-03','Affiche Scan here : étudiants, on vous écoute','Le sondage'), img('visual-3','hero','Visuel : beau temps de Carême à tous','Le Carême')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None,
  phrase="[[Identité visuelle]] [[2025]] est une marque de bubble tea : son identité, et les visuels de ses parfums — Menthe Latté {{v:1}}, Sweet Tropik {{v:2}}.",
  visuels=[img('snaki','cover','Visuel Snaki : Menthe Latté','Menthe Latté'), img('snaki','gallery-01','Visuel Snaki : Sweet Tropik','Sweet Tropik')]),
 dict(d='curious', nom='Curious.', site='https://curious-kspynel.vercel.app', proto=None,
  phrase="[[Landing page]] [[2026]] vend les mix Curious., Key Lime Pie {{v:4}} et Cheese Cake {{v:5}}. Packaging, illustrations et lettrage sont de Sergio Laskin {{v:6}} ; l'adaptation web, les textes et le code sont de moi, en [["+NATIF+"]] : un yaourt en [[WebGL]] où le coulis s'enroule {{v:3}}, le panier dans la page, le clavier et le mouvement réduit respectés. <<site|Voir le site>>",
  visuels=[film(f'{P}curious/presentation-1280', f'{P}curious/cover-medium.webp', 1600, 876, 'Le site Curious., filmé', 'Le site, filmé', webm=True),
           img('curious','cover','Site Curious., l’accueil : « Tout devient dessert. »','L’accueil'),
           boucle(f'{P}curious/tourbillon-960', f'{P}curious/tourbillon.webp', f'{P}curious/tourbillon-coulis.webp', 960, 526, 'Le chargement du site : deux gouttes tombent dans le yaourt, le coulis s’enroule', 'Le coulis qui s’enroule'),
           dict(type='img', src=f'{P}curious/dossier/sachet-lime.webp', alt='Le sachet Key Lime Pie', cap='Key Lime Pie'),
           dict(type='img', src=f'{P}curious/dossier/sachet-cheese.webp', alt='Le sachet Cheese Cake', cap='Cheese Cake'),
           dict(type='img', src=f'{P}curious/dossier/post-01.webp', alt='Le post d’origine de Sergio Laskin, sur Instagram', cap='Le post d’origine')]),
 dict(d='koya', nom='Kôya', site='https://koya-drab.vercel.app', proto=None,
  phrase="[[Site vitrine]] [[2026]] est le site d'un restaurant de cuisine béninoise à Haie Vive, [[Cotonou]] : poisson braisé, riz au gras, aloko, les créations de la maison {{v:2}}, et la réservation d'une table — en [["+NATIF+"]]. <<site|Voir le site>>",
  visuels=[film(f'{P}koya/presentation-1280', f'{P}koya/cover-medium.webp', 1600, 781, 'Le site Kôya, filmé', 'Le site, filmé', webm=True),
           img('koya','cover','Site Kôya, l’accueil : « Le Bénin à table »','L’accueil')]),
 dict(d='crispy', nom='Crispy', site=None, proto=FIGMA['crispy'],
  phrase="[[Identité visuelle]] [[2024]] — Mr Crispy, un restaurant : son identité et son site, maquettés sur [[Figma]] — trois accueils, burger {{v:1}}, pizza {{v:2}}, wrap {{v:3}}, et les vues mobiles {{v:4}}. <<proto|Le prototype>>",
  visuels=[img('crispy','gallery-01','Site Mr Crispy, accueil burger','Burger'), img('crispy','gallery-02','Site Mr Crispy, accueil pizza','Pizza'), img('crispy','gallery-03','Site Mr Crispy, accueil wrap','Wrap'), img('crispy','cover','Site Mr Crispy, les vues mobiles','Sur mobile')]),
 dict(d='zitawi', nom='Zitawi', site=None, proto=None,
  phrase="[[Branding]] [[2024]] — un restaurant : frites, burgers, pizzas {{v:1}}, et ses cartes — sandwichs {{v:2}}, pizzas {{v:3}}, plats {{v:4}}.",
  visuels=[img('zitawi','cover','Visuel Zitawi : frites, burger, pizza','Le visuel'), img('zitawi','gallery-01','La carte Zitawi : sandwichs','Sandwichs'), img('zitawi','gallery-02','La carte Zitawi : pizzas','Pizzas'), img('zitawi','hero','La carte Zitawi : plats','Plats')]),
 dict(d='shooting-1', nom='In Haircare', site=None, proto=None,
  phrase="[[Direction artistique]] [[2026]] — un shooting pour une marque de soins capillaires, sans studio : des [[images générées]], dirigées comme un shooting — le tube Easy Care {{v:2}}, les portraits {{v:1}} {{v:3}}, et trois modèles ensemble {{v:5}}.",
  visuels=[img('shooting-1','cover','In Haircare : portrait','Portrait'), img('shooting-1','gallery-01','In Haircare : le tube Easy Care','Le tube Easy Care'), img('shooting-1','gallery-02','In Haircare : portrait, avec le tube','Portrait'), img('shooting-1','gallery-03','In Haircare : portrait, avec le tube','Portrait'), img('shooting-1','hero','In Haircare : trois modèles','Trois modèles')]),
 dict(d='visual-1', nom='Vintage', site='https://www.vintage-benin.shop', proto=None,
  phrase="[[Web design]] [[2026]] est une boutique de seconde main à Cotonou, en ligne : achetez, vendez et recommencez {{v:2}}. J'y suis [[CTO & lead developer]] depuis octobre 2025 — direction technique et conception [[UI/UX]] ; le site est en [[React]] et [[Tailwind]]. Son film, 32 secondes, avec le son {{v:1}}. <<site|Voir le site>>",
  visuels=[film(f'{P}visual-1/film-son-1280.mp4', f'{P}visual-1/film-medium.webp', 1280, 720, 'Le film de Vintage, 32 secondes, avec le son', 'Le film, avec le son'),
           img('visual-1','gallery-01','Site Vintage, l’accueil : achetez, vendez et recommencez','L’accueil'), img('visual-1','gallery-02','Site Vintage : le colis','Le colis'), img('visual-1','gallery-03','Site Vintage : explorer les pépites','Explorer les pépites')]),
 dict(d='experiments-1', nom='Halloween BDE', site=None, proto=None,
  phrase="[[Affiche]] [[2024]] — la soirée Halloween de the ants, samedi 1er novembre à Cotonou, lieu mystère : deux teasers « coming soon » {{v:1}} {{v:5}}, l'affiche {{v:2}}, et les deux DJ, Charity {{v:3}} et Alex Panda {{v:4}}.",
  visuels=[img('experiments-1','cover','Teaser Halloween : coming soon, en vert','Coming soon'), img('experiments-1','gallery-01','Affiche Halloween : samedi 1er novembre, Cotonou','L’affiche'), img('experiments-1','gallery-02','Affiche Halloween : DJ Charity','DJ Charity'), img('experiments-1','gallery-03','Affiche Halloween : DJ Alex Panda','DJ Alex Panda'), img('experiments-1','hero','Teaser Halloween : coming soon, en violet','Coming soon')]),
 dict(d='branding-1', nom='ArbitraChain', site=None, proto=None,
  phrase="[[Logotype]] [[2025]] — le logotype d'une plateforme d'arbitrage sur CEX, DEX et Forex : un A pris dans une chaîne {{v:3}}, en bleu et vert {{v:1}}, en noir {{v:2}}, en blanc sur noir {{v:4}}.",
  visuels=[img('branding-1','cover','Logotype ArbitraChain, bleu et vert','Bleu et vert'), img('branding-1','gallery-01','Logotype ArbitraChain, noir','Noir'), img('branding-1','gallery-02','Le signe ArbitraChain','Le signe'), img('branding-1','hero','Logotype ArbitraChain, blanc sur noir','Blanc sur noir')]),
 dict(d='arbitra', nom='Arbitra', site=None, proto=FIGMA['arbitra'],
  phrase="[[Interface]] [[2025]] — l'interface d'ArbitraChain, maquettée sur [[Figma]] : le tableau de bord {{v:1}}, les tarifs {{v:2}}, la connexion {{v:3}}, la newsletter {{v:4}}, le contact {{v:5}}, et l'accueil sur mobile {{v:6}}. <<proto|Le prototype>>",
  visuels=[img('arbitra','gallery-03','Arbitra : le tableau de bord','Le tableau de bord'), img('arbitra','tarif','Arbitra : les tarifs','Les tarifs'), img('arbitra','connexion','Arbitra : la connexion','La connexion'), img('arbitra','newsletter','Arbitra : la newsletter','La newsletter'), img('arbitra','gallery-02','Arbitra : le contact','Le contact'), img('arbitra','gallery-01','Arbitra : l’accueil, sur mobile','L’accueil')]),
 dict(d='visual-2', nom='Vintage Social', site='https://www.vintage-benin.shop', proto=None,
  phrase="[[Contenu de marque]] [[2026]] — Vintage sur les réseaux : vendez, achetez, donnez {{v:2}} ; un jeu concours sur sept jours {{v:3}} {{v:4}} ; « trouve ta pépite en 7 jours » {{v:5}} ; la livraison 100 % interne {{v:6}} — et le film au format [[4:5]], avec le son {{v:1}}. <<site|Voir le site>>",
  visuels=[film(f'{P}visual-2/film-son-864.mp4', f'{P}visual-2/film-medium.webp', 864, 1080, 'Le film de Vintage au format 4:5, avec le son', 'Le film, 4:5'),
           img('visual-2','cover','Vintage : vendez, achetez, donnez','Vendez, achetez, donnez'), img('visual-2','gallery-01','Vintage : le jeu concours','Le jeu concours'), img('visual-2','gallery-02','Vintage : sois notre grand gagnant','Le grand gagnant'), img('visual-2','gallery-03','Vintage : trouve ta pépite en 7 jours','Ta pépite en 7 jours'), img('visual-2','hero','Vintage : livraison 100 % interne','La livraison')]),
 dict(d='lab', nom='Design Lab', site=None, proto=None,
  phrase="[[Affiche]] [[2025]] — les affiches du Students Innovation Lab, le FreeProject d'Epitech : la session du 19 au 24 février 2026 au Hub {{v:1}}, ce que le SIL apporte {{v:2}}, l'appel à cofounder du 3 au 6 mars {{v:4}}, et le titre seul {{v:3}}.",
  visuels=[img('lab','cover','Affiche Students Innovation Lab : du 19 au 24 février 2026, au Hub','Du 19 au 24 février'), img('lab','gallery-01','Affiche : ce que le SIL vous apporte','Ce que le SIL apporte'), img('lab','gallery-02','Le titre Students Innovation Lab, FreeProject','Le titre'), img('lab','hero','Affiche : appel à cofounder SIL, du 3 au 6 mars 2026','Appel à cofounder')]),
 dict(d='scan360', nom='Scan 360', site=None, proto=None,
  phrase="[[UI/UX Design]] [[2026]] est une newsletter de veille technologique : son identité et ses visuels — « 3 infos qui comptent cette semaine » {{v:1}}, une couleur par info {{v:2}} {{v:3}} {{v:4}}.",
  visuels=[img('scan360','cover','Scan 360 : 3 infos qui comptent cette semaine','3 infos cette semaine'), img('scan360','gallery-01','Scan 360, visuel vert : l’opportunité stratégique','En vert'), img('scan360','gallery-02','Scan 360, visuel violet : des chiffres qui font peur','En violet'), img('scan360','hero','Scan 360, visuel rouge : pourquoi les entreprises recrutent différemment','En rouge')]),
 dict(d='snaki', nom='Snaki', site=None, proto=None,
  phrase="[[Packaging]] [[2025]] — les canettes de la gamme Snaki, un parfum par couleur {{v:1}}, Chocolat en tête {{v:2}}, et les visuels de prix {{v:3}}.",
  visuels=[img('snaki','gallery-02','Packaging Snaki : les canettes, tout à 1 500 F','Les canettes'), img('snaki','gallery-03','Packaging Snaki : Chocolat','Chocolat'), img('snaki','hero','Packaging Snaki : la gamme','La gamme')]),
 dict(d='branding-2', nom='Ilôt Foncier', site=None, proto=None,
  phrase="[[Branding]] [[2023]] — le logotype : une maison sur son îlot {{v:3}}, en blanc sur orange {{v:1}}, en bleu {{v:2}}, en orange {{v:5}}.",
  visuels=[img('branding-2','cover','Logotype Ilôt Foncier, blanc sur orange','Blanc sur orange'), img('branding-2','gallery-01','Logotype Ilôt Foncier, bleu','Bleu'), img('branding-2','gallery-02','Le signe Ilôt Foncier, sur orange','Le signe'), img('branding-2','gallery-03','Le signe Ilôt Foncier','Le signe'), img('branding-2','hero','Logotype Ilôt Foncier, orange','Orange')]),
 dict(d='visual-3', nom='Campagnes BDE', site=None, proto=None,
  phrase="[[Affiche]] [[2026]] — « Just come to Chill Guy » {{v:1}}, pour the ants : venez, on discute autour d'une bonne musique, à manger, à boire à volonté — le 29 mars, 18 h 30, Espace Coworking, cinq tickets Koba à gagner.",
  visuels=[img('visual-3','cover','Affiche Chill Guy : le 29 mars, 18 h 30, Espace Coworking','Chill Guy')]),
]

# ── Les cartes du ruban : leurs teintes et leur mur, dans l'ordre ──
html = (RACINE / 'index.html').read_text(encoding='utf-8')
cartes = re.findall(r'<li class="carte" data-mur="([^"]+)" data-teintes="([^"]+)"', html)
assert len(cartes) == 18 == len(FICHES), (len(cartes), len(FICHES))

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
    s = re.sub(r' ([:;!?»])', '\u202f\\1', s)
    s = s.replace('« ', '«\u00a0').replace(' —', '\u00a0—')
    return s

def taille(src):
    im = Image.open(RACINE / 'public' / src.lstrip('/'))
    return im.size

def rend(i, f, teintes, mur):
    n = i + 1
    ident = f'fiche-{n}'
    teinte = plus_coloree(teintes.split(','))
    # Les visuels : un identifiant chacun, pour y aller depuis la phrase.
    vis = []
    for k, v in enumerate(f['visuels'], 1):
        if v['type'] == 'img':
            w, h = taille(v['src'])
        else:
            w, h = v['w'], v['h']
        v['w'], v['h'], v['id'] = w, h, f'{ident}-v{k}'
        v['forme'] = 'paysage' if w >= h else 'portrait'
        vis.append(v)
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
        v = vis[int(m.group(1)) - 1]
        src = v['src'] if v['type'] == 'img' else v.get('vignette') or v['poster']
        w, h = (v['w'], v['h']) if v['type'] == 'img' else taille(src)
        return (f'<a class="fiche__oeil" href="#{v["id"]}" aria-label="Voir : {typo(v["cap"])}" style="--i:{suivant()}">'
                f'<img src="{src}" width="{w}" height="{h}" alt="" loading="lazy" decoding="async"></a>')
    def lien(m):
        cle, texte = m.group(1), m.group(2)
        href = f['site'] if cle == 'site' else f['proto']
        assert href, (f['nom'], cle)
        return f'<a class="fiche__lien" href="{href}" target="_blank" rel="noopener" style="--i:{suivant()}">{texte}{FLECHE}</a>'
    phrase = f['phrase']
    # D'abord le texte (typographie), puis les marques, qui ne doivent pas etre touchees.
    morceaux = re.split(r'(\[\[.*?\]\]|\{\{v:\d+\}\}|<<.*?>>)', phrase)
    out = []
    for mcx in morceaux:
        if mcx.startswith('[['): out.append(re.sub(r'\[\[(.*?)\]\]', pastille, mcx))
        elif mcx.startswith('{{'): out.append(re.sub(r'\{\{v:(\d+)\}\}', oeil, mcx))
        elif mcx.startswith('<<'): out.append(re.sub(r'<<(\w+)\|(.*?)>>', lien, mcx))
        else: out.append(typo(mcx))
    phrase_html = ''.join(out)
    # La ponctuation qui suit une pastille ou un petit visuel lui reste
    # collee : sans marge, et sans retour a la ligne entre les deux.
    # (jusqu'a la premiere balise fermante seulement : sinon la premiere
    # pastille sans ponctuation avalait tout jusqu'a la suivante)
    phrase_html = re.sub(r'(<(a|span) class="fiche__(?:oeil|pastille|lien)")([^>]*>(?:(?!</\2>).)*</\2>)(\u202f?[,.;:!?\u2026»])',
                         lambda m: f'<span class="fiche__lie">{m.group(1)} data-suite{m.group(3)}{m.group(4)}</span>', phrase_html)
    # Les visuels en grand.
    lis = []
    for k, v in enumerate(vis):
        if v['type'] == 'img':
            corps = f'<img src="{v["src"]}" width="{v["w"]}" height="{v["h"]}" alt="{typo(v["alt"])}" loading="lazy" decoding="async">'
            attrs = ''
        elif v['type'] == 'boucle':
            corps = (f'<video muted loop playsinline preload="none" poster="{v["poster"]}" width="{v["w"]}" height="{v["h"]}" data-film="{v["src"]}" data-boucle aria-label="{typo(v["alt"])}">'
                     f'<source src="{v["src"]}.mp4" type="video/mp4"></video>')
            attrs = ' data-film'
        else:
            base = v['src']
            if v['webm']:
                corps = (f'<video controls playsinline preload="none" poster="{v["poster"]}" width="{v["w"]}" height="{v["h"]}" data-film="{base}" aria-label="{typo(v["alt"])}">'
                         f'<source src="{base}.mp4" type="video/mp4"></video>')
            else:
                corps = (f'<video controls playsinline preload="none" poster="{v["poster"]}" width="{v["w"]}" height="{v["h"]}" aria-label="{typo(v["alt"])}">'
                         f'<source src="{base}" type="video/mp4"></video>')
            attrs = ' data-film'
        lis.append(f'          <li id="{v["id"]}" data-forme="{v["forme"]}"{attrs} style="--i:{k}"><figure>{corps}<figcaption><span class="fiche__etiquette">{typo(v["cap"])}</span></figcaption></figure></li>')
    return f'''      <article class="fiche" id="{ident}" style="--teinte:{teinte}" data-mur="{mur}">
        <p class="fiche__compte"><b>{n:02d}</b>\u2009/\u200918</p>
        <div class="fiche__phrase"><h3 class="fiche__nom" id="{ident}-nom">{f["nom"]}</h3> {phrase_html}</div>
        <ul class="fiche__visuels">
{chr(10).join(lis)}
        </ul>
      </article>'''

articles = '\n'.join(rend(i, f, t, m) for i, (f, (m, t)) in enumerate(zip(FICHES, cartes)))

SECTION = f'''
    <!-- ══ Les fiches ════════════════════════════════════════════════
         La vue en details de chaque travail. Une fiche est une phrase :
         les faits sont des pastilles collees dessus, les visuels glisses
         entre les mots ; dessous, les visuels en grand, le film, le lien.
         Avec le script, elles s'ouvrent depuis le ruban dans la boite qui
         suit ; sans lui, elles sont cette annexe, apres la planche, et
         chaque legende y mene. ══════════════════════════════════════ -->
    <section class="fiches" id="fiches" aria-labelledby="fiches-nom" data-fiches>
      <h2 class="fiches__tete" id="fiches-nom">Les fiches</h2>
      <p class="fiches__sous">Un travail, une phrase\u202f: ce qu'il est, pour qui, avec quoi.</p>
{articles}
    </section>
    <dialog class="fiche-boite" data-fiche-boite data-lenis-prevent aria-label="La fiche">
      <div class="fiche-boite__mur" data-fiche-mur aria-hidden="true"><i></i><img alt="" decoding="async"></div>
      <div class="fiche-boite__lavis" aria-hidden="true"></div>
      <button class="fiche-boite__fermer" type="button" data-fiche-fermer>Fermer<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>
      <div class="fiche-boite__corps" data-fiche-corps></div>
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
PLUS = '<svg class="ruban__plus" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
html = html.replace(ancre, ancre + '\n              <button class="ruban__fiche" type="button" data-ruban-fiche>La fiche' + PLUS + '</button>', 1)
(RACINE / 'index.html').write_text(html, encoding='utf-8')
print('ok', len(articles))
