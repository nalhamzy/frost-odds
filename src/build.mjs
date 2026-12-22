// Builds the static site into dist/. No network, no dependencies.
//   node src/build.mjs
//   OUT=some/dir node src/build.mjs    # another output folder
// It refuses to finish (exit 1) if a page breaks a rule: title over 60 or description over 155
// characters, duplicate titles, not exactly one h1, undefined/NaN on a page, another company's
// brand or a "best" ranking on a page, an internal link that goes nowhere, or inline CSS over 15 KB.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKED, INDEXNOW_KEY, SITE, SPRING_YEAR } from './config.mjs';
import { CSS } from './layout.mjs';
import { loadData } from './data.mjs';
import { guidePage, guideProblems, guidesHub, loadGuides } from './guides.mjs';
import { lastFrostPage, mapSvg } from './last-frost.mjs';
import { tomatoPages } from './tomatoes.mjs';
import * as P from './pages.mjs';
import * as F from './shared/frost.js';
import { letterOf } from './shared/places.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Trademarks and claims we must not show: "almanac" covers the big frost-date sites; no brand names
// (product links are generic searches) and no "best X" rankings. test/build.test.mjs also checks
// that no city page shows a USDA zone value, which we do not reproduce.
const BANNED = /almanac|gardyn|burpee|best (indoor|seed|frost)|\bthe #1\b|top-rated/i;

