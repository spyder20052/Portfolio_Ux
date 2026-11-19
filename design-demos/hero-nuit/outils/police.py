"""« Nuit » : la police pixel dessinée pour le portfolio de Spynel.
Capitales sur une grille de 5 × 7, accents au-dessus (2 rangs), jambages en dessous (2 rangs).
Les minuscules renvoient aux capitales : tout s'écrit en capitales, comme l'affichage d'une cassette.
Sortie : demo/polices/nuit.woff2 (+ nuit.json : les dessins, pour les tracer en blocs dans une toile)."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import os, json

ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(os.path.dirname(ICI), 'demo', 'polices')
os.makedirs(OUT, exist_ok=True)
PX, UPM = 100, 1000

# chaque dessin : rangs de haut en bas ; '#' plein ; rang 0 = haut des capitales
G = {
 'A': ".###. #...# #...# ##### #...# #...# #...#",
 'B': "####. #...# ####. #...# #...# #...# ####.",
 'C': ".#### #.... #.... #.... #.... #.... .####",
 'D': "####. #...# #...# #...# #...# #...# ####.",
 'E': "##### #.... ####. #.... #.... #.... #####",
 'F': "##### #.... ####. #.... #.... #.... #....",
 'G': ".#### #.... #.... #.### #...# #...# .####",
 'H': "#...# #...# ##### #...# #...# #...# #...#",
 'I': "### .#. .#. .#. .#. .#. ###",
 'J': "....# ....# ....# ....# ....# #...# .###.",
 'K': "#...# #..#. ###.. #..#. #...# #...# #...#",
 'L': "#.... #.... #.... #.... #.... #.... #####",
 'M': "#...# ##.## #.#.# #...# #...# #...# #...#",
 'N': "#...# ##..# #.#.# #..## #...# #...# #...#",
 'O': ".###. #...# #...# #...# #...# #...# .###.",
 'P': "####. #...# #...# ####. #.... #.... #....",
 'Q': ".###. #...# #...# #...# #.#.# #..#. .##.#",
 'R': "####. #...# #...# ####. #..#. #...# #...#",
 'S': ".#### #.... #.... .###. ....# ....# ####.",
 'T': "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
 'U': "#...# #...# #...# #...# #...# #...# .###.",
 'V': "#...# #...# #...# #...# .#.#. .#.#. ..#..",
 'W': "#...# #...# #...# #...# #.#.# ##.## #...#",
 'X': "#...# .#.#. ..#.. ..#.. .#.#. #...# #...#",
 'Y': "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
 'Z': "##### ....# ...#. ..#.. .#... #.... #####",
 '0': ".###. #..## #.#.# #.#.# ##..# #...# .###.",
 '1': "..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.",
 '2': ".###. #...# ....# ...#. ..#.. .#... #####",
 '3': "####. ....# ....# .###. ....# ....# ####.",
 '4': "...#. ..##. .#.#. #..#. ##### ...#. ...#.",
 '5': "##### #.... ####. ....# ....# #...# .###.",
 '6': ".###. #.... #.... ####. #...# #...# .###.",
 '7': "##### ....# ...#. ..#.. ..#.. ..#.. ..#..",
 '8': ".###. #...# #...# .###. #...# #...# .###.",
 '9': ".###. #...# #...# .#### ....# ....# .###.",
 '.': ". . . . . . #",
 ',': ". . . . . . # #",
 ':': ". . # . . # .",
 ';': ". . # . . # # #",
 "'": "# # . . . . .",
 '"': "#.# #.# ... ... ... ... ...",
 '-': "... ... ... ### ... ... ...",
 '_': "..... ..... ..... ..... ..... ..... #####",
 '·': ". . . # . . .",
 '/': "...# ...# ..#. ..#. .#.. .#.. #...",
 '&': ".##.. #..#. .##.. .#... #.#.# #..#. .##.#",
 '!': "# # # # # . #",
 '?': ".###. #...# ....# ...#. ..#.. ..... ..#..",
 '(': ".# #. #. #. #. #. .#",
 ')': "#. .# .# .# .# .# #.",
 '°': "### #.# ### ... ... ... ...",
 '+': "..... ..#.. ..#.. ##### ..#.. ..#.. .....",
 '@': ".###. #...# #.### #.#.# #.### #.... .####",
 '«': "..... ..... .#.#. #.#.. .#.#. ..... .....",
 '»': "..... ..... #.#.. .#.#. #.#.. ..... .....",
 '↓': "..#.. ..#.. ..#.. ..#.. #.#.# .###. ..#..",
 '→': "..... ...#. ....# ##### ....# ...#. .....",
 '↗': "..### ...## ..#.# .#... #.... ..... .....",
 '▸': "#... ##.. ###. #### ###. ##.. #...",
 '▮': "### ### ### ### ### ### ###",
 '′': "# # . . . . .",
}
# accents : rangs au-dessus (-2, -1) et cédille (7, 8)
ACC = {'aigu': ["...#.", "..#.."], 'grave': [".#...", "..#.."], 'circ': ["..#..", ".#.#."], 'trema': [".....", ".#.#."]}
COMPOSES = {'É': ('E', 'aigu'), 'È': ('E', 'grave'), 'Ê': ('E', 'circ'), 'Ë': ('E', 'trema'), 'À': ('A', 'grave'),
            'Â': ('A', 'circ'), 'Î': ('I', 'circ'), 'Ï': ('I', 'trema'), 'Ô': ('O', 'circ'), 'Ù': ('U', 'grave'),
            'Û': ('U', 'circ'), 'Ü': ('U', 'trema'), 'Ç': ('C', 'cedille')}

def rangs(dessin):
    r = dessin.split(' ')
    return r

def pixels(car):
    """liste des pixels (x, rang) d'un caractère, et sa largeur"""
    if car in COMPOSES:
        base, acc = COMPOSES[car]
        pts, w = pixels(base)
        if acc == 'cedille':
            m = w // 2
            pts += [(m, 7), (m - 1, 8), (m, 8)]
        else:
            a = ACC[acc]; dx = (w - 5) // 2
            for j, row in enumerate(a):
                for i, c in enumerate(row):
                    if c == '#' and 0 <= i + dx < w: pts.append((i + dx, j - 2))
        return pts, w
    r = rangs(G[car]); w = max(len(x) for x in r)
    return [(i, j) for j, row in enumerate(r) for i, c in enumerate(row) if c == '#'], w

