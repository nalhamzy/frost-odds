import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/data.mjs';
import { SPRING_YEAR } from '../src/config.mjs';
import { HUB, STATE_PAGES, tomatoLink, tomatoPages } from '../src/tomatoes.mjs';
import { cityPage, homePage, statePage } from '../src/pages.mjs';
import { tomatoAnswer } from '../src/shared/render.js';
import * as F from '../src/shared/frost.js';

const d = loadData();
const pages = tomatoPages(d);
const get = (p) => pages.find((x) => x.path === p).html;
const city = (name, st) => d.cities.find((c) => c.name === name && c.st === st);

test('one national page, and state pages only where local advice exists', () => {
  assert.deepEqual(pages.map((p) => p.path), [HUB, `${HUB}ohio/`, `${HUB}texas/`]);
  assert.deepEqual(Object.keys(STATE_PAGES), ['OH', 'TX']);
});

test('the national table has every state and links the state pages', () => {
  const h = get(HUB);
  for (const s of d.states) assert.ok(h.includes(`>${s.name}</a></th>`) || h.includes(`<th scope="row">${s.name}</th>`), s.name);
  assert.ok(h.includes(`href="${HUB}ohio/"`) && h.includes(`href="${HUB}texas/"`));
  assert.ok(h.includes('data-crop="Tomato"') && h.includes('data-cities="1"'));
});

test('Ohio: the station counts on the page match the data, and the sources are linked', () => {
  const h = get(`${HUB}ohio/`);
  const day = (md) => F.springDate(md, SPRING_YEAR).getTime();
  const st = d.stateOf('OH').stations;
  const by = (md) => st.filter((s) => day(s.lst32[0]) <= day(md)).length;
  assert.ok(h.includes(`at ${by('05-15')} of the state's ${st.length} NOAA stations; by May 20, at ${by('05-20')}.`));
  assert.ok(h.includes('cfaes.osu.edu/fact-sheet/growing-tomatoes-ohio') && h.includes('u.osu.edu/thenews/2025/05/14/'));
});

test('Texas: county dates as published, and the second-crop date counts back 70 days', () => {
  const h = get(`${HUB}texas/`);
  assert.ok(h.includes('April 15–30') && h.includes('July 9–24'));
  const lub = city('Lubbock', 'TX').stationRec;
  assert.ok(h.includes(F.fmt(F.addDays(F.fallDate(lub.fst32[0], SPRING_YEAR), -70))));
});

test('the lookup answer: dates match the calendar, and warm places get no false date', () => {
  const col = city('Columbus', 'OH').stationRec;
  const [r] = F.calendar(col, 2027, [{ name: 'Tomato', indoor: [6, 8], out: [1, 2] }], 'p50');
  const h = tomatoAnswer(col, 2027);
  assert.ok(h.includes(F.span(r.out)) && h.includes(F.span(r.indoor)) && h.includes('May 5'));
  assert.ok(!h.includes('frost ends early here'));
  assert.ok(tomatoAnswer(city('Houston', 'TX').stationRec, 2027).includes('frost ends early here'));
  assert.ok(tomatoAnswer(city('Corpus Christi', 'TX').stationRec, 2027).includes('Most years, no frost here'));
  const rare = d.stations.find((s) => F.kind(s) === 'rare'), any = d.stations.find((s) => F.kind(s) === 'yearround');
  assert.ok(tomatoAnswer(rare, 2027).includes('Frost does not set your tomato date'));
  assert.ok(tomatoAnswer(any, 2027).includes('any month'));
  for (const s of d.stations) assert.ok(!/undefined|NaN|null/.test(tomatoAnswer(s, SPRING_YEAR)), s.id);
});

test('home, state and city pages link the right tomato page', () => {
  assert.equal(tomatoLink('OH', 'ohio'), `${HUB}ohio/`);
  assert.equal(tomatoLink('IA', 'iowa'), HUB);
  assert.ok(homePage(d, []).html.includes(`href="${HUB}"`));
  assert.ok(statePage(d.stateOf('TX')).html.includes(`href="${HUB}texas/"`));
  assert.ok(statePage(d.stateOf('IA')).html.includes(`href="${HUB}"`));
  assert.ok(cityPage(city('Columbus', 'OH'), d).html.includes(`href="${HUB}ohio/"`));
});
