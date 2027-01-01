import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { SITE } from '../src/config.mjs';
import * as F from '../src/shared/frost.js';

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'frostodds-'));
const result = await build({ out, quiet: true });
const read = (rel) => fs.readFileSync(path.join(out, rel), 'utf8');
const html = (p) => read(path.join(p, 'index.html'));

test('the build passes its own page rules', () => {
  assert.deepEqual(result.problems, []);
  assert.ok(result.ok);
});

test('every page is written, has a canonical link and is in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const pg of result.pages) {
    assert.ok(html(pg.path).includes(`<link rel="canonical" href="${SITE.url}${pg.path}">`), pg.path);
    assert.ok(sitemap.includes(`<loc>${SITE.url}${pg.path}</loc>`), pg.path);
  }
  assert.ok(fs.existsSync(path.join(out, '404.html')));
  assert.ok(!sitemap.includes('404'));
  assert.ok(read('robots.txt').includes('Sitemap:'));
});

test('Google Analytics tag: exactly once per page, the studio ID, no other external script', () => {
  for (const pg of [...result.pages]) {
    const h = html(pg.path);
    assert.equal((h.match(/googletagmanager\.com\/gtag\/js\?id=G-LGG5NC67BR/g) || []).length, 1, pg.path);
    const srcs = [...h.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
    for (const s of srcs) assert.ok(s.startsWith('/assets/') || s.startsWith('https://www.googletagmanager.com/'), `${pg.path}: ${s}`);
  }
});

test('city pages show station, ID, distance and the 1991–2020 period, and their numbers', () => {
  const cities = result.d.cities;
  assert.ok(cities.length >= 300);
  for (const c of cities) {
    const h = html(c.path);
    const s = c.stationRec;
    assert.ok(h.includes(s.id), `${c.path} no station ID`);
    assert.ok(h.includes('1991–2020'), c.path);
    assert.ok(/\d+(\.\d)? mi \(\d+(\.\d)? km\)/.test(h), `${c.path} no distance`);
    assert.ok(!/\bzone \d/i.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), `${c.path} shows a zone value`);
    if (F.kind(s) === 'occasional') assert.ok(h.includes('Most years, no frost here') && !h.includes('Seed-starting calendar for'), `${c.path} occasional-frost wording`);
    if (F.hasDates(s)) {
      assert.ok(h.includes(F.mdLong(s.lst32[1])), `${c.path} median last frost`);
      assert.ok(h.includes(F.mdLong(s.lst32[0])), `${c.path} 10% last frost`);
      assert.ok(h.includes('id="calendar"'), `${c.path} calendar`);
    } else {
      assert.ok(h.includes('Frost is rare here'), `${c.path} rare text`);
      assert.ok(!h.includes('id="calendar"'), `${c.path} calendar on a rare page`);
    }
  }
});

test('Denver page: real numbers from the Denver-Stapleton record', () => {
  const h = html('/frost-dates/colorado/denver/');
  assert.ok(h.includes('USW00023062'));
  assert.ok(h.includes('May 4') && h.includes('May 16') && h.includes('October 8'));
  assert.ok(h.includes('"@type":"Dataset"') && h.includes('"@type":"FAQPage"'));
});

test('no two city pages carry the same frost data and title', () => {
  const seen = new Set();
  for (const c of result.d.cities) {
    assert.ok(!seen.has(c.station), c.path);
    seen.add(c.station);
  }
});

test('ZIP shards: every ZIP is in its file with every station it can show', () => {
  let n = 0;
  for (const [zip, rec] of Object.entries(result.d.zips)) {
    if (n++ % 47) continue; // sample about 700 ZIPs
    const sh = JSON.parse(read(`data/zip/${zip.slice(0, 3)}.json`));
    const got = sh.zips[zip];
    if (Array.isArray(rec)) { assert.deepEqual(got, rec); assert.equal(sh.stations[rec[0]].id, rec[0]); continue; }
    if (rec.id) assert.ok(sh.stations[rec.id], zip);
    for (const [, id] of rec.places) assert.ok(sh.stations[id], `${zip} ${id}`);
    for (const [p] of got.cities) assert.ok(fs.existsSync(path.join(out, p, 'index.html')), `${zip} ${p}`);
  }
  assert.ok(Array.isArray(JSON.parse(read('data/zip/802.json')).zips['80202']));
});