export async function build({ out = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const problems = [];
  const d = loadData();
  const today = new Date().toISOString().slice(0, 10);
  const all = await loadGuides();
  for (const g of all) for (const e of guideProblems(g)) problems.push(`guide ${g.file}: ${e}`);
  const guides = all.filter((g) => g.published <= today && !guideProblems(g).length);

  const titles = new Map([['/when-to-plant-tomatoes/', ['When to plant tomatoes', `${SPRING_YEAR} dates by ZIP code and state`]], ['/last-frost-date/', [`Last frost date ${SPRING_YEAR}`, 'US map, every state, and a city or ZIP search']], ['/', ['ZIP lookup', 'Frost dates for any ZIP code']], ['/frost-dates/', ['Frost dates by state', 'Every city with its own page']], ['/how-we-get-the-dates/', ['How we get the dates', 'NOAA 1991–2020 normals, station matching']]]);
  for (const g of guides) titles.set(`/guides/${g.slug}/`, [g.h1, g.card || '']);
  const titleOf = (href) => { const t = titles.get(href); if (!t) problems.push(`related link ${href} has no page`); return t || [href, '']; };

  const map = mapSvg(d);
  const pages = [
    P.homePage(d, guides), lastFrostPage(d, map), ...tomatoPages(d), P.statesHub(d.states),
    ...d.states.filter((s) => s.cities.length).map((s) => P.statePage(s)),
    ...d.cities.map((c) => P.cityPage(c, d)),
    guidesHub(guides), ...guides.map((g) => guidePage(g, d, titleOf)),
    P.methodPage(d), P.aboutPage(), P.privacyPage(),
  ];
  const notFound = P.notFoundPage();

  // ---- page rules
  const seen = new Map(), paths = new Set(pages.map((p) => p.path));
  if (paths.size !== pages.length) problems.push('two pages share a path');
  for (const pg of [...pages, notFound]) {
    if (pg.title.length > 60) problems.push(`${pg.path}: title ${pg.title.length} chars: ${pg.title}`);
    if (pg.description.length > 155) problems.push(`${pg.path}: description ${pg.description.length} chars`);
    if (pg.description.length < 70) problems.push(`${pg.path}: description only ${pg.description.length} chars`);
    if (seen.has(pg.title)) problems.push(`${pg.path}: same title as ${seen.get(pg.title)}`);
    seen.set(pg.title, pg.path);
    const text = pg.html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity|\bnull\b/.test(text)) problems.push(`${pg.path}: undefined/NaN/null on the page`);
    if ((pg.html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${pg.path}: needs exactly one h1`);
    const brand = BANNED.exec(text.replace(/href="[^"]*"/g, ''));
    if (brand) problems.push(`${pg.path}: banned text "${brand[0]}"`);
    for (const m of pg.html.matchAll(/href="(\/[^"#]*)(#[^"]*)?"/g)) {
      const href = m[1];
      if (href.startsWith('/assets/') || href === '/manifest.webmanifest') continue;
      if (!paths.has(href)) problems.push(`${pg.path}: link to ${href} goes nowhere`);
    }
  }
  const cssBytes = Buffer.byteLength(CSS);
  if (cssBytes > 15000) problems.push(`inline CSS is ${cssBytes} bytes`);

  if (problems.length) {
    console.error('BUILD REFUSED:\n- ' + problems.slice(0, 50).join('\n- ') + (problems.length > 50 ? `\n- ...and ${problems.length - 50} more` : ''));
    if (!quiet) process.exitCode = 1;
    return { ok: false, problems, pages, d };
  }

  // ---- write
  fs.rmSync(out, { recursive: true, force: true });
  const write = (rel, body) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
  for (const pg of [...pages, notFound]) write(pg.path === '/404.html' ? '404.html' : path.join(pg.path, 'index.html'), pg.html);
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) write(path.join('assets', f), fs.readFileSync(path.join(ROOT, 'assets', f)));
  write('favicon.ico', fs.readFileSync(path.join(ROOT, 'assets/favicon.ico'))); // Googlebot asks for this path whatever the page says
  for (const f of fs.readdirSync(path.join(ROOT, 'src/shared'))) write(path.join('assets/shared', f), fs.readFileSync(path.join(ROOT, 'src/shared', f)));

  write('assets/last-frost-map.svg', map.svg);

  // ZIP lookup data: one small file per 3-digit ZIP prefix, carrying its stations.
  const shards = new Map();
  const stationFor = (id) => {
    const st = d.byId.get(id);
    if (!st || F.kind(st) === 'none') throw new Error(`station ${id} unusable`);
    const c = d.pageOf.get(st.id);
    return c ? { ...st, page: c.path, pageName: `${c.name}, ${c.st}` } : st;
  };
  for (const [zip, rec] of Object.entries(d.zips)) {
    const k = zip.slice(0, 3);
    if (!shards.has(k)) shards.set(k, { stations: {}, zips: {} });
    const sh = shards.get(k);
    const add = (id) => { if (id && !sh.stations[id]) sh.stations[id] = stationFor(id); };
    if (Array.isArray(rec)) { sh.zips[zip] = rec; add(rec[0]); continue; }
    // Big or far ZIP: a choice of places. City slugs become page paths.
    const cities = rec.cities.map(([slug, km]) => d.cityBySlug.get(slug)).map((c, i) => (c ? [c.path, `${c.name}, ${c.st}`, rec.cities[i][1]] : null)).filter(Boolean);
    sh.zips[zip] = { ...rec, cities };
    add(rec.id); for (const [, id] of rec.places) add(id);
  }
  for (const [k, sh] of shards) write(`data/zip/${k}.json`, JSON.stringify(sh));

  // City search on /last-frost-date/: one file per first letter, biggest city first. Towns that share a city's
  // station carry that city's name (their own state and distance are not in our data).
  const letters = new Map();
  const place = (name, st, c, via, km) => {
    const k = letterOf(name);
    if (!letters.has(k)) letters.set(k, { stations: {}, places: [] });
    const f = letters.get(k);
    f.places.push([name, st, c.path, c.station, via, km]);
    f.stations[c.station] ||= stationFor(c.station);
  };
  const bySize = [...d.cities].sort((a, b) => b.pop - a.pop);
  for (const c of bySize) place(c.name, c.st, c, '', c.km);
  for (const c of bySize) for (const a of c.also) place(a, '', c, `${c.name}, ${c.st}`, null);
  for (const [k, f] of letters) write(`data/places/${k}.json`, JSON.stringify(f));

  write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /data/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  write('manifest.webmanifest', JSON.stringify({ name: SITE.name, short_name: SITE.name, start_url: '/', display: 'standalone', background_color: '#f5f8f7', theme_color: '#2a6b4c', icons: [{ src: '/assets/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((pg) => `  <url><loc>${SITE.url}${pg.path}</loc><lastmod>${pg.published || CHECKED}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  log(`built ${pages.length} pages (${d.cities.length} cities, ${d.states.filter((s) => s.cities.length).length} states, ${guides.length} guides); ${shards.size} ZIP files for ${Object.keys(d.zips).length} ZIPs; css ${cssBytes} B`);
  return { ok: true, problems, pages, guides, d, shards: shards.size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build({ out: process.env.OUT ? path.resolve(process.env.OUT) : undefined });
}
