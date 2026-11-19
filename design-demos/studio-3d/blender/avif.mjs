// node avif.mjs entree sortie qualite
import { createRequire } from 'node:module'
const sharp = createRequire(new URL('../package.json', import.meta.url))('sharp')
const [e, s, q] = process.argv.slice(2)
await sharp(e).avif({ quality: Number(q), effort: 9 }).toFile(s)