test('99701 renders a choice list led by Fairbanks, not one station\'s dates', async () => {
  const { zipChoices } = await import('../src/shared/render.js');
  const sh = JSON.parse(read('data/zip/997.json'));
  const h = zipChoices('99701', sh.zips['99701'], sh.stations);
  assert.ok(h.includes('square miles'));
  assert.ok(h.indexOf('>Fairbanks<') > 0 && h.indexOf('>Fairbanks<') < h.indexOf('>Wiseman<'));
  assert.ok(!h.includes('Frost is possible in any month'), 'no single answer before a pick');
  const none = zipChoices('99546', JSON.parse(read('data/zip/995.json')).zips['99546'], {});
  assert.ok(none.includes('would rather show nothing'));
});

test('the browser loads the same frost maths the build uses', () => {
  for (const f of ['frost.js', 'crops.js', 'render.js']) {
    assert.equal(read(`assets/shared/${f}`), fs.readFileSync(new URL(`../src/shared/${f}`, import.meta.url), 'utf8'));
  }
  const app = read('assets/app.js');
  for (const m of app.matchAll(/\bF\.([A-Za-z_]\w*)/g)) assert.ok(m[1] in F, `frost.js has no export "${m[1]}"`);
  assert.ok(html('/').includes('data-tool="zip"'));
});

test('product links: plain untagged Amazon searches with a truthful disclosure', () => {
  let count = 0;
  for (const pg of result.pages) {
    const links = [...pg.html.matchAll(/<a href="(https:\/\/www\.amazon\.com\/[^"]*)"([^>]*)>/g)];
    count += links.length;
    for (const [, href, attrs] of links) {
      assert.match(href, /^https:\/\/www\.amazon\.com\/s\?k=[^&]+$/, pg.path);
      assert.ok(attrs.includes('rel="nofollow noopener"'), pg.path);
    }
    if (links.length) assert.ok(pg.html.includes('earns nothing') || pg.html.includes('earn nothing'), `${pg.path}: no disclosure`);
    assert.ok(!pg.html.includes('rel="sponsored'), `${pg.path}: sponsored link while no partner is set`);
  }
  assert.ok(count > 0);
});

test('every guide is linked from the hub, the home page and another page', () => {
  const hub = html('/guides/'), home = html('/');
  assert.ok(result.guides.length >= 6);
  for (const g of result.guides) {
    const href = `href="/guides/${g.slug}/"`;
    assert.ok(hub.includes(href) && home.includes(href), g.slug);
    const others = result.pages.filter((pg) => !['/', '/guides/', `/guides/${g.slug}/`].includes(pg.path) && pg.html.includes(href));
    assert.ok(others.length >= 1, `no other page links to ${g.slug}`);
  }
});

test('JSON-LD parses on every page that has it', () => {
  for (const pg of result.pages) {
    const m = pg.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) continue;
    assert.equal(JSON.parse(m[1])['@context'], 'https://schema.org', pg.path);
  }
});

test('privacy page is truthful about analytics and the ZIP', () => {
  const h = html('/privacy/');
  assert.ok(h.includes('Google Analytics'));
  assert.ok(h.includes('first three digits'));
  assert.ok(!/no (tracking|analytics|cookies)/i.test(h));
});

test('last-frost searches: the date is in every dated city title, and the year is in the h1', () => {
  for (const c of result.d.cities) {
    if (!['every', 'most'].includes(F.kind(c.stationRec))) continue;
    const pg = result.pages.find((p) => p.path === c.path), on = F.mdShort(c.stationRec.lst32[1]);
    assert.ok(pg.title.endsWith(` ${on}`) && pg.title.includes(`Last Frost`) && /Typically|About/.test(pg.title), pg.title);
    assert.ok(pg.description.includes(F.mdLong(c.stationRec.lst32[1])), pg.path);
  }
});

test('state links to /last-frost-date/ land on that state\'s row', () => {
  const target = html('/last-frost-date/');
  for (const s of result.d.states.filter((x) => x.cities.length)) {
    assert.ok(target.includes(`<tr id="${s.slug}">`), s.name);
    assert.ok(html(s.path).includes('href="/last-frost-date/'), s.name);
  }
  assert.ok(html('/frost-dates/ohio/').includes('href="/last-frost-date/#ohio"'));
  assert.ok(target.includes('id="states"'));
});

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
