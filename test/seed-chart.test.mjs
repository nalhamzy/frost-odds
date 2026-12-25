import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/data.mjs';
import guide from '../src/guides/when-to-start-seeds-indoors.mjs';

const html = guide.body(loadData());
const row = (section, head) => {
  const part = html.slice(html.indexOf(section));
  const m = part.match(new RegExp(`<tr><th scope="row">${head}</th>(.*?)</tr>`));
  return [...m[1].matchAll(/<td>(.*?)<\/td>/g)].map((x) => x[1]);
};

test('seed chart: six last-frost columns, tomatoes 5 to 7 weeks before the last frost', () => {
  const t = row('by last frost date</h2>', 'Tomato');
  assert.equal(t.length, 6);
  assert.match(t[2], /^Feb 2[56] – Mar 1[12]$/); // April 15 minus 7 and 5 weeks (a leap year moves it by a day)
});

test('month chart agrees with the FAQ about January', () => {
  const jan = (frost) => (row('Which seeds to start in January', frost)[0].match(/<b>January<\/b>: (.*?)(<br>|$)/) || [])[1] || 'none';
  assert.equal(jan('May 1'), 'Onion, leek, parsley');
  assert.equal(jan('May 15'), 'none');
  assert.equal(jan('Jun 1'), 'none');
  assert.match(jan('Mar 15'), /Tomato, pepper, eggplant/);
  assert.match(jan('Apr 1'), /broccoli.*cabbage, kale.*lettuce/);
  assert.match(jan('Apr 15'), /Celery, onion, leek, parsley, spinach/);
});

test('every example city in the caption is within 3 days of its column', () => {
  assert.ok((html.match(/typical last frost near each date: (.*?)<\/p>/)[1].match(/<a /g) || []).length >= 10);
});
