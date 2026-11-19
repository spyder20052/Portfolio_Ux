/* Compteur de visites du portfolio : une visite = une ouverture du site par session de navigateur.
   Rien de personnel n'est stocké : ni IP, ni cookie, ni agent utilisateur complet.
   Base : Redis Upstash « curious-stats », partagée avec le site Curious. ; toutes les clés du portfolio
   commencent par « portfolio: ». Clés par jour UTC :
     portfolio:visits:AAAA-MM-JJ   compteur de visites
     portfolio:uniq:AAAA-MM-JJ     HyperLogLog des identifiants de visiteurs
     portfolio:dev:AAAA-MM-JJ      hash appareil -> visites
     portfolio:src:AAAA-MM-JJ      hash provenance -> visites
     portfolio:page:AAAA-MM-JJ     hash page d'arrivée -> visites
     portfolio:days                ensemble des jours ayant au moins une visite
     portfolio:first_visit         date-heure de la toute première visite
   Lecture uniquement en local : npm run stats. */
import { Redis } from '@upstash/redis';

const P = 'portfolio:';
const OWN_HOSTS = [/(^|\.)spynelkouton\.me$/, /^portfolio-ux[a-z0-9-]*\.vercel\.app$/, /^portfolio-[a-z0-9]+-spynels-projects\.vercel\.app$/];
const redis = Redis.fromEnv();
const clean = (value, pattern, fallback, max) => {
  const v = String(value || '').toLowerCase().slice(0, max);
  return pattern.test(v) ? v : fallback;
};

export async function POST(request) {
  let body = {};
  try { body = JSON.parse(await request.text()); } catch { /* corps vide ou illisible : valeurs par défaut */ }

  const visitor = clean(body.v, /^[a-z0-9]{10,24}$/, 'anonyme', 24);
  const device = body.d === 'm' ? 'mobile' : body.d === 't' ? 'tablette' : 'ordinateur';
  const page = clean(String(body.p || '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/', /^\/[a-z0-9/_-]{0,60}$/, 'autre', 61) || '/';
  let source = 'direct';
  try {
    if (body.r) {
      const host = new URL(body.r).hostname.replace(/^www\./, '');
      if (host && !OWN_HOSTS.some((re) => re.test(host))) source = clean(host.replace(/[^a-z0-9.-]/g, ''), /^[a-z0-9.-]{3,60}$/, 'direct', 60);
    }
  } catch { /* adresse invalide : visite directe */ }

  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  try {
    await redis.pipeline()
      .incr(`${P}visits:${day}`)
      .pfadd(`${P}uniq:${day}`, visitor)
      .hincrby(`${P}dev:${day}`, device, 1)
      .hincrby(`${P}src:${day}`, source, 1)
      .hincrby(`${P}page:${day}`, page === '' ? '/' : page, 1)
      .sadd(`${P}days`, day)
      .setnx(`${P}first_visit`, now.toISOString())
      .exec();
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Enregistrement de la visite impossible', error);
    return new Response(null, { status: 500 });
  }
}
