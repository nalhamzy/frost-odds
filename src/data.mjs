// Loads data/*.json (made by tools/import-data.mjs) and adds page paths.
import fs from 'node:fs';
import { STATES, km, slugify, stateSlug } from './geo.mjs';
import * as F from './shared/frost.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));

export const statePath = (st) => `/frost-dates/${stateSlug(st)}/`;

export function loadData() {
  const stations = read('stations.json').stations;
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
  return { stations, byId, cities, cityBySlug, pageOf, states, stateOf, zips: read('zips.json'), source: read('source.json') };
}

/** The n nearest other city pages. */
export function nearbyCities(c, cities, n = 6) {
  return cities.filter((x) => x !== c).map((x) => ({ c: x, km: km(c.lat, c.lon, x.lat, x.lon) }))
    .sort((a, b) => a.km - b.km).slice(0, n);
}