def glyphe(pts):
    pen = TTGlyphPen(None)
    # une bande par suite horizontale de pixels ; léger recouvrement vertical pour éviter les jointures visibles
    par_rang = {}
    for x, r in pts: par_rang.setdefault(r, []).append(x)
    for r, xs in par_rang.items():
        xs.sort(); debut = prec = xs[0]
        suites = []
        for x in xs[1:]:
            if x == prec + 1: prec = x
            else: suites.append((debut, prec)); debut = prec = x
        suites.append((debut, prec))
        haut = 700 - r * PX; bas = haut - PX
        for a, b in suites:
            x0, x1 = a * PX, (b + 1) * PX
            pen.moveTo((x0, bas - 2)); pen.lineTo((x0, haut + 2)); pen.lineTo((x1, haut + 2)); pen.lineTo((x1, bas - 2)); pen.closePath()
    return pen.glyph()

chars = list(G) + list(COMPOSES)
noms = {c: f'uni{ord(c):04X}' for c in chars}
fb = FontBuilder(UPM, isTTF=True)
ordre = ['.notdef', 'space'] + [noms[c] for c in chars]
fb.setupGlyphOrder(ordre)
cmap = {32: 'space', 160: 'space', 0x202F: 'space'}
for c in chars:
    cmap[ord(c)] = noms[c]
    if c.lower() != c and len(c.lower()) == 1: cmap[ord(c.lower())] = noms[c]
cmap[ord('’')] = noms["'"]; cmap[ord('–')] = noms['-']; cmap[ord('—')] = noms['-']
fb.setupCharacterMap(cmap)
glyphes = {'.notdef': glyphe([(0, r) for r in range(7)] + [(3, r) for r in range(7)]), 'space': TTGlyphPen(None).glyph()}
metr = {'.notdef': (500, 0), 'space': (400, 0)}
dessins = {}
for c in chars:
    pts, w = pixels(c)
    glyphes[noms[c]] = glyphe(pts)
    metr[noms[c]] = ((w + 1) * PX, 0)
    dessins[c] = {'w': w, 'p': pts}
fb.setupGlyf(glyphes)
fb.setupHorizontalMetrics(metr)
fb.setupHorizontalHeader(ascent=900, descent=-200)
fb.setupNameTable({'familyName': 'Nuit', 'styleName': 'Regular', 'uniqueFontIdentifier': 'Nuit-Regular-1.0',
                   'fullName': 'Nuit', 'psName': 'Nuit-Regular', 'version': 'Version 1.000'})
fb.setupOS2(sTypoAscender=900, sTypoDescender=-200, sTypoLineGap=100, usWinAscent=950, usWinDescent=250,
            sxHeight=700, sCapHeight=700, achVendID='SPYN')
fb.setupPost(); fb.setupDummyDSIG() if hasattr(fb, 'setupDummyDSIG') else None
fb.font.flavor = 'woff2'
fb.save(os.path.join(OUT, 'nuit.woff2'))
json.dump(dessins, open(os.path.join(OUT, 'nuit.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# la même chose en script classique : la démo s'ouvre aussi d'un double-clic, sans serveur
open(os.path.join(OUT, 'nuit.js'), 'w').write('window.NUIT_POLICE=' + json.dumps(dessins, ensure_ascii=False, separators=(',', ':')) + ';\n')
# la police (1,7 Ko) est inscrite dans la feuille de style : aucune requête, et rien ne bloque en local
import base64, re
css = os.path.join(os.path.dirname(OUT), 'hero.css')
b64 = base64.b64encode(open(os.path.join(OUT, 'nuit.woff2'), 'rb').read()).decode()
t = open(css).read()
t = re.sub(r"src: url\([^)]*\) format\('woff2'\);", lambda m: f"src: url(data:font/woff2;base64,{b64}) format('woff2');", t, count=1)
open(css, 'w').write(t)
print(len(chars), 'caractères ;', os.path.getsize(os.path.join(OUT, 'nuit.woff2')), 'octets')
