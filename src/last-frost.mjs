// /last-frost-date/: this spring's last frost for the whole country. The address carries no year, so the page
// keeps it when the build rolls to the next spring; every number comes from data/stations.json.
import { SITE, SPRING_YEAR, UPDATED } from './config.mjs';
import { cards, crumbLd, crumbs, esc, faqHtml, faqLd, page } from './layout.mjs';
import * as F from './shared/frost.js';

const Y = SPRING_YEAR;
const DAY = 86400000;
const n = (x) => x.toLocaleString('en-US');

/**
 * NOAA's seasonal outlook for one spring, read by hand. Shown only while the site is on that spring, so an old
 * outlook can never sit under a new year. NOAA replaces it monthly: re-read `url` and update, or delete the entry.
 */
export const OUTLOOK = {
  2027: {
    issued: 'December 17, 2026', next: 'January 21, 2027',
    url: 'https://www.cpc.ncep.noaa.gov/products/predictions/long_range/fxus05.html',
    html: `<ul class="list"><li><b>North and Northeast:</b> a warmer-than-normal January to March is favored across most of the northern states and the Northeast, with the area growing in the East and lasting into early summer.</li>
<li><b>Southwest:</b> parts of it lean cooler than normal from January through May.</li>
<li><b>Why:</b> a very strong El Niño, which NOAA expects to weaken during the spring, plus the long-term warming trend.</li></ul>`,
  },
};

const day = (md) => F.springDate(md, Y).getTime() / DAY;
const short = (x) => F.fmt(new Date(Math.round(x) * DAY));
const sorted = (xs) => [...xs].sort((a, b) => a - b);
/** A real station's value at a share of the sorted list (no interpolation). */
const at = (xs, p) => xs[Math.round((xs.length - 1) * p)];
const frosty = (s) => ['every', 'most'].includes(F.kind(s));

export function stateRow(s) {
  const usable = s.stations.filter((x) => F.kind(x) !== 'none');
  const dated = usable.filter(frosty);
  if (dated.length < 5) return { usable: usable.length, dated: dated.length };
  const typical = sorted(dated.map((x) => day(x.lst32[1]))), safe = sorted(dated.map((x) => day(x.lst32[0])));
  const few = dated.length < 10; // too few stations for "8 in 10": show them all
  return { usable: usable.length, dated: dated.length, few, mid: at(typical, 0.5), from: at(typical, few ? 0 : 0.1), to: at(typical, few ? 1 : 0.9), safe: at(safe, 0.5) };
}

function stateTable(d) {
  const rows = d.states.map((s) => {
    const r = stateRow(s);
    const name = s.cities.length ? `<a href="${s.path}">${esc(s.name)}</a>` : esc(s.name);
    if (r.mid == null) {
      const c = s.cities[0], st = c && c.stationRec;
      const txt = !r.usable && st && frosty(st) ? `No station of its own. <a href="${c.path}">${esc(c.name)}</a> uses ${esc(st.name)}: typical ${F.mdShort(st.lst32[1])}, safer ${F.mdShort(st.lst32[0])}`
        : `Regular frost at only ${r.dated} of ${r.usable} stations; at the rest most years have none`;
      return `<tr id="${s.slug}"><th scope="row">${name}</th><td colspan="3" style="white-space:normal">${txt}</td></tr>`;
    }
    const part = r.dated < r.usable * 0.9 ? `<br><small>${r.dated} of ${r.usable} stations</small>` : '';
    return `<tr id="${s.slug}"><th scope="row">${name}${part}</th><td>${short(r.mid)}</td><td>${short(r.safe)}</td><td>${short(r.from)} – ${short(r.to)}${r.few ? `<br><small>all ${r.dated} stations</small>` : ''}</td></tr>`;
  }).join('');
  return `<div class="tw"><table class="states"><thead><tr><th scope="col">State</th><th scope="col">Typical<br>last frost</th><th scope="col">Safer<br>date</th><th scope="col">Typical dates,<br>8 in 10 stations</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">"Typical" is the state's middle station: half of its NOAA stations have an earlier median last 32°F night, half a later one. The safer date is the middle one of the stations' 1-in-10 dates. The last column leaves out the earliest and latest tenth of stations. Where a station count is shown, the other stations have frost in under half of years, or in any month of the year, and are left out. Stations are not spread evenly, so use your own ZIP or city for planting.</p>`;
}

