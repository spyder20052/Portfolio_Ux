# Statistiques de visite du portfolio

Le site en ligne (spynelkouton.me) compte une visite par ouverture du site et par session de navigateur. Il ne pose pas de cookie et ne stocke ni IP ni donnée personnelle, seulement un identifiant aléatoire, le type d'appareil, le site de provenance et la page d'arrivée.

```bash
npm run stats                              # tableau de bord sur http://127.0.0.1:4191
npm run stats -- --texte                   # résumé des 30 derniers jours dans le terminal
npm run stats -- --texte --jours 7
npm run stats -- --texte --du 2026-10-01 --au 2026-10-31
```

## Comment ça marche

- `tools/visit-snippet.html` est collé juste avant `</body>` de chaque page publiée. Il envoie une seule requête par session à `/api/visit`, et rien en local (localhost, 127.0.0.1).
- `api/visit.mjs` est une fonction Vercel. Elle incrémente des compteurs par jour dans la base Redis Upstash `curious-stats`, partagée avec le site Curious. Toutes les clés du portfolio commencent par `portfolio:`.
- `tools/stats.mjs` et `tools/stats.html` lisent ces compteurs, uniquement en local.

## Accès

Les accès à la base sont dans `.env.stats`, créé par `npx vercel env pull .env.stats`. Ce fichier est ignoré par git via `.git/info/exclude`.

Ne jamais mettre ces accès dans `.env.local` : ce fichier est suivi par git, et le dépôt GitHub est public.

## Pour effacer des données de test

Supprimer uniquement les clés `portfolio:*`. La même base contient les visites de Curious, sans préfixe.
