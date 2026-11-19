// Version de production de l'îlot seul : npx vite build --config outils/vite.ilot.config.mjs
// puis : npx vite preview --config outils/vite.ilot.config.mjs --host 0.0.0.0 --port 5195 --strictPort
// Attention : tout public/ est copié (14 Mo de modèles, originaux compris) ; seuls les *-web.glb, lettres.glb,
// polices/lack.woff2 et son/ sont chargés par la page. Trier public/ avant toute mise en ligne.
import { fileURLToPath } from 'node:url'
const ici = (p) => fileURLToPath(new URL(p, import.meta.url))
export default {
  root: ici('..'),
  build: { target: 'esnext', outDir: ici('../dist/ilot'), emptyOutDir: true, rollupOptions: { input: ici('../ilot.html') } },
  preview: { port: 5195 },
}
