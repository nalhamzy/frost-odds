import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/data.mjs';
import { OUTLOOK, lastFrostPage, mapSvg, stateRow } from '../src/last-frost.mjs';
import { SPRING_YEAR } from '../src/config.mjs';
import * as F from '../src/shared/frost.js';
import { yearLine } from '../src/shared/render.js';
import { findPlaces, letterOf, normName, parseQuery } from '../src/shared/places.js';

const d = loadData();
const bySize = [...d.cities].sort((a, b) => b.pop - a.pop);
const places = [...bySize.map((c) => [c.name, c.st, c.path, c.station, '', c.km]), ...bySize.flatMap((c) => c.also.map((a) => [a, '', c.path, c.station, `${c.name}, ${c.st}`, null]))];
const labels = (q) => findPlaces(q, places).map((p) => (p[1] ? `${p[0]}, ${p[1]}` : p[0]));

test('names are normalised the same way for the file and the query', () => {
  assert.equal(normName('Saint Louis'), normName('St. Louis'));
  assert.equal(normName('Ft. Worth'), 'fort worth');
  assert.equal(letterOf('  Cañon City'), 'c');
  assert.equal(letterOf('80202'), null);
  for (const p of places) assert.match(letterOf(p[0]) || '', /^[a-z]$/, p[0]);
});

test('a state after the name is understood, the longest state name first', () => {
  assert.deepEqual(parseQuery('Portland, OR'), { full: 'portland or', name: 'portland', st: 'OR', state: null });
  assert.equal(parseQuery('Charleston West Virginia').st, 'WV');
  assert.equal(parseQuery('Charleston West Virginia').name, 'charleston');
  assert.equal(parseQuery('New York').state, 'NY');
  assert.equal(parseQuery('New York').name, 'new york');
});

test('city search finds what people type', () => {
  assert.deepEqual(labels('portland').slice(0, 2), ['Portland, OR', 'Portland, ME']);
  assert.deepEqual(labels('Portland, ME'), ['Portland, ME']);
  assert.deepEqual(labels('portland oregon'), ['Portland, OR']);
  assert.deepEqual(labels('new york'), ['New York, NY']);
  assert.ok(labels('atlanta')[0] === 'Atlanta, GA');
  assert.ok(labels('jersey city').includes('Jersey City'));
  assert.deepEqual(labels('zzzz'), []);
  assert.deepEqual(labels('a'), []);
});

test('weekdays and the weekend after the safer date', () => {
  const apr4 = F.dateIn('04-04', 2027); // a Sunday
  assert.equal(F.fmtDay(apr4), 'Sunday, April 4');
  assert.equal(F.iso(F.weekendAfter(apr4)[0]), '2027-04-10');
  assert.equal(F.iso(F.weekendAfter(F.dateIn('04-10', 2027))[0]), '2027-04-17'); // a Saturday: the next one
  const st = { status: 'normal', occ32: 100, lst32: ['04-25', '04-04', '03-14'], fst32: ['10-20', '11-01', '11-17'] };
  const t = yearLine(st, 2027);
  assert.ok(t.includes('Sunday, April 4') && t.includes('Sunday, April 25') && t.includes('May 1–2') && t.includes('not a forecast'));
  assert.equal(yearLine({ ...st, occ32: 30 }, 2027), '', 'no line where most years have no frost');
});

test('state rows are ordered and come from real stations', () => {
  for (const s of d.states) {
    const r = stateRow(s);
    if (r.mid == null) continue;
    assert.ok(r.from <= r.mid && r.mid <= r.to && r.mid <= r.safe, s.name);
    assert.ok(r.dated <= r.usable);
  }
});

test('the last-frost page: every state, the map, and no outlook from another year', () => {
  const map = mapSvg(d);
  const h = lastFrostPage(d, map).html;
  for (const s of d.states.filter((x) => x.cities.length)) assert.ok(h.includes(`href="${s.path}"`), s.name);
  assert.ok(h.includes('/assets/last-frost-map.svg') && h.includes(`Last frost date ${SPRING_YEAR}`));
  assert.ok(map.cells.filter((c) => c !== -1).length > 8000);
  for (const [y, o] of Object.entries(OUTLOOK)) assert.equal(h.includes(o.issued), Number(y) === SPRING_YEAR);
});
