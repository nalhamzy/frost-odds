import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/data.mjs';
import * as F from '../src/shared/frost.js';
import { jobs } from '../src/guides/what-to-plant-in-january-and-february.mjs';
import tomato, { states } from '../src/guides/when-to-start-tomato-seeds-indoors.mjs';

const d = loadData();

test('January and February jobs match what the FAQ and text say', () => {
  const out = (md, m) => { const j = jobs(md, m); return [...j.out, ...j.sow]; };
  for (const c of ['Onion', 'Leek', 'Cabbage', 'Broccoli', 'Kale', 'Lettuce', 'Radish', 'Turnip']) {
    assert.ok(out('02-15', 1).includes(c), c);
    assert.ok(out('03-01', 2).includes(c), c);
  }
  assert.deepEqual(out('03-01', 1), ['Spinach']);
  for (const md of ['03-15', '04-01', '05-15']) assert.deepEqual(out(md, 1), []);
  for (const md of ['04-15', '05-01', '05-15']) assert.deepEqual(out(md, 2), []);
  assert.ok(out('03-01', 2).includes('Potato (seed potatoes)') && !out('03-15', 2).includes('Potato (seed potatoes)'));
  assert.deepEqual(jobs('05-15', 1).indoor, []);
  assert.ok(!out('02-15', 2).includes('Tomato') && !out('02-15', 2).includes('Bean'));
});

test('tomato and pepper page: 49 states, 5 to 7 and 6 to 8 weeks before the last frost', () => {
  const rows = states(d), oh = rows.find((x) => x.s.st === 'OH');
  assert.equal(rows.length, 49);
  assert.ok(tomato.description.includes('49 states'));
  const frost = F.addDays(oh.typical.tomato.out, -7);
  assert.deepEqual(oh.typical.tomato.indoor.map((x) => F.daysBetween(x, frost) / 7), [7, 5]);
  assert.deepEqual(oh.typical.pepper.indoor.map((x) => F.daysBetween(x, frost) / 7), [8, 6]);
  assert.ok(tomato.body(d).includes(F.span(oh.safe.pepper.indoor)));
});