/** Share of US stations whose typical and safer dates have passed by each date. */
function progress(d) {
  const dated = d.stations.filter(frosty);
  const typical = dated.map((x) => day(x.lst32[1])), safe = dated.map((x) => day(x.lst32[0]));
  const share = (xs, t) => Math.round((xs.filter((x) => x < t).length / xs.length) * 100);
  const rows = [[2, 1], [2, 15], [3, 1], [3, 15], [4, 1], [4, 15], [5, 1], [5, 15]].map(([m, dd]) => {
    const t = new Date(Date.UTC(Y, m, dd)), x = t.getTime() / DAY;
    return { t, typical: share(typical, x), safe: share(safe, x) };
  });
  return { count: dated.length, rows };
}

// ---------------------------------------------------------------- the map (assets/last-frost-map.svg)
// Cells of 0.4 degrees on a conic projection would need curved shapes, so the grid is laid on the projected
// plane: each square is CELL km wide and takes the median typical date of the stations near its center.
const CELL = 26, W = 840;
const RAD = Math.PI / 180;
// Albers equal-area for the lower 48 (standard parallels 29.5 and 45.5 N, center 37.5 N 96 W).
const N0 = (Math.sin(29.5 * RAD) + Math.sin(45.5 * RAD)) / 2;
const C0 = Math.cos(29.5 * RAD) ** 2 + 2 * N0 * Math.sin(29.5 * RAD);
const R = 6371, rho = (lat) => (R / N0) * Math.sqrt(C0 - 2 * N0 * Math.sin(lat * RAD)), RHO0 = rho(37.5);
const project = (lat, lon) => { const r = rho(lat), th = N0 * (lon + 96) * RAD; return [r * Math.sin(th), RHO0 - r * Math.cos(th)]; };

/** Longitude of a projected point (y counts down, as on the map). */
const lonOf = (x, y) => Math.atan2(x, RHO0 + y) / N0 / RAD - 96;

/** Map classes: upper limit (first day NOT in the class), label, light and dark fill. One blue ramp, later = stronger. */
const CLASSES = [
  ['03-01', 'Before March', '#cce3fd', '#0e3d7e'], ['04-01', 'March', '#9dc8f7', '#1757ac'], ['04-16', 'April 1–15', '#6aabf1', '#2370cd'],
  ['05-01', 'April 16–30', '#338ced', '#338ced'], ['05-16', 'May 1–15', '#1b64be', '#6aabf1'], [null, 'May 16 or later', '#0e3d7e', '#b6d5f8'],
];
const RARE = ['Most years no frost', '#e4e2da', '#3d4642'];

