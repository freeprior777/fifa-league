// Descarga todas las cartas de la web de valoraciones de EA SPORTS FC y las guarda en data/cards.json.
// Uso: node tools/update-cards.mjs   (Node 18 o superior). La GitHub Action lo ejecuta cada semana.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';

// Son los mismos datos que muestra la página de valoraciones de EA (la de la edición actual, FC 27).
const PAGE = 'https://www.ea.com/es/games/ea-sports-fc/ratings';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, json) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9' } });
      if (!r.ok) throw new Error('HTTP ' + r.status + ' en ' + url);
      return json ? await r.json() : await r.text();
    } catch (e) {
      if (i >= 5) throw e;
      await sleep(2000 * i);
    }
  }
}

// La página es una web Next.js: su "buildId" da acceso a los datos de cada página de resultados (100 cartas por página).
const html = await get(PAGE, false);
const buildId = (html.match(/"buildId":"([^"]+)"/) || [])[1];
const title = (html.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1] || '';
if (!buildId) throw new Error('No se encontró el buildId en la página de valoraciones');
const page = async n => (await get(`https://www.ea.com/_next/data/${buildId}/es/games/ea-sports-fc/ratings.json?franchiseSlug=ea-sports-fc&page=${n}`, true)).pageProps.ratingDetails;

const first = await page(1);
const total = first.totalItems;
let items = first.items;
const pages = Math.ceil(total / first.items.length);
for (let n = 2; n <= pages; n++) {
  items = items.concat((await page(n)).items || []);
  if (n % 25 === 0) console.log(`página ${n} de ${pages}`);
  await sleep(250);
}
if (items.length < total * 0.95) throw new Error(`Solo llegaron ${items.length} de ${total} cartas`);

// Tablas para no repetir textos ni direcciones de imágenes.
const ASSET = 'https://drop-assets.ea.com/images/';
const short = u => (u || '').startsWith(ASSET) ? u.slice(ASSET.length) : (u || '');
const table = () => { const list = [], idx = new Map(); return { list, get(key, row) { if (!idx.has(key)) { idx.set(key, list.length); list.push(row) } return idx.get(key) } } };
const nations = table(), leagues = table(), teams = table(), positions = table();
const pos = p => p && p.shortLabel ? positions.get(p.shortLabel, [p.shortLabel, p.label || p.shortLabel, p.positionType?.id || '']) : -1;
const IMG = id => `https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p${id}.png?padding=0.7`;
let imgPattern = 0;

const seen = new Set();
const players = [];
for (const it of items.filter(x => x && x.id && x.position).sort((a, b) => b.overallRating - a.overallRating || a.rank - b.rank)) {
  if (seen.has(it.id)) continue;
  seen.add(it.id);
  const full = `${it.firstName || ''} ${it.lastName || ''}`.trim();
  const name = it.commonName || full;
  const st = k => it.stats?.[k]?.value ?? 0;
  const lg = leagues.get(it.leagueName || '', it.leagueName || '');
  const team = it.team || { id: 0, label: 'Sin club' }, nat = it.nationality || { id: 0, label: 'Sin país' };
  const tm = teams.get(team.id, [team.id, team.label, short(team.imageUrl), lg]);
  const nt = nations.get(nat.id, [nat.id, nat.label, short(nat.imageUrl)]);
  if (it.avatarUrl === IMG(it.id)) imgPattern++;
  players.push([
    it.id, name, full === name ? '' : full, it.overallRating, pos(it.position),
    (it.alternatePositions || []).map(pos).filter(x => x >= 0).join(','), nt, tm,
    st('pac'), st('sho'), st('pas'), st('dri'), st('def'), st('phy'),
    it.skillMoves || 0, it.weakFootAbility || 0, it.preferredFoot === 1 ? 1 : 0, it.gender?.id === 1 ? 1 : 0,
    it.avatarUrl === IMG(it.id) ? '' : it.avatarUrl || ''
  ]);
}

const out = {
  v: 1,
  source: PAGE,
  edition: title.replace(/&[^;]+;/g, '').replace(/^.*?(EA SPORTS)/i, 'EA SPORTS').trim(),
  updated: new Date().toISOString().slice(0, 10),
  count: players.length,
  asset: ASSET,
  img: IMG('{id}'),
  cols: ['id', 'nombre', 'nombre completo', 'media', 'posición', 'otras posiciones', 'país', 'club', 'RIT/EST', 'TIR/PAR', 'PAS/SAQ', 'REG/REF', 'DEF/VEL', 'FIS/POS', 'filigranas', 'pierna mala', 'zurdo', 'femenino', 'foto'],
  positions: positions.list,
  nations: nations.list,
  leagues: leagues.list,
  teams: teams.list,
  players
};
const FILE = new URL('../data/cards.json', import.meta.url);
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
// Si las cartas no han cambiado, no se toca el archivo (así la copia semanal no crea cambios vacíos).
const same = (() => { try { const old = JSON.parse(readFileSync(FILE, 'utf8')); return JSON.stringify({ ...old, updated: '' }) === JSON.stringify({ ...out, updated: '' }) } catch { return false } })();
if (same) { console.log('Las cartas no han cambiado.'); process.exit(0) }
writeFileSync(FILE, JSON.stringify(out));
console.log(`Guardadas ${players.length} cartas (${imgPattern} con foto estándar), ${teams.list.length} clubes, ${leagues.list.length} ligas, ${nations.list.length} países.`);
