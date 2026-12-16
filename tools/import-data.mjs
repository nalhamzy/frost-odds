// Turns the public source files into data/stations.json, data/cities.json, data/zips.json and data/source.json.
//   node tools/import-data.mjs <NCEI folder> <Census folder>
//
// <NCEI folder>: the extracted by-station CSVs of NOAA NCEI "U.S. Climate Normals 1991-2020, annual/seasonal"
//   https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/
//   us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz (54 MB, ~15,600 CSVs)
// <Census folder>: public-domain Census files
//   2024_Gaz_zcta_national.txt and 2024_Gaz_place_national.txt (unzipped) from
//   https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/
//   sub-est2024.csv (city and town population estimates) from
//   https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv
//   tab20_zcta520_place20_natl.txt (2020 ZCTA-to-place relationship: which places touch each ZIP) from
//   https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_place20_natl.txt
//
// Rules (see /how-we-get-the-dates/ on the site, keep the two in step):
// - Only stations in the 50 states and DC.
// - Completeness flag S (standard, 24+ years) or R (representative, 10+ years) only. E (estimated) and
//   P (provisional) are left out: we would rather skip a station than show shaky numbers.
// - status "normal": 32F last-freeze and first-freeze dates at 10, 50 and 90% all present and in order.
// - status "rare": NCEI could not compute dates because 32F happens in under 10% of years (flag Y),
//   and the yearly chance of 32F is present.
// - status "yearround": flag V, "year-round risk of frost-freeze; too cold to compute".
// - Anything else (missing, flagged Z, out of order) is dropped.
import fs from 'node:fs';
import path from 'node:path';
import { CITY_MAX_KM, STATES, ZIP_MAX_KM, makeIndex, pickStation, slugify } from '../src/geo.mjs';

const [ncei, census] = process.argv.slice(2);
if (!ncei || !census) { console.error('usage: node tools/import-data.mjs <NCEI folder> <Census folder>'); process.exit(1); }
const OUT = new URL('../data/', import.meta.url);

