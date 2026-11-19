#!/usr/bin/env node
/* Statistiques de visite du portfolio (spynelkouton.me), consultables uniquement en local.
 *
 *   npm run stats                         ouvre le tableau de bord sur http://127.0.0.1:4191
 *   npm run stats -- --texte              résumé dans le terminal (30 derniers jours)
 *   npm run stats -- --texte --jours 7    résumé sur 7 jours
 *   npm run stats -- --texte --du 2026-09-01 --au 2026-09-30
 *
 * Les visites sont lues dans la base Redis Upstash « curious-stats » (partagée avec Curious., clés préfixées « portfolio: »)
 * avec le jeton de .env.stats (KV_REST_API_TOKEN, sans expiration ; l'outil n'écrit jamais).
 * .env.stats n'est PAS .env.local : .env.local est suivi par git dans ce dépôt public, les accès n'y vont jamais.
 * .env.stats est ignoré localement (.git/info/exclude). S'il manque, l'outil lance « vercel env pull .env.stats ».
 * Ce fichier n'est jamais publié (dossier tools/ exclu par .vercelignore). */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execSync, exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Redis } from '@upstash/redis';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = path.join(ROOT, '.env.stats');
const P = 'portfolio:';
const PORT = 4191;
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

function loadEnv() {
  if (!fs.existsSync(ENV_FILE)) {
    console.log('Récupération des accès avec « vercel env pull .env.stats »…');
    execSync('npx --yes vercel@latest env pull .env.stats --yes', { cwd: ROOT, stdio: 'ignore' });
  }
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  }
}
loadEnv();
/* jeton complet : le jeton en lecture seule d'Upstash refuse PFCOUNT (visiteurs uniques). L'outil ne fait que lire. */
const redis = new Redis({ url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN });

/* Toutes les journées enregistrées, agrégées : { day, n, u, dev, src, page } (jours UTC) */
async function fetchDays() {
  const days = ((await redis.smembers(`${P}days`)) || []).sort();
  if (!days.length) return { days: [], firstVisit: null };
  const p = redis.pipeline();
  for (const d of days) { p.get(`${P}visits:${d}`); p.pfcount(`${P}uniq:${d}`); p.hgetall(`${P}dev:${d}`); p.hgetall(`${P}src:${d}`); p.hgetall(`${P}page:${d}`); }
  p.get(`${P}first_visit`);
  const r = await p.exec();
  const out = days.map((day, i) => ({ day, n: Number(r[i * 5] || 0), u: Number(r[i * 5 + 1] || 0), dev: r[i * 5 + 2] || {}, src: r[i * 5 + 3] || {}, page: r[i * 5 + 4] || {} }));
  return { days: out, firstVisit: r[days.length * 5] || null };
}
/* Visiteurs uniques sur une plage de jours : union des HyperLogLog */
async function uniqueBetween(from, to) {
  const days = ((await redis.smembers(`${P}days`)) || []).filter((d) => d >= from && d <= to);
  if (!days.length) return 0;
  return Number(await redis.pfcount(...days.map((d) => `${P}uniq:${d}`)));
}

/* ---------- Résumé texte ---------- */
function isoDaysAgo(n) { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }
const fmt = (k) => new Date(k + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const merge = (list, key) => Object.entries(list.reduce((m, d) => { for (const [k, v] of Object.entries(d[key])) m[k] = (m[k] || 0) + Number(v); return m; }, {})).sort((a, b) => b[1] - a[1]);

async function textMode() {
  const to = value('--au') || isoDaysAgo(0);
  const from = value('--du') || isoDaysAgo(Number(value('--jours') || 30) - 1);
  const { days, firstVisit } = await fetchDays();
  const sel = days.filter((d) => d.day >= from && d.day <= to);
  const total = sel.reduce((s, d) => s + d.n, 0);
  const unique = await uniqueBetween(from, to);
  console.log(`\nPortfolio : visites du ${fmt(from)} au ${fmt(to)} (jours en temps universel)\n`);
  console.log(`  Visites              ${total}`);
  console.log(`  Visiteurs uniques    ${unique}`);
  if (firstVisit) console.log(`  Première visite      ${new Date(firstVisit).toLocaleString('fr-FR')}`);
  if (total) {
    const max = Math.max(...sel.map((d) => d.n));
    console.log('\n  Par jour             visites  uniques');
    for (const d of sel) console.log(`    ${fmt(d.day).padEnd(16)} ${String(d.n).padStart(4)}    ${String(d.u).padStart(4)}  ${'█'.repeat(Math.max(1, Math.round((d.n / max) * 26)))}`);
    console.log('\n  Appareils');
    for (const [k, n] of merge(sel, 'dev')) console.log(`    ${k.padEnd(16)} ${String(n).padStart(4)}`);
    console.log('\n  Provenance');
    for (const [k, n] of merge(sel, 'src').slice(0, 8)) console.log(`    ${k.padEnd(28)} ${String(n).padStart(4)}`);
    console.log('\n  Pages d’arrivée');
    for (const [k, n] of merge(sel, 'page').slice(0, 8)) console.log(`    ${k.padEnd(28)} ${String(n).padStart(4)}`);
  } else {
    console.log('\n  Aucune visite sur cette période.');
  }
  console.log('');
}

/* ---------- Tableau de bord local ---------- */
function serve() {
  const PAGE = fs.readFileSync(path.join(ROOT, 'tools', 'stats.html'), 'utf8');
  const json = (res, status, data) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      if (url.pathname === '/data') return json(res, 200, { ...(await fetchDays()), readAt: new Date().toISOString() });
      if (url.pathname === '/unique') return json(res, 200, { unique: await uniqueBetween(url.searchParams.get('from'), url.searchParams.get('to')) });
    } catch (e) { return json(res, 502, { error: String(e.message || e) }); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(PAGE);
  });
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') { console.log(`Le tableau de bord tourne déjà : http://127.0.0.1:${PORT}/`); if (!flag('--sans-ouvrir')) exec(`open http://127.0.0.1:${PORT}/`); process.exit(0); }
    throw e;
  });
  server.listen(PORT, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${PORT}/`;
    console.log(`Tableau de bord : ${url}  (Ctrl+C pour arrêter)`);
    if (!flag('--sans-ouvrir')) exec(`open ${url}`);
  });
}

if (flag('--texte')) textMode().catch((e) => { console.error('Lecture impossible :', e.message || e); process.exit(1); });
else serve();
