"""Genere le bloc 04 — la ronde — dans index.html, apres les fiches.

Huit competences, chacune portee par une vraie piece du ruban (sa carte,
sa couleur) et par les outils que le CV donne a ce domaine. Dans l'ordre
de la phrase : de la marque au code.
"""
import re, pathlib
from PIL import Image

RACINE = pathlib.Path('/Users/kspynel/TEK3/Project/Portfolio')
P = '/assets/projects/'
# (competence, carte du ruban 1-18, image, outils, alt)
PIECES = [
    ('Identité', 3, 'snaki/cover-small.webp', 'Illustrator, Photoshop', 'Snaki, le visuel Menthe Latté'),
    ('Affiche', 2, 'visual-3/gallery-01-small.webp', 'Photoshop, Canva Pro', 'L’affiche Movie Night du BDE'),
    ('Interface', 12, 'arbitra/gallery-03-small.webp', 'Figma, prototypage', 'Le tableau de bord d’Arbitra'),
    ('Site', 5, 'koya/cover-small.webp', 'HTML, CSS, JavaScript', 'Le site de Kôya'),
    ('Application', 9, 'visual-1/gallery-01-small.webp', 'React, Tailwind, Node.js', 'La boutique Vintage'),
    ('Film', 13, 'visual-2/film-small.webp', 'Motion design', 'Le film Vintage au format 4:5'),
    ('Images générées', 8, 'shooting-1/hero-small.webp', 'Prompt engineering', 'Le shooting In Haircare'),
    ('WebGL', 4, 'curious/tourbillon-coulis.webp', 'JavaScript natif', 'Le yaourt de Curious., le coulis qui s’enroule'),
]

html = (RACINE / 'index.html').read_text(encoding='utf-8')
cartes = re.findall(r'<li class="carte" data-mur="([^"]+)" data-teintes="([^"]+)"', html)
noms = re.findall(r'<figcaption><b>([^<]+)</b>', html)[:18]
assert len(cartes) == 18 and len(noms) == 18

def plus_coloree(cols):
    best, score = cols[0], -1
    for c in cols:
        r, g, b = (int(c[i:i+2], 16) / 255 for i in (1, 3, 5))
        mx, mn = max(r, g, b), min(r, g, b); l = (mx + mn) / 2
        sat = 0 if mx == mn else (mx - mn) / (1 - abs(2 * l - 1))
        note = sat * (1 - abs(l - 0.55) * 1.2)
        if note > score: score, best = note, c
    return best

lis = []
for i, (comp, n, src, outils, alt) in enumerate(PIECES):
    w, h = Image.open(RACINE / 'public' / 'assets' / 'projects' / src).size
    teinte = plus_coloree(cartes[n - 1][1].split(','))
    lis.append(f'''        <li class="ronde__piece" data-ronde-piece style="--ar:{w/h:.4f};--teinte:{teinte};--i:{i}">
          <a class="ronde__lien" href="#fiche-{n}" aria-label="{comp} : {noms[n-1]}, la fiche">
            <img src="{P}{src}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">
          </a>
          <p class="ronde__pastille"><b>{comp}</b><span class="ronde__outils">{outils}</span></p>
        </li>''')

SECTION = f'''
    <!-- ══ 04 — La ronde ═════════════════════════════════════════════
         Ce qu'il sait faire : une phrase au centre, et le travail qui
         circule autour — huit vraies pieces en ronde, une par competence,
         chacune avec sa pastille. Le script fait tourner la ronde au
         defilement : la piece qui passe devant grossit et sa pastille
         s'ouvre sur les outils. Un clic ouvre sa fiche. Sans script :
         la phrase, puis les huit pieces a plat, outils compris. ═══ -->
    <section class="ronde" id="competences" aria-labelledby="ronde-nom" data-ronde>
      <div class="ronde__vue" data-ronde-vue>
        <p class="ronde__sur">Compétences</p>
        <h2 class="ronde__nom" id="ronde-nom">Tout, de la marque au&nbsp;code.</h2>
        <ul class="ronde__pieces" data-ronde-pieces>
{chr(10).join(lis)}
        </ul>
      </div>
    </section>
'''

if 'id="competences"' in html:
    a = html.index('\n    <!-- ══ 04 — La ronde'); b = html.index('</section>', a) + len('</section>\n')
    html = html[:a] + html[b:]
a = html.index('</dialog>') + len('</dialog>\n')
html = html[:a] + SECTION + html[a:]
(RACINE / 'index.html').write_text(html, encoding='utf-8')
print('ok')
