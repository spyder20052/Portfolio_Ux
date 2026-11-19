"""scenario.py — le prototype Figma de Mr Crispy, filmé sous horloge virtuelle (outils/tournage.py).
Le carrousel de l'accueil passe ses six plats : un clic sur chaque point, 1,2 s de transition (deux temps à 100 BPM).
Le temps du tournage est celui du film. La descente dans la page n'est pas filmée ici : Figma lisse la molette avec
du retard, et cette partie du prototype est statique ; le film fait défiler le rendu de la page à 2× (assets/figma/page-x2.png)."""
URL = ('https://www.figma.com/proto/xSiBjZ3JN99ihmTEbOb0z4/resto?node-id=6-174&t=Yed49kabdS1fRalB-0'
       '&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&hide-ui=1')
DUREE = 11.6
APPAREILS = {'ordinateur': dict(viewport={'width': 1920, 'height': 1080}, device_scale_factor=2)}
PRECHAUFFE = (300, 33, 30)          # le prototype charge en ~10 s de temps virtuel, pendant que le réseau travaille
WEBGL_TOUJOURS = True               # le moteur de Figma garde son état d'une image à l'autre : il dessine à chaque pas
POINT = lambda k: (1769, 411 + 91 * k)  # les six points du carrousel (centres, px CSS)

# la partition (secondes)
P = dict(curseur=4.20, plats=[4.80, 6.00, 7.20, 8.40, 9.60], cache=11.10)


def ETAPES(app):
    e = [('pose', P['curseur'] - .01, (1990, 1160)), ('montre', P['curseur']),
         ('va', P['curseur'], POINT(1), P['plats'][0] - P['curseur'] - .05)]
    for k, t in enumerate(P['plats'], start=1):
        if k > 1: e.append(('va', t - .3, POINT(k), .26))
        e.append(('clic', t, POINT(k)))
    # après le dernier plat, le pointeur glisse vers le bas de l'écran : la page va défiler
    e += [('va', P['plats'][-1] + .55, (980, 760), .55), ('cache', P['cache'])]
    return e
