// Checks data/*.json (made by tools/import-data.mjs from NOAA and Census files) for honesty and shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as F from '../src/shared/frost.js';
import { CITY_MAX_KM, STATES, ZIP_MAX_KM, km } from '../src/geo.mjs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const { stations } = read('stations.json');
const { cities } = read('cities.json');
const zips = read('zips.json');
const source = read('source.json');
const byId = new Map(stations.map((s) => [s.id, s]));
const seasonIdx = (md) => { const p = F.parseMD(md); return ((p.m + 4) % 12) * 31 + p.d; };

test('station values match NOAA NCEI files read by hand (2026-12-17)', () => {
  // USW00094728.csv: ANN-TMIN-PRBLST-T32FP10/50/90 = 04/09, 03/30, 03/14; PRBFST = 11/06, 11/20, 12/06; PRBGSL = 257, 236, 217
  const nyc = byId.get('USW00094728');
  assert.deepEqual(nyc.lst32, ['04-09', '03-30', '03-14']);
  assert.deepEqual(nyc.fst32, ['11-06', '11-20', '12-06']);
  assert.deepEqual(nyc.gsl32, [257, 236, 217]);
  assert.deepEqual(nyc.lst28, ['04-02', '03-19', '03-05']);
  // Salt Lake City: 04/30, 04/08, 03/17 and 10/17, 10/31, 11/13
  const slc = byId.get('USW00024127');
  assert.deepEqual(slc.lst32, ['04-30', '04-08', '03-17']);
  assert.deepEqual(slc.fst32, ['10-17', '10-31', '11-13']);
  // Tampa: freeze in 34.5% of years, conditional dates 02/10, 01/20, 12/27
  const tpa = byId.get('USW00012842');
  assert.equal(tpa.occ32, 34.5);
  assert.deepEqual(tpa.lst32, ['02-10', '01-20', '12-27']);
  assert.equal(F.kind(tpa), 'occasional');
  // Miami: 0% and NCEI flag Y on the dates -> rare, no dates
  const mia = byId.get('USW00012839');
  assert.equal(mia.status, 'rare');
  assert.equal(mia.occ32, 0);
  assert.equal(mia.lst32, undefined);
});

test('every station is usable, in the 50 states or DC, with S or R completeness', () => {
  assert.ok(stations.length > 6000, `only ${stations.length} stations`);
  for (const s of stations) {
    assert.ok(STATES[s.st], `${s.id} state ${s.st}`);
    assert.ok(['S', 'R'].includes(s.comp), `${s.id} comp ${s.comp}`);
    assert.ok(s.years >= 10 && s.years <= 30, `${s.id} years ${s.years}`);
    assert.notEqual(F.kind(s), 'none', s.id);
    assert.ok(Number.isFinite(s.lat) && Number.isFinite(s.lon) && Number.isFinite(s.elev), s.id);
    if (s.status === 'normal') {
      const [l10, l50, l90] = s.lst32.map(seasonIdx), [f10, f50, f90] = s.fst32.map(seasonIdx);
      assert.ok(l90 <= l50 && l50 <= l10, `${s.id} spring order`);
      assert.ok(f10 <= f50 && f50 <= f90, `${s.id} fall order`);
      assert.ok(s.occ32 >= 10, `${s.id} has dates but occ32 ${s.occ32}`);
    }
    if (s.status === 'rare') assert.ok(s.occ32 < 10, `${s.id} rare but occ32 ${s.occ32}`);
  }
});

test('every ZIP points at a station, at the distance it claims; big or far ZIPs offer a choice', () => {
  const entries = Object.entries(zips);
  assert.ok(entries.length > 33000, `only ${entries.length} ZIPs`);
  const slugs = new Set(cities.map((c) => c.slug));
  for (const [zip, rec] of entries) {
    assert.match(zip, /^\d{5}$/);
    assert.ok(!/^00[6-9]/.test(zip), `territory ZIP ${zip}`);
    if (Array.isArray(rec)) {
      const [id, dist] = rec;
      assert.ok(dist <= 40, `${zip}: a plain answer ${dist} km from its station`);
      assert.ok(byId.has(id), `${zip} -> ${id}`);
      continue;
    }
    assert.ok(rec.area > 300 || rec.km > 40, `${zip} flagged without reason`);
    if (rec.id) assert.ok(byId.has(rec.id) && rec.km <= ZIP_MAX_KM, zip);
    else assert.ok(rec.km > ZIP_MAX_KM, zip);
    assert.ok(rec.places.length <= 5 && rec.cities.length <= 4, zip);
    for (const [name, id, k] of rec.places) assert.ok(name && byId.has(id) && k <= ZIP_MAX_KM, `${zip} place ${name}`);
    assert.equal(new Set(rec.places.map((p) => p[1])).size, rec.places.length, `${zip} repeats a station`);
    for (const [slug, k] of rec.cities) assert.ok(slugs.has(slug) && k <= 100, `${zip} city ${slug}`);
  }
});

test('ZIP 99701 (Fairbanks): no single answer; Fairbanks comes first with a Fairbanks-area station', () => {
  const z = zips['99701'];
  assert.ok(!Array.isArray(z), 'should be a choice');
  assert.equal(z.places[0][0], 'Fairbanks');
  const st = byId.get(z.places[0][1]);
  assert.ok(km(64.8365, -147.6517, st.lat, st.lon) < 15, `${st.name} is not near Fairbanks`);
  assert.equal(st.status, 'normal');
  assert.ok(z.places.some(([n]) => n === 'Wiseman'), 'the far north part of the ZIP is still offered');
});

test('small ZIPs near a station keep one answer (80202 Denver, 90210 Beverly Hills)', () => {
  assert.ok(Array.isArray(zips['80202']) && zips['80202'][1] <= 40);
  assert.ok(Array.isArray(zips['90210']) && byId.get(zips['90210'][0]).status === 'rare');
});

test('city pages: within the distance limit, one page per station, no year-round stations', () => {
  assert.ok(cities.length >= 300, `only ${cities.length} cities`);
  const seen = new Set();
  for (const c of cities) {
    const s = byId.get(c.station);
    assert.ok(s, c.name);
    assert.ok(c.km <= CITY_MAX_KM, `${c.name} ${c.km} km`);
    assert.ok(Math.abs(km(c.lat, c.lon, s.lat, s.lon) - c.km) < 0.2, `${c.name} distance`);
    assert.notEqual(s.status, 'yearround', c.name);
    assert.ok(!seen.has(c.station), `${c.name} shares a station page`);
    seen.add(c.station);
  }
});

test('source note records where the data came from', () => {
  assert.match(source.normals, /1991-2020/);
  assert.match(source.normalsUrl, /^https:\/\/www\.ncei\.noaa\.gov\//);
  assert.match(source.downloaded, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(source.counts.stations, stations.length);
  assert.equal(source.counts.cities, cities.length);
});
