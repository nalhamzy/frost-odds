// Loads data/*.json (made by tools/import-data.mjs) and adds page paths.
import fs from 'node:fs';
import { STATES, km, makeIndex, slugify, stateSlug } from './geo.mjs';
import * as F from './shared/frost.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));

export const statePath = (st) => `/frost-dates/${stateSlug(st)}/`;

/** NOAA's shortened station names, spelled out. The station ID on the page is the exact reference. */
const NAME_FIXES = [[/\bU C L A\b/, 'UCLA'], [/\bFld\b/g, 'Field'], [/\bStn\b/g, 'Station'], [/\bIntl\b/g, 'International'], [/\bNy\b/g, 'NY'], [/\bJfk\b/g, 'JFK'], [/\bCbs\b/g, 'CBS'], [/\bCntrl Pk Twr\b/, 'Central Park Tower'],
  [/\bSpgs\b/g, 'Springs'], [/\bMem\b/g, 'Memorial'], [/\bIntercont\b/g, 'Intercontinental'], [/\bCtr\b/g, 'Center'], [/\bDwtn\b/g, 'Downtown'], [/\bPwr\b/g, 'Power'], [/\bStaion\b/g, 'Station'], [/\bNatl\b/g, 'National'], [/\bDc\b/g, 'DC'], [/\bMuni\b/g, 'Municipal'],
  [/\bRgnl\b/g, 'Regional'], [/\bWfo\b/g, 'Weather Forecast Office'], [/\bExp\b/g, 'Experiment'], [/\bRvr\b/g, 'River'], [/\bMc([a-z])(?=[a-z]{3})/g, (_, c) => 'Mc' + c.toUpperCase()],
  [/\bMcas\b/gi, 'MCAS'], [/\bMcaf\b/gi, 'MCAF'], [/\bL&d\b/g, 'Lock & Dam'], [/\bPlt\b/g, 'Plant'], [/\bRsch\b/g, 'Research'], [/(\d)([NSEW]{1,3})\b/g, '$1 $2']];
export const stationName = (s) => NAME_FIXES.reduce((t, [a, b]) => t.replace(a, b), s).replace(/ {2,}/g, ' ');

export function loadData() {
  const stations = read('stations.json').stations.map((s) => ({ ...s, name: stationName(s.name) }));
  const byId = new Map(stations.map((s) => [s.id, s]));
  const cities = read('cities.json').cities.map((c) => {
    const station = byId.get(c.station);
    if (!station) throw new Error(`city ${c.name} points at missing station ${c.station}`);
    return { ...c, stateName: STATES[c.st], path: `${statePath(c.st)}${slugify(c.name)}/`, stationRec: station };
  }).filter((c) => F.kind(c.stationRec) !== 'none' && F.kind(c.stationRec) !== 'yearround');
  const pageOf = new Map(cities.map((c) => [c.station, c]));
  const states = Object.keys(STATES).map((st) => ({
    st, name: STATES[st], slug: stateSlug(st), path: statePath(st),
    cities: cities.filter((c) => c.st === st).sort((a, b) => a.name.localeCompare(b.name)),
    stations: stations.filter((s) => s.st === st),
  }));
  const stateOf = (st) => states.find((s) => s.st === st);
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const index = makeIndex(stations.filter((s) => F.kind(s) !== 'none'));
  return { stations, index, byId, cities, cityBySlug, pageOf, states, stateOf, zips: read('zips.json'), source: read('source.json') };
}

/** The n nearest other city pages: within 300 km, or anywhere in the same state (Alaska). */
export function nearbyCities(c, cities, n = 6) {
  return cities.filter((x) => x !== c).map((x) => ({ c: x, km: km(c.lat, c.lon, x.lat, x.lon) }))
    .filter((x) => x.km <= 300 || x.c.st === c.st)
    .sort((a, b) => a.km - b.km).slice(0, n);
}

/** Other NOAA stations within maxKm of a city center, nearest first, without the page's own station. */
export const stationsAround = (c, d, maxKm = 40) => d.index.within(c.lat, c.lon, maxKm).filter((x) => x.item.id !== c.station).map((x) => ({ st: x.item, km: x.km }));