function parseCsvLine(line) {
  const out = []; let cur = '', q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

const PROBS = [10, 50, 90];
const OK_COMP = new Set(['S', 'R']);
const md = (s) => (/^\d\d\/\d\d$/.test(s) ? s.replace('/', '-') : null);
/** Day index in the cold season that runs Aug 1 .. Jul 31 (NCEI's own convention), for order checks. */
const seasonIdx = (mmdd) => { const [m, d] = mmdd.split('-').map(Number); return ((m + 4) % 12) * 31 + d; };

function titleCase(name) {
  return name.toLowerCase().replace(/(^|[\s(\-/.])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(Ap|Intl|Rgnl|Muni)\b/g, (m) => ({ Ap: 'Airport', Intl: 'Intl', Rgnl: 'Regional', Muni: 'Muni' }[m]))
    .replace(/\b(N|S|E|W|NE|NW|SE|SW|NNE|NNW|ENE|ESE|SSE|SSW|WNW|WSW)\b/gi, (m) => m.toUpperCase())
    .replace(/\b(\d+)(n|s|e|w|ne|nw|se|sw|nne|nnw|ene|ese|sse|ssw|wnw|wsw)\b/gi, (m, n, d) => n + d.toUpperCase());
}

// ---------- stations
const stations = [];
const dropped = { notUS: 0, noFreezeFields: 0, completeness: 0, missing: 0, order: 0 };
const files = fs.readdirSync(ncei).filter((f) => f.endsWith('.csv'));
for (const f of files) {
  const text = fs.readFileSync(path.join(ncei, f), 'utf8');
  const nl = text.indexOf('\n');
  const head = parseCsvLine(text.slice(0, nl).replace(/\r$/, ''));
  const row = parseCsvLine(text.slice(nl + 1).split(/\r?\n/)[0]);
  const at = (k) => head.indexOf(k);
  const name = row[at('NAME')] || '';
  const m = /,\s*([A-Z]{2}) US$/.exec(name);
  if (!m || !STATES[m[1]]) { dropped.notUS++; continue; }
  if (at('ANN-TMIN-PRBOCC-LSTH032') < 0) { dropped.noFreezeFields++; continue; }
  const field = (k) => {
    const i = at(k);
    if (i < 0) return { v: '', meas: 'M', comp: '', years: 0 };
    return { v: row[i], meas: row[i + 1], comp: row[i + 2], years: Number(row[i + 3]) || 0 };
  };
  const occ = field('ANN-TMIN-PRBOCC-LSTH032');
  if (!OK_COMP.has(occ.comp)) { dropped.completeness++; continue; }
  const series = (kind, t) => PROBS.map((p) => field(`ANN-TMIN-${kind}-T${t}FP${p}`));
  const dates = (kind, t) => {
    const s = series(kind, t);
    if (!s.every((x) => OK_COMP.has(x.comp) && md(x.v))) return null;
    return s.map((x) => md(x.v));
  };
  const lst32 = series('PRBLST', 32), fst32 = series('PRBFST', 32);
  const all32 = [...lst32, ...fst32];
  let status;
  if (all32.some((x) => x.meas === 'V')) status = 'yearround';
  else if (all32.every((x) => OK_COMP.has(x.comp) && md(x.v))) status = 'normal';
  else if (Number(occ.v) < 10 && all32.every((x) => x.meas === 'Y')) status = 'rare';
  else { dropped.missing++; continue; }

  const rec = {
    id: row[at('STATION')], name: titleCase(name.replace(/,\s*[A-Z]{2} US$/, '')), st: m[1],
    lat: Number(row[at('LATITUDE')]), lon: Number(row[at('LONGITUDE')]), elev: Math.round(Number(row[at('ELEVATION')])),
    comp: occ.comp, years: occ.years, status,
    occ32: Number(occ.v), occ28: OK_COMP.has(field('ANN-TMIN-PRBOCC-LSTH028').comp) ? Number(field('ANN-TMIN-PRBOCC-LSTH028').v) : null,
  };
  if (status === 'normal') {
    rec.lst32 = dates('PRBLST', 32); rec.fst32 = dates('PRBFST', 32);
    rec.lst28 = dates('PRBLST', 28); rec.fst28 = dates('PRBFST', 28);
    rec.lst36 = dates('PRBLST', 36); rec.fst36 = dates('PRBFST', 36);
    const gsl = series('PRBGSL', 32);
    rec.gsl32 = gsl.every((x) => OK_COMP.has(x.comp) && /^\d+(\.\d+)?$/.test(x.v)) ? gsl.map((x) => Math.round(Number(x.v))) : null;
    rec.years = Math.min(...all32.map((x) => x.years));
    if (all32.some((x) => x.comp === 'R')) rec.comp = 'R';
    // Spring: 10% date is the latest, 90% the earliest. Fall: the other way round.
    const [l10, l50, l90] = rec.lst32.map(seasonIdx), [f10, f50, f90] = rec.fst32.map(seasonIdx);
    if (!(l90 <= l50 && l50 <= l10 && f10 <= f50 && f50 <= f90)) { dropped.order++; continue; }
  }
  stations.push(rec);
}
stations.sort((a, b) => a.id.localeCompare(b.id));
const byStatus = stations.reduce((o, s) => ((o[s.status] = (o[s.status] || 0) + 1), o), {});
console.log(`stations: ${stations.length} kept of ${files.length} files`, byStatus, 'dropped', dropped);

// ---------- Census
const tsv = (file) => {
  const lines = fs.readFileSync(path.join(census, file), 'utf8').split(/\r?\n/).filter(Boolean);
  const head = lines[0].split('\t').map((s) => s.trim());
  return lines.slice(1).map((l) => { const c = l.split('\t').map((s) => s.trim()); return Object.fromEntries(head.map((h, i) => [h, c[i]])); });
};
const index = makeIndex(stations);

// Cities: incorporated places from the population estimates, joined to the place gazetteer for coordinates.
const gazPlace = new Map(tsv('2024_Gaz_place_national.txt').map((p) => [p.GEOID, p]));
const popLines = fs.readFileSync(path.join(census, 'sub-est2024.csv'), 'latin1').split(/\r?\n/).filter(Boolean);
const ph = parseCsvLine(popLines[0]);
const NAME_FIX = {
  'Nashville-Davidson metropolitan government (balance)': 'Nashville',
  'Louisville/Jefferson County metro government (balance)': 'Louisville',
  'Indianapolis city (balance)': 'Indianapolis',
  'Lexington-Fayette urban county': 'Lexington',
  'Athens-Clarke County unified government (balance)': 'Athens',
  'Augusta-Richmond County consolidated government (balance)': 'Augusta',
  'Macon-Bibb County': 'Macon',
  'Urban Honolulu CDP': 'Honolulu',
  'El Paso de Robles (Paso Robles) city': 'Paso Robles',
  'Anchorage municipality': 'Anchorage',
  'Butte-Silver Bow (balance)': 'Butte',
};
const SUFFIX = /\s(city|town|village|borough|municipality|township|CDP|city and borough|charter township|plantation|corporation|consolidated government \(balance\)|metro government \(balance\)|unified government \(balance\)|\(balance\))$/i;
const places = [];
const popByGeo = new Map();
const seenGeo = new Set();
for (const l of popLines.slice(1)) {
  const c = parseCsvLine(l); const r = Object.fromEntries(ph.map((h, i) => [h, c[i]]));
  if (r.SUMLEV !== '162') continue;
  const geoid = r.STATE + r.PLACE;
  if (seenGeo.has(geoid)) continue; seenGeo.add(geoid);
  const g = gazPlace.get(geoid);
  if (!g || !STATES[g.USPS]) continue;
  // Massachusetts towns that are cities in law carry "Town" in the Census name ("Amherst Town city"); people say "Amherst".
  const name = NAME_FIX[r.NAME] || r.NAME.replace(SUFFIX, '').replace(/\s\(balance\)$/, '').replace(/ Town$/, '');
  places.push({ name, st: g.USPS, pop: Number(r.POPESTIMATE2024), lat: Number(g.INTPTLAT), lon: Number(g.INTPTLONG) });
  popByGeo.set(geoid, Number(r.POPESTIMATE2024));
}
places.sort((a, b) => b.pop - a.pop);

const MIN_POP = 15000;
const cities = [], byStation = new Map(), slugs = new Set();
let tooFar = 0, yearRound = 0;
for (const p of places) {
  if (p.pop < MIN_POP) break;
  const n = pickStation(index, p.lat, p.lon);
  if (!n || n.km > CITY_MAX_KM) { tooFar++; continue; }
  if (n.item.status === 'yearround') { yearRound++; continue; }
  const slug = `${slugify(p.name)}-${p.st.toLowerCase()}`;
  if (slugs.has(slug)) continue; // two places with one name in one state: the bigger keeps it
  const owner = byStation.get(n.item.id);
  if (owner) { if (owner.also.length < 8) owner.also.push(p.name); continue; } // one page per station
  const c = { name: p.name, st: p.st, slug, pop: p.pop, lat: Math.round(p.lat * 1e4) / 1e4, lon: Math.round(p.lon * 1e4) / 1e4, station: n.item.id, km: Math.round(n.km * 10) / 10, also: [] };
  cities.push(c); byStation.set(n.item.id, c); slugs.add(slug);
}
console.log(`cities: ${cities.length} pages from places with ${MIN_POP}+ people (${tooFar} had no station within ${CITY_MAX_KM} km, ${yearRound} sit by a year-round-frost station)`);

// ---------- ZIPs: every ZCTA in the 50 states + DC.
// Plain ZIPs:   [stationId, km]  (the station picked for the ZIP's Census center point)
// Flagged ZIPs: { area, km, id, places, cities } when the ZIP covers more than BIG_ZIP_SQMI square miles
//   or its center is more than FAR_KM from a station. One station cannot speak for such a ZIP (ZCTA 99701,
//   Fairbanks, has its Census center point near Wiseman, 270 km north), so the lookup lets the user pick:
//   places    [[name, stationId, km from place to station]] for Census places inside or touching the ZIP
//             (Census 2020 ZCTA-to-place relationship file), biggest first, one per station
//   cities    [[city slug, km from the ZIP center]] nearest city pages within 100 km of the center
//   id/km     the center's own station (id null past ZIP_MAX_KM)
const BIG_ZIP_SQMI = 300;
const FAR_KM = 40;
const r1 = (x) => Math.round(x * 10) / 10;
const relPath = path.join(census, 'tab20_zcta520_place20_natl.txt');
const zipPlaces = new Map(); // zip -> [{geoid, name, part}]
for (const l of fs.readFileSync(relPath, 'utf8').replace(/^﻿/, '').split(/\r?\n/).slice(1)) {
  const c = l.split('|');
  if (!c[1] || !c[9]) continue;
  if (!zipPlaces.has(c[1])) zipPlaces.set(c[1], []);
  zipPlaces.get(c[1]).push({ geoid: c[9], name: c[10], part: Number(c[16]) || 0 });
}
const PLACE_SUFFIX = /\s(city|town|village|borough|municipality|CDP|city and borough|zona urbana|comunidad)$/;
const cityIndex = makeIndex(cities);
const zips = {};
let zipCount = 0, zipFar = 0, zipNone = 0, zipFlagged = 0;
for (const z of tsv('2024_Gaz_zcta_national.txt')) {
  const zip = z.GEOID;
  if (/^00[6-9]|^969|^96799/.test(zip)) continue; // Puerto Rico, Virgin Islands, Guam, N. Marianas, Am. Samoa
  const lat = Number(z.INTPTLAT), lon = Number(z.INTPTLONG);
  const n = pickStation(index, lat, lon);
  if (!n) continue;
  zipCount++;
  const area = Math.round(Number(z.ALAND_SQMI)); // whole square miles, so the stored value and the rule agree
  const id = n.km > ZIP_MAX_KM ? null : n.item.id;
  if (n.km > FAR_KM) zipFar++;
  if (!id) zipNone++;
  if (area <= BIG_ZIP_SQMI && r1(n.km) <= FAR_KM) { zips[zip] = [id, r1(n.km)]; continue; } // rounded, as stored
  zipFlagged++;
  const inside = (zipPlaces.get(zip) || [])
    .map((p) => ({ ...p, g: gazPlace.get(p.geoid), pop: popByGeo.get(p.geoid) || 0 }))
    .filter((p) => p.g)
    .sort((a, b) => b.pop - a.pop || b.part - a.part);
  const choices = [], used = new Set();
  for (const p of inside) {
    const ps = pickStation(index, Number(p.g.INTPTLAT), Number(p.g.INTPTLONG));
    if (!ps || ps.km > ZIP_MAX_KM || used.has(ps.item.id)) continue;
    used.add(ps.item.id);
    choices.push([NAME_FIX[p.name] || p.name.replace(PLACE_SUFFIX, ''), ps.item.id, r1(ps.km)]);
    if (choices.length >= 5) break;
  }
  const near = cityIndex.within(lat, lon, 100).slice(0, 4).map((c) => [c.item.slug, r1(c.km)]);
  zips[zip] = { area: Math.round(area), km: r1(n.km), id, places: choices, cities: near };
}
console.log(`ZIPs: ${zipCount} mapped, ${zipFar} centers more than ${FAR_KM} km from a station, ${zipNone} with none within ${ZIP_MAX_KM} km; ${zipFlagged} big or far ZIPs offer a choice of places instead of one answer`);

fs.writeFileSync(new URL('stations.json', OUT), JSON.stringify({ stations }) + '\n');
fs.writeFileSync(new URL('cities.json', OUT), JSON.stringify({ cities }) + '\n');
fs.writeFileSync(new URL('zips.json', OUT), JSON.stringify(zips) + '\n');
fs.writeFileSync(new URL('source.json', OUT), JSON.stringify({
  normals: 'NOAA NCEI U.S. Climate Normals 1991-2020, annual/seasonal, by station, v1.0.1 (archive dated 2023-04-04)',
  normalsUrl: 'https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/',
  normalsFile: 'us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz',
  census: 'US Census Bureau 2024 Gazetteer (ZCTAs and places) and Vintage 2024 city and town population estimates',
  censusUrl: 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html',
  downloaded: process.env.DOWNLOADED || new Date().toISOString().slice(0, 10),
  counts: { stationFiles: files.length, stations: stations.length, ...byStatus, zips: zipCount, zipsOver40km: zipFar, zipsNoStation: zipNone, zipsChoice: zipFlagged, cities: cities.length },
}, null, 2) + '\n');
