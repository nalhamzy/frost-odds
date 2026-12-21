// Guides: one file per guide in src/guides/. Add a file and it is built, linked and in the sitemap.
// A guide module exports default { slug, published, title, description, h1, card, lede, body(d), faq, related, slots?, tool? }.
//   body(d)  returns HTML; d is the loaded data (loadData()) so tables use real station numbers
//   related  paths of pages to link at the end
//   slots    product-link slot keys from config SLOTS
//   tool     true = show the ZIP lookup under the intro
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE, SPRING_YEAR } from './config.mjs';
import { cards, crumbLd, crumbs, esc, faqHtml, faqLd, page, slots } from './layout.mjs';
import * as F from './shared/frost.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guides');

export async function loadGuides() {
  const out = [];
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.mjs')).sort()) {
    const g = (await import(pathToFileURL(path.join(DIR, f)).href)).default;
    out.push({ ...g, file: f });
  }
  return out.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.slug.localeCompare(b.slug));
}

export function guideProblems(g) {
  const e = [];
  for (const k of ['slug', 'published', 'title', 'description', 'h1', 'lede', 'body', 'faq', 'related']) if (g[k] == null) e.push(`missing ${k}`);
  if (g.slug && g.file !== `${g.slug}.mjs`) e.push(`file name must be ${g.slug}.mjs`);
  if (g.published && !/^\d{4}-\d{2}-\d{2}$/.test(g.published)) e.push('published must be YYYY-MM-DD');
  if (g.related && g.related.length < 2) e.push('needs at least 2 related links');
  return e;
}

const zipTool = () => `<div class="tool" data-tool="zip" data-spring-year="${SPRING_YEAR}">
<form data-zip-form novalidate><div><label for="zip">Your ZIP code</label><input id="zip" name="zip" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="e.g. 80202" required></div><button class="btn" type="submit">Show frost dates</button></form>
<div id="out" aria-live="polite"></div>
<noscript><p class="note">The ZIP lookup needs JavaScript. Every city also has its own page: <a href="/frost-dates/">frost dates by state</a>.</p></noscript>
</div>`;

export function guidePage(g, d, titleOf) {
  const p = `/guides/${g.slug}/`;
  const trail = [['/', 'Home'], ['/guides/', 'Guides'], [null, g.h1]];
  const body = `${crumbs(trail)}
<h1>${g.h1}</h1>
<p class="lead">${g.lede}</p>
${g.tool ? zipTool() : ''}
${g.body(d)}
${slots(g.slots)}
${faqHtml(g.faq)}
<h2>Next</h2>
${cards(g.related.map((href) => [href, ...titleOf(href)]))}`;
  return {
    path: p, title: g.title, description: g.description, published: g.updated || g.published,
    html: page({
      path: p, title: g.title, description: g.description, body, nav: g.slug === 'when-to-start-seeds-indoors' ? p : '/guides/', tool: !!g.tool,
      jsonld: [
        { '@type': 'Article', headline: g.h1, datePublished: g.published, dateModified: g.updated || g.published, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: SITE.url + p },
        faqLd(g.faq), crumbLd([['/', 'Home'], ['/guides/', 'Guides'], [p, g.h1]]),
      ],
    }),
  };
}

export function guidesHub(guides) {
  const p = '/guides/';
  const title = 'Frost and Seed-Starting Guides';
  const description = 'Plain guides to frost dates: what the odds mean, first vs last frost, frost vs freeze, starting seeds indoors, protecting plants and planting zones.';
  const body = `<h1>Frost and seed-starting guides</h1>
<p class="lead">Each guide answers one question, with numbers from NOAA's 1991–2020 records.</p>
<p>Want this spring's dates first? <a href="/last-frost-date/"><b>Last frost date ${SPRING_YEAR} by ZIP code</b></a>, with a US map and every state, or <a href="/frost-dates/">frost dates by state</a> for city pages.</p>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || g.description]))}`;
  return { path: p, title, description, html: page({ path: p, title, description, body, nav: p, jsonld: [crumbLd([['/', 'Home'], [p, 'Guides']])] }) };
}

// ---------------------------------------------------------------- helpers for guide bodies

/** Day of the cold season (Aug 1 = 1) for comparing MM-DD dates. */
export const seasonDay = (md) => { const p = F.parseMD(md); return ((p.m + 4) % 12) * 31 + p.d; };
/** Days from MM-DD a to MM-DD b in the same cold season (approximate across month lengths: exact via real dates). */
export function gapDays(a, b, springYear = SPRING_YEAR) {
  return F.daysBetween(F.springDate(a, springYear), F.springDate(b, springYear));
}
export const median = (xs) => { const s = [...xs].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The biggest city pages whose station has frost every year. */
export const bigCities = (d, n = 20) => [...d.cities].filter((c) => F.kind(c.stationRec) === 'every').sort((a, b) => b.pop - a.pop).slice(0, n);
/** A city by name and state, or null. */
export const city = (d, name, st) => d.cities.find((c) => c.name === name && c.st === st) || null;
/** Stations where frost comes every year (for nationwide statistics). */
export const everyStations = (d) => d.stations.filter((s) => F.kind(s) === 'every');
export const link = (c) => `<a href="${c.path}">${esc(c.name)}, ${c.st}</a>`;
export { F, esc };