export function mapSvg(d) {
  const pts = d.stations.filter((s) => F.kind(s) !== 'none' && s.st !== 'AK' && s.st !== 'HI').map((s) => { const [x, y] = project(s.lat, s.lon); return { s, x, y }; });
  const x0 = Math.min(...pts.map((p) => p.x)) - 40, x1 = Math.max(...pts.map((p) => p.x)) + 40;
  const y0 = Math.min(...pts.map((p) => -p.y)) - 40, y1 = Math.max(...pts.map((p) => -p.y)) + 40;
  const cols = Math.ceil((x1 - x0) / CELL), rows = Math.ceil((y1 - y0) / CELL);
  const px = W / cols; // pixels per cell
  const H = Math.ceil(rows * px);
  const grid = new Map(), B = 120;
  for (const p of pts) { const k = `${Math.floor(p.x / B)},${Math.floor(-p.y / B)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
  const near = (x, y) => {
    const out = [], a = Math.floor(x / B), b = Math.floor(y / B);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const p of grid.get(`${i},${j}`) || []) { const km = Math.hypot(p.x - x, -p.y - y); if (km <= B) out.push({ ...p, y: -p.y, km }); }
    return out.sort((p, q) => p.km - q.km);
  };
  const limits = CLASSES.map(([md]) => (md ? day(md) : Infinity));
  const cls = [], state = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + (c + 0.5) * CELL, y = y0 + (r + 0.5) * CELL, ps = near(x, y);
    // On land: a station close by, or stations on all four sides (wide gaps in the West; kept small in the East so the Great Lakes stay empty).
    const quads = new Set(ps.map((p) => (p.x > x ? 1 : 0) + (p.y > y ? 2 : 0)));
    if (!ps.length || (ps[0].km > 24 && !(quads.size === 4 && ps[0].km < (lonOf(x, y) < -100 ? 90 : 34)))) { cls.push(-1); state.push(''); continue; }
    const use = ps.slice(0, 5).filter((p, i) => i === 0 || p.km < 45);
    const dated = use.filter((p) => frosty(p.s));
    const any = use.filter((p) => F.kind(p.s) === 'yearround').length;
    if (dated.length + any <= use.length / 2) cls.push(-2);
    else { const m = any >= dated.length ? Infinity : at(sorted(dated.map((p) => day(p.s.lst32[1]))), 0.5); cls.push(limits.findIndex((l) => m < l || l === Infinity)); }
    state.push(ps[0].s.st);
  }
  // Single empty squares inside the country take the class of a neighbour.
  for (let i = cols + 1; i < cls.length - cols - 1; i++) {
    if (cls[i] !== -1) continue;
    const around = [i - 1, i + 1, i - cols, i + cols];
    const west = lonOf(x0 + ((i % cols) + 0.5) * CELL, y0 + (Math.floor(i / cols) + 0.5) * CELL) < -100;
    if (around.filter((j) => cls[j] !== -1).length < (west ? 3 : 4)) continue;
    const from = around.find((j) => cls[j] !== -1);
    cls[i] = cls[from]; state[i] = state[from];
  }
  const f = (v) => String(Math.round(v * 10) / 10);
  // One path per class, one rectangle per run of equal cells in a row.
  const path = (want) => {
    let p = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (cls[r * cols + c] !== want) continue;
      let e = c; while (e + 1 < cols && cls[r * cols + e + 1] === want) e++;
      p += `M${f(c * px)} ${f(r * px)}h${f((e - c + 1) * px + 0.3)}v${f(px + 0.3)}h-${f((e - c + 1) * px + 0.3)}z`;
      c = e;
    }
    return p;
  };
  // State lines: the edges between cells whose nearest stations are in different states.
  let lines = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const s = state[r * cols + c]; if (!s) continue;
    const right = c + 1 < cols ? state[r * cols + c + 1] : '', down = r + 1 < rows ? state[(r + 1) * cols + c] : '';
    if (right && right !== s) lines += `M${f((c + 1) * px)} ${f(r * px)}v${f(px)}`;
    if (down && down !== s) lines += `M${f(c * px)} ${f((r + 1) * px)}h${f(px)}`;
  }
  const all = [...CLASSES.map(([, label, l, k], i) => ({ label, l, k, id: `c${i}`, p: path(i) })), { label: RARE[0], l: RARE[1], k: RARE[2], id: 'cr', p: path(-2) }];
  const css = all.map((c) => `.${c.id}{fill:${c.l}}`).join('') + `.l{fill:none;stroke:#fff;stroke-width:1.4;stroke-linecap:square}@media (prefers-color-scheme:dark){${all.map((c) => `.${c.id}{fill:${c.k}}`).join('')}.l{stroke:#0f1815}}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>Typical last frost date across the lower 48 states</title><style>${css}</style>${all.map((c) => `<path class="${c.id}" d="${c.p}"/>`).join('')}<path class="l" d="${lines}"/></svg>`;
  return { svg, w: W, h: H, classes: all.map(({ label, l, k, id }) => ({ label, l, k, id })), cells: cls };
}

// ---------------------------------------------------------------- the page
export function lastFrostPage(d, map) {
  const path = '/last-frost-date/';
  const title = `Last Frost Date ${Y} by State: US Map and City Lookup`;
  const rows = progress(d);
  const wide = d.states.map((s) => ({ s, r: stateRow(s) })).filter((x) => x.r.mid != null).sort((a, b) => (b.r.to - b.r.from) - (a.r.to - a.r.from))[0];
  const apr15 = rows.rows[3], may15 = rows.rows[5];
  const eg = ['OH', 'TX', 'NY'].map((st) => { const s = d.stateOf(st); return `${s.name} ${F.fmtLong(new Date(stateRow(s).mid * DAY))}`; }).join(', ');
  const description = `Last frost date ${Y} for every state, with a US map. Typical: ${eg}. Safer dates and city lookup, from NOAA data.`;
  const look = OUTLOOK[Y];
  const trail = [['/', 'Home'], [null, `Last frost date ${Y}`]];
  const faq = [
    [`When is the last frost in ${Y}?`, `It depends on the place, and nobody can name the night in advance. At ${apr15.typical}% of the US stations that have regular frost, the typical last-frost date comes before ${F.fmtLong(apr15.t)}, ${Y}; by ${F.fmtLong(may15.t)} it is ${may15.typical}%. Look up your ZIP or city above for your own two dates.`],
    [`Is there a ${Y} last frost forecast?`, `Not for a date. Weather forecasts see about a week or two ahead, and NOAA's seasonal outlook only says whether a three-month average leans warm or cool. Until the week itself, the 30-year odds are the best guide.`],
    [`Will the last frost be early in ${Y}?`, `No one can promise that. Even after a warm winter one clear, calm night can bring 32°F. That is why each result shows the date only 1 year in 10 goes past.`],
    ['When is the next freeze where I live?', 'For the coming nights use a forecast, not a frost date: type your ZIP at <a href="https://www.weather.gov/" rel="noopener">weather.gov</a> and look for lows of 36°F or below and for frost advisories or freeze warnings.'],
  ];
  const legend = `<ul class="key">${map.classes.map((c) => `<li><i class="${c.id}"></i>${esc(c.label)}</li>`).join('')}</ul>`;
  const keyCss = `<style>.key{list-style:none;padding:0;margin:6px 0 12px;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px}.key li{display:flex;align-items:center;gap:6px}.key i{width:16px;height:16px;border-radius:3px;border:1px solid var(--line)}${map.classes.map((c) => `.key .${c.id}{background:${c.l}}`).join('')}@media (prefers-color-scheme:dark){${map.classes.map((c) => `.key .${c.id}{background:${c.k}}`).join('')}}.states td,.states th{padding:7px 5px}.tool input.wide{width:100%;letter-spacing:0}.tool form>div{flex:1 1 220px;max-width:22em}</style>`;
  const body = `${keyCss}${crumbs(trail)}
<h1>Last frost date ${Y} by state and city, with a US map</h1>
<p class="lead">The exact night of your last frost in ${Y} cannot be known yet. The odds can. Type your city or ZIP code to get two dates to plan with: the typical one, and a safer one that only 1 year in 10 goes past. Or go to the <a href="#states">dates for every state</a>.</p>
<div class="tool" data-tool="zip" data-cities="1" data-spring-year="${Y}">
<form data-zip-form novalidate><div><label for="zip">ZIP code or city</label><input class="wide" id="zip" name="zip" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="60" placeholder="e.g. 80202 or Portland, OR" required></div><button class="btn" type="submit">Show my ${Y} dates</button></form>
<div id="out" aria-live="polite"></div>
<noscript><p class="note">The lookup needs JavaScript. Every city also has its own page: <a href="/frost-dates/">frost dates by state</a>.</p></noscript>
</div>
<h2>Last frost map</h2>
<img class="map" src="/assets/last-frost-map.svg" width="${map.w}" height="${map.h}" alt="Map of the lower 48 states colored by typical last frost date: before March along the Gulf Coast and in lowland California, March across the South, April in the middle of the country, and mid-May or later in the northern Rockies and the far north.">
${legend}
<p class="cap">Typical (median) last 32°F night, from NOAA's ${F.PERIOD} normals. Each square is about ${Math.round(CELL * 0.621371)} miles wide and shows the middle value of up to five nearby stations, so a valley or a hilltop can differ from its square. State lines are approximate. Alaska and Hawaii are in the table.</p>
<h2>How spring ${Y} moves across the country</h2>
<p>On ${F.fmtDay(apr15.t)}, the typical last frost is already past at ${apr15.typical}% of US stations, but the safer date is past at only ${apr15.safe}%. That gap is why tomatoes planted on the typical date need a cover ready: see <a href="/when-to-plant-tomatoes/">when to plant tomatoes</a>.</p>
<div class="tw"><table><thead><tr><th scope="col">By this date in ${Y}</th><th scope="col">Typical last<br>frost is past</th><th scope="col">Safer date<br>is past</th></tr></thead><tbody>${rows.rows.map((r) => `<tr><th scope="row">${F.fmtDay(r.t)}</th><td>${r.typical}% of stations</td><td>${r.safe}%</td></tr>`).join('')}</tbody></table></div>
<p class="cap">Share of the ${n(rows.count)} NOAA stations in the 50 states and DC where 32°F comes in at least half of years and dates are published. It counts stations, not land or people.</p>
<h2 id="states">Last frost dates ${Y} by state</h2>
<p>Pick a state for its cities. The range matters more than the middle: in ${esc(wide.s.name)} the typical date runs from ${short(wide.r.from)} at low stations to ${short(wide.r.to)} at high ones.</p>
${stateTable(d)}
<h2>What can be known about spring ${Y}</h2>
<ul class="list"><li><b>Now: the odds.</b> NOAA's freeze records for ${F.PERIOD} say how often frost came after each date. They are the same for ${Y} as for any year in this decade, because NOAA updates them every 10 years. <a href="/guides/frost-date-probabilities/">How to read them</a>.</li>
<li><b>Some months ahead: a lean, not a date.</b> NOAA's seasonal outlook says whether a region's three-month average is likelier to be warm or cool. It does not predict single nights.</li>
<li><b>In the last week or so: the forecast.</b> Check the low for each night before you set out tender plants, and keep <a href="/guides/how-to-protect-plants-from-frost/">a cover ready</a>.</li></ul>
${look ? `<h3>NOAA's outlook for spring ${Y}, issued ${look.issued}</h3>
${look.html}
<p>We do not move any date on this site for it. A warm three-month average still leaves room for one freezing night, and a cool one does not guarantee a late frost. Source: <a href="${look.url}" rel="noopener">NOAA Climate Prediction Center discussion</a>; NOAA's next update is due ${look.next}.</p>` : ''}
${faqHtml(faq)}
<h2>Next</h2>
${cards([['/guides/when-to-start-seeds-indoors/', 'When to start seeds indoors', 'Count back from your last frost, crop by crop'], ['/guides/what-to-plant-in-january-and-february/', 'What to plant in January and February', 'Indoors and out, by your last frost date'], ['/guides/last-frost-date/', 'How a last frost date is worked out', 'And why frost date charts disagree'], ['/guides/how-to-protect-plants-from-frost/', 'When to cover plants for frost', 'The temperatures each crop can take'], ['/frost-dates/', 'Frost dates by state', `${n(d.cities.length)} city pages with odds and a calendar`]])}`;
  const dataset = {
    '@type': 'Dataset', name: `Typical and 1-in-10 last spring frost dates by US state (NOAA ${F.PERIOD} normals)`,
    description: `Median and 10 percent probability last 32 °F dates by state and the share of US stations past them by date in spring ${Y}, derived from ${rows.count} stations in the NOAA NCEI U.S. Climate Normals ${F.PERIOD}.`,
    temporalCoverage: '1991/2020', isBasedOn: d.source.normalsUrl, url: SITE.url + path,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    spatialCoverage: { '@type': 'Place', name: 'United States' },
  };
  return { path, title, description, published: UPDATED.lastFrost, html: page({ path, title, description, body, nav: path, tool: true, jsonld: [crumbLd([['/', 'Home'], [path, `Last frost date ${Y}`]]), faqLd(faq), dataset] }) };
}
