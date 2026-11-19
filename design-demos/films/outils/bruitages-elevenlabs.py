#!/usr/bin/env python3
"""bruitages-elevenlabs.py — génère d'un coup tous les bruitages d'un film avec l'API ElevenLabs (Sound Effects).

  export ELEVENLABS_API_KEY=…        ta clé, saisie par toi dans le terminal (jamais dans un fichier du dépôt)
  python3 design-demos/films/outils/bruitages-elevenlabs.py
        [--liste design-demos/films/vintage/bruitages.json]   la liste des sons : nom, durée (s), prompt
        [--dossier design-demos/films/vintage/audio/bruitages] où écrire les fichiers
        [--variantes 3]                                        combien de versions de chaque son
        [--influence 0.5]                                      0 = libre, 1 = colle au texte

Chaque son sort en plusieurs variantes (<nom>-1.mp3, <nom>-2.mp3…) : écoute-les, garde ta préférée.
Les fichiers déjà présents ne sont pas régénérés : relancer la commande ne coûte rien de plus.
API : POST https://api.elevenlabs.io/v1/sound-generation (modèle eleven_text_to_sound_v2).
"""
import argparse, json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser()
a.add_argument('--liste', default=str(RACINE / 'vintage' / 'bruitages.json'))
a.add_argument('--dossier', default=str(RACINE / 'vintage' / 'audio' / 'bruitages'))
a.add_argument('--variantes', type=int, default=3)
a.add_argument('--influence', type=float, default=0.5)
A = a.parse_args()

cle = os.environ.get('ELEVENLABS_API_KEY', '').strip()
if not cle:
    sys.exit("Il manque la clé : dans ElevenLabs, ouvre ton profil → API Keys, crée une clé (droit « Sound Effects »),\n"
             "puis dans ce terminal :  export ELEVENLABS_API_KEY=ta_clé   et relance la commande.")

sons = json.load(open(A.liste))
dossier = Path(A.dossier); dossier.mkdir(parents=True, exist_ok=True)
url = 'https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128'


def generer(texte, duree):
    corps = json.dumps({'text': texte, 'duration_seconds': duree, 'prompt_influence': A.influence,
                        'model_id': 'eleven_text_to_sound_v2'}).encode()
    for essai in range(5):
        req = urllib.request.Request(url, data=corps, method='POST',
                                     headers={'xi-api-key': cle, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code == 429 and essai < 4:            # trop de requêtes à la fois : on patiente puis on réessaie
                time.sleep(4 * (essai + 1)); continue
            if e.code == 401: sys.exit('Clé refusée (401) : vérifie la clé et son droit « Sound Effects ».')
            raise SystemExit(f'Erreur {e.code} : {msg}')
        except urllib.error.URLError as e:
            if essai < 4: time.sleep(3); continue
            raise SystemExit(f'Réseau indisponible : {e.reason}')


total = len(sons) * A.variantes; fait = 0
for s in sons:
    for k in range(1, A.variantes + 1):
        f = dossier / f"{s['nom']}-{k}.mp3"; fait += 1
        if f.exists() and f.stat().st_size > 0:
            print(f'[{fait}/{total}] {f.name} déjà là'); continue
        f.write_bytes(generer(s['prompt'], s['duree']))
        print(f'[{fait}/{total}] {f.name} ({f.stat().st_size // 1024} Ko)')
print(f'\nTerminé : {dossier}\nÉcoute chaque son, garde ta variante préférée (ou dis-moi lesquelles : « clic 2, tap 1… »).')
