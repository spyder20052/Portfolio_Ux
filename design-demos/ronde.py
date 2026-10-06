"""Genere le bloc 04 — la ronde — dans index.html, apres les fiches.

Huit competences, dures et humaines, dans l'ordre de la phrase « Seul ou
en equipe, du brief a la mise en ligne. » Chacune est prouvee par un
fait du CV (la preuve, dans la pastille) et portee par une vraie piece
du ruban (son image, sa couleur) ; la piece mene a sa fiche.

    python3 design-demos/ronde.py
"""
import re, pathlib
from PIL import Image

RACINE = pathlib.Path('/Users/kspynel/TEK3/Project/Portfolio')
P = '/assets/projects/'
# (competence, preuve, carte du ruban 1-18, image, alt)
PIECES = [
    ('Direction technique', 'CTO et lead developer de Vintage, à Cotonou, depuis octobre 2025', 9, 'visual-1/gallery-01-small.webp', 'La boutique Vintage, l’accueil'),
    ('Autonomie', 'Un stage de design à distance chez MindTech, de septembre à décembre 2025 ; Curious., seul, du post au site', 4, 'curious/cover-small.webp', 'Le site de Curious.'),
    ('En équipe', 'Vice-président de l’association TEKBOT ; assistant du Hub d’innovation d’Epitech : ateliers, hackathons, campagnes du BDE', 2, 'visual-3/gallery-01-small.webp', 'L’affiche Movie Night du BDE'),
    ('UI/UX', 'Figma, prototypage, motion design : Arbitra, Crispy, NextGen', 12, 'arbitra/gallery-03-small.webp', 'Le tableau de bord d’Arbitra'),
    ('Front-end', 'JavaScript natif, React, Tailwind, GSAP : Kôya, Curious., Vintage', 5, 'koya/cover-small.webp', 'Le site de Kôya'),
    ('Back-end', 'Node.js, Python, C et C++, MongoDB ; le suivi des prêts et des stocks du Hub Epitech', 9, 'visual-1/gallery-03-small.webp', 'Vintage, explorer les pépites'),
    ('Marque et contenu', 'Identités, affiches, marketing digital et création de contenu : Snaki, the ants, Vintage Social', 3, 'snaki/cover-small.webp', 'Snaki, le visuel Menthe Latté'),
    ('IA générative', 'Prompt engineering, images et vidéos générées : le shooting In Haircare', 8, 'shooting-1/hero-small.webp', 'Le shooting In Haircare'),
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

def typo(s):
    s = re.sub(r' ([:;!?»])', ' \\1', s)
    return s.replace('« ', '« ')

lis = []
for i, (comp, preuve, n, src, alt) in enumerate(PIECES):
    w, h = Image.open(RACINE / 'public' / 'assets' / 'projects' / src).size
    teinte = plus_coloree(cartes[n - 1][1].split(','))
    lis.append(f'''        <li class="ronde__piece" data-ronde-piece style="--ar:{w/h:.4f};--teinte:{teinte};--i:{i}">
          <a class="ronde__lien" href="#fiche-{n}" aria-label="{comp} : {noms[n-1]}, la fiche">
            <img src="{P}{src}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">
          </a>
          <p class="ronde__pastille"><b>{comp}</b></p>
          <p class="ronde__preuve">{typo(preuve)}</p>
        </li>''')

SECTION = f'''
    <!-- ══ 04 — La ronde ═════════════════════════════════════════════
         Ce qu'il sait faire : une phrase au centre, et le travail qui
         circule autour — huit competences, dures et humaines, chacune
         prouvee par un fait du CV et portee par une vraie piece du
         ruban. Le script fait tourner la ronde au defilement : la piece
         qui passe devant grossit et sa pastille s'ouvre sur sa preuve.
         Un clic ouvre la fiche de la piece. Sans script : la phrase,
         puis les huit pieces a plat, preuves comprises. ═══════════ -->
    <section class="ronde" id="competences" aria-labelledby="ronde-nom" data-ronde>
      <div class="ronde__vue" data-ronde-vue>
        <p class="ronde__sur">Compétences</p>
        <h2 class="ronde__nom" id="ronde-nom">Seul ou en équipe, du brief à la mise en&nbsp;ligne.</h2>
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
