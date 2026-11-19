"""scenario.py — le parcours filmé sur le vrai site Curious. (outils/tournage.py).
Une seule partition pour l'ordinateur et le téléphone : les mêmes moments aux mêmes instants (secondes), sur une grille
de 100 BPM (un temps = 0,6 s). Le chargement du site dure 4,3 s ; chaque geste qui suit tombe sur un temps."""
URL = 'https://curious-kspynel.vercel.app/'
DUREE = 31.2
APPAREILS = {
    'ordinateur': dict(viewport={'width': 1440, 'height': 900}, device_scale_factor=2),
    'telephone': dict(viewport={'width': 405, 'height': 720}, device_scale_factor=4, is_mobile=True, has_touch=True,
                      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'),
}
GLIME, GCHEESE = '.range-item[data-range-item=lime] .range-pack', '.range-item[data-range-item=cheese] .range-pack'
AJOUT = ('.layer-product .dock-main', -40, 0)
SUIVRE = {'duoLime': '.duo-lime img', 'duoCheese': '.duo-cheese img', 'titre': '.landing-title', 'cta': '.landing-cta',
          'gLime': GLIME, 'gCheese': GCHEESE, 'pack': '.pack.is-active', 'vues': '.views', 'ajout': '.layer-product .dock-main',
          'mix': '.mixit', 'galerie': '.gallery[open]', 'photo': '.gallery[open] .gallery-image', 'marque': '.brand'}

# la partition (secondes) — film.js lit la même, dans rush/<appareil>/journal.json et dans T
P = dict(curseur=5.40, survolLime=6.00, survolCheese=7.20, cta=8.40, gammeLime=10.20, gammeCheese=11.40, clicLime=12.60,
         vueGauche=14.40, vueDroite=15.00, panier1=16.20, mix=17.40, vueCheese=19.20, panier2=20.40, galerie=21.60,
         photos=[22.20, 22.80, 23.40, 24.00, 24.60, 25.20], ferme=25.80, marque=27.00, remue=28.10, sortie=28.80)
# dans la galerie. Ordinateur : trois photos du Cheese Cake (détail, en scène, univers), la puce Key Lime Pie, puis sa photo
# et son univers. Téléphone : la puce est sous le bord visible du dialogue (la toucher fermerait la galerie), donc six vues
# accessibles directement : détail, en scène, univers, duo, photo, nature morte.
TH = '.gallery-thumbs > :nth-child({})'.format
PHOTOS = {'ordinateur': (TH(4), TH(5), TH(8), '[data-gallery-flavor=lime]', TH(7), TH(8)),
          'telephone': (TH(4), TH(5), TH(8), TH(6), TH(7), TH(9))}
# toutes les vues des deux sachets, chargées avant de tourner : la galerie les affiche sans attendre le réseau
AVANT = """Promise.all(window.CURIOUS.products.flatMap(p => p.views.filter(v => v.available).map(v => new Promise(r => {
  const i = new Image(); i.onload = () => i.decode().catch(() => {}).then(r); i.onerror = r; i.src = v.src; }))))"""


def ETAPES(app):
    if app == 'ordinateur':
        e = [('pose', P['curseur'], (1490, 1010)), ('montre', P['curseur']),
             ('va', P['curseur'], ('.duo-lime img', -10, 20), P['survolLime'] - P['curseur']),
             ('va', P['survolCheese'] - .55, ('.duo-cheese img', 10, 30), .55),
             ('va', P['cta'] - .55, '.landing-cta', .50), ('clic', P['cta'], None),
             ('va', P['gammeLime'] - .6, (GLIME, 0, 20), .55),
             ('va', P['gammeCheese'] - .6, (GCHEESE, -10, 30), .55),
             ('va', P['clicLime'] - .6, (GLIME, 10, 10), .55), ('clic', P['clicLime'], None),
             ('va', P['vueGauche'] - .6, '.view-thumb[data-view=three-quarter-left]', .55), ('clic', P['vueGauche'], None),
             ('va', P['vueDroite'] - .32, '.view-thumb[data-view=three-quarter-right]', .28), ('clic', P['vueDroite'], None),
             ('va', P['panier1'] - .6, AJOUT, .55), ('clic', P['panier1'], None),
             ('va', P['mix'] - .6, '.mixit', .55), ('clic', P['mix'], None),
             ('va', P['vueCheese'] - .6, '.view-thumb[data-view=three-quarter-left]', .55), ('clic', P['vueCheese'], None),
             ('va', P['panier2'] - .6, AJOUT, .55), ('clic', P['panier2'], None),
             ('va', P['galerie'] - .6, '[data-open-gallery]', .55), ('clic', P['galerie'], None)]
        for t, sel in zip(P['photos'], PHOTOS[app]):
            e += [('va', t - .4, sel, .36), ('clic', t, None)]
        e += [('va', P['ferme'] - .45, '[data-gallery] [data-close]', .40), ('clic', P['ferme'], None),
              # en se fermant sur Key Lime Pie, la galerie fait glisser la fiche vers cette saveur (1,2 s, le site ignore alors
              # les clics) : le logo est cliqué juste après
              ('va', P['marque'] - .55, '.brand', .50), ('clic', P['marque'], None),
              # de retour sur l'accueil, la main remue le yaourt à gauche, loin des sachets (leur survol afficherait leur nom)
              ('va', P['remue'] - .45, (250, 520), .45),
              ('tourne', P['remue'], (250, 630), 110, 1.0, .65),
              ('va', P['sortie'] - .1, (1510, 1020), .8), ('cache', P['sortie'] + .8)]
        return e
    # téléphone : le doigt tape ; ni survol, ni bouton « mix it » (la flèche suivante), la galerie s'ouvre en touchant le sachet
    e = [('clic', P['cta'], '.landing-cta'),
         ('clic', P['clicLime'], GLIME),
         ('clic', P['vueGauche'], '.view-thumb[data-view=three-quarter-left]'),
         ('clic', P['vueDroite'], '.view-thumb[data-view=three-quarter-right]'),
         ('clic', P['panier1'], AJOUT),
         ('clic', P['mix'], '.glass-arrow-next'),
         ('clic', P['vueCheese'], '.view-thumb[data-view=three-quarter-left]'),
         ('clic', P['panier2'], AJOUT),
         ('clic', P['galerie'], '.pack.is-active')]
    for t, sel in zip(P['photos'], PHOTOS[app]):
        e += [('clic', t, sel)]
    e += [('clic', P['ferme'], '[data-gallery] [data-close]'), ('clic', P['marque'], '.brand')]
    return e
