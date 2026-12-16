// Page builders: home (ZIP lookup), state hub, state pages, city pages, method, about, privacy, 404.
import { CHECKED, SITE, SPRING_YEAR } from './config.mjs';
import { cards, crumbLd, crumbs, esc, faqHtml, faqLd, page, slots } from './layout.mjs';
import { nearbyCities } from './data.mjs';
import { CITY_MAX_KM, STATES, ZIP_MAX_KM } from './geo.mjs';
import * as F from './shared/frost.js';
import { CROPS, SOURCE } from './shared/crops.js';
import { FAR_KM, report } from './shared/render.js';

const Y = SPRING_YEAR;
const fitTitle = (...opts) => opts.find((t) => t.length <= 60) || opts[opts.length - 1];
const fitDesc = (...opts) => opts.find((t) => t.length <= 155) || opts[opts.length - 1];
const n = (x) => x.toLocaleString('en-US');

const zipForm = (h = 'Find your frost dates') => `<div class="tool" data-tool="zip" data-spring-year="${Y}">
<form data-zip-form novalidate><div><label for="zip">${esc(h)}: your ZIP code</label><input id="zip" name="zip" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="e.g. 80202" required></div><button class="btn" type="submit">Show frost dates</button></form>
<div id="out" aria-live="polite"></div>
<noscript><p class="note">The ZIP lookup needs JavaScript. Every city also has its own page: <a href="/frost-dates/">frost dates by state</a>.</p></noscript>
</div>`;

/** Median last/first frost as short text for lists, or a word for frost-free places. */
function medians(st) {
  const k = F.kind(st);
  if (k === 'rare') return ['Rare', 'Rare', '—'];
  if (k === 'yearround') return ['Any month', 'Any month', '—'];
  return [F.mdShort(st.lst32[1]), F.mdShort(st.fst32[1]), st.gsl32 ? `${st.gsl32[1]} days` : '—'];
}

function cityTable(cities) {
  return `<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Last frost<br><small>typical</small></th><th scope="col">First frost<br><small>typical</small></th><th scope="col">Growing season<br><small>half of years</small></th></tr></thead><tbody>${cities.map((c) => {
    const [l, f, g] = medians(c.stationRec);
    return `<tr><th scope="row"><a href="${c.path}">${esc(c.name)}</a></th><td>${l}</td><td>${f}</td><td>${g}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

// ---------------------------------------------------------------- city pages
export function cityPage(c, d) {
  const st = c.stationRec, k = F.kind(st);
  const place = `${c.name}, ${c.st}`;
  const fd = F.frostDates(st, Y);
  let title, description, lead;
  if (fd) {
    title = fitTitle(`${place} Last Frost Date ${Y} + Seed Calendar`, `${place} Last Frost Date ${Y}`, `${place} Frost Dates`);
    description = fitDesc(
      `Typical last frost in ${place}: ${F.fmtLong(fd.last[1])} (1 year in 10 after ${F.fmtLong(fd.last[0])}). First fall frost ${F.fmtLong(fd.first[1])}. NOAA odds and a ${Y} seed calendar.`,
      `Last frost in ${place}: ${F.fmtLong(fd.last[1])}, 1 year in 10 after ${F.fmtLong(fd.last[0])}. First frost ${F.fmtLong(fd.first[1])}. NOAA 1991–2020 data.`,
      `${place} frost dates from NOAA 1991–2020 data: last frost ${F.fmtLong(fd.last[1])}, first frost ${F.fmtLong(fd.first[1])}.`,
    );
    lead = k === 'every'
      ? `The typical last spring frost in ${esc(c.name)} is <b>${F.fmtLong(fd.last[1])}</b>, and the first fall frost <b>${F.fmtLong(fd.first[1])}</b>. Below are the odds on either side of those dates and a seed-starting calendar for spring ${Y}.`
      : `Frost does not come every year in ${esc(c.name)}: a 32°F night happened ${F.chanceText(st.occ32)}. In those years the typical last frost is <b>${F.fmtLong(fd.last[1])}</b> and the first <b>${F.fmtLong(fd.first[1])}</b>. The odds and a seed calendar for spring ${Y} are below.`;
  } else {
    title = fitTitle(`Does It Frost in ${place}? Frost Odds`, `${place} Frost Odds`);
    description = fitDesc(
      `Frost is rare in ${place}: 32°F happened ${F.chanceText(st.occ32)} at the nearest NOAA station (1991–2020). What that means for planting.`,
      `Frost is rare in ${place}: 32°F ${F.chanceText(st.occ32)} (NOAA 1991–2020 normals).`,
    );
    lead = `Frost is rare in ${esc(c.name)}. Here is how rare, from NOAA's 1991–2020 records at the nearest station.`;
  }
  const trail = [['/', 'Home'], ['/frost-dates/', 'Frost dates'], [`/frost-dates/${d.stateOf(c.st).slug}/`, c.stateName], [null, c.name]];
  const near = nearbyCities(c, d.cities, 6);
  const tomato = fd ? F.calendar(st, Y, CROPS.filter((x) => x.name === 'Tomato'), 'p50')[0] : null;
  const faq = fd ? [
    [`When is the last frost in ${place}?`, `The typical (median) last 32°F night is ${F.fmtLong(fd.last[1])}. One year in 10 it comes after ${F.fmtLong(fd.last[0])}, and one year in 10 before ${F.fmtLong(fd.last[2])}. These odds come from NOAA's 1991–2020 climate normals for ${esc(st.name)} (${esc(st.id)}), ${c.km} km from the city center.`],
    [`When is the first frost in ${place}?`, `The typical first 32°F night in fall is ${F.fmtLong(fd.first[1])}. One year in 10 it comes before ${F.fmtLong(fd.first[0])}, and one year in 10 after ${F.fmtLong(fd.first[2])}.`],
    [`When should I plant tomatoes in ${place}?`, `Counting from the typical last frost, set tomato plants out ${F.span(tomato.out)}, ${Y}, and start the seeds indoors ${F.span(tomato.indoor)}. That follows the University of New Hampshire Extension timing: 6 to 8 weeks from seed to transplant, set out 1 to 2 weeks after the last frost. For a safer plan, count from ${F.fmtLong(fd.last[0])} instead.`],
    ...(fd.season ? [[`How long is the growing season in ${place}?`, `The freeze-free season (from the last 32°F night in spring to the first in fall) lasts at least ${fd.season[1]} days in half of years and at least ${fd.season[2]} days in 9 years out of 10.`]] : []),
  ] : [
    [`Does it frost in ${place}?`, `Rarely. At ${esc(st.name)} (${esc(st.id)}), ${c.km} km from the city center, the temperature fell to 32°F or lower ${F.chanceText(st.occ32)} in NOAA's 1991–2020 records. Low spots away from the coast or the city can be colder.`],
    [`Is there a last frost date for ${place}?`, `NOAA publishes frost dates only where 32°F happens in at least 1 year in 10, and here it does not. Plant by season and soil warmth rather than a frost date; your local Cooperative Extension office has local planting dates.`],
  ];
  const also = c.also.length ? `<p class="small muted">The same station is used for ${esc(c.also.join(', '))}${c.also.length >= 8 ? ' and other nearby towns' : ''}.</p>` : '';
  const body = `${crumbs(trail)}
<h1>${fd ? `Frost dates for ${esc(place)}` : `Frost in ${esc(place)}: rare`}</h1>
<p class="lead">${lead}</p>
${report(st, { springYear: Y, km: c.km, label: `${c.name} city center`, h: 'h2' })}
${also}
${fd ? slots(['seedKit', 'indoorGarden']) : ''}
<h2>${fd ? 'Use these dates' : 'More'}</h2>
<ul class="list">
${fd ? `<li><a href="/guides/frost-date-probabilities/">What "1 year in 10" means</a>, and which date to plan around.</li>
<li><a href="/guides/how-to-protect-plants-from-frost/">How to protect plants</a> when a late frost is forecast.</li>` : `<li><a href="/guides/frost-vs-freeze/">Frost vs freeze</a>: why plants can frost above 32°F.</li>`}
<li>Another address? <a href="/">Look up any ZIP code</a>.</li>
</ul>
${faqHtml(faq)}
<h2>Frost dates near ${esc(c.name)}</h2>
${cityTable(near.map((x) => x.c))}
<p><a href="/frost-dates/${d.stateOf(c.st).slug}/">All ${esc(c.stateName)} cities</a></p>`;
  const dataset = {
    '@type': 'Dataset', name: `Frost date probabilities for ${place} (${st.name}, NOAA 1991–2020 normals)`,
    description: `Spring last-frost and fall first-frost dates at 10, 50 and 90 percent probability for 36, 32 and 28 °F, and freeze-free season length, for NOAA station ${st.id}, from the NOAA NCEI U.S. Climate Normals 1991–2020.`,
    temporalCoverage: '1991/2020', isBasedOn: d.source.normalsUrl,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    spatialCoverage: { '@type': 'Place', name: place, geo: { '@type': 'GeoCoordinates', latitude: st.lat, longitude: st.lon } },
    variableMeasured: ['Last spring freeze date', 'First fall freeze date', 'Freeze-free season length'],
  };
  return {
    path: c.path, title, description,
    html: page({ path: c.path, title, description, body, nav: '/frost-dates/', jsonld: [crumbLd(trail), faqLd(faq), dataset] }),
  };
}

// ---------------------------------------------------------------- state pages
function stateRange(s) {
  const withDates = s.stations.filter((x) => F.hasDates(x) && F.kind(x) === 'every');
  if (!withDates.length) return null;
  const idx = (md) => { const p = F.parseMD(md); return ((p.m + 4) % 12) * 31 + p.d; };
  const sorted = [...withDates].sort((a, b) => idx(a.lst32[1]) - idx(b.lst32[1]));
  return { early: sorted[0], late: sorted[sorted.length - 1], count: withDates.length };
}

export function statePage(s) {
  const r = stateRange(s);
  const rare = s.stations.filter((x) => F.kind(x) === 'rare').length;
  const yr = s.stations.filter((x) => F.kind(x) === 'yearround').length;
  const title = fitTitle(`${s.name} Frost Dates by City: Last and First Frost`, `${s.name} Frost Dates by City`);
  const description = fitDesc(
    `Last and first frost dates for ${s.cities.length} ${s.name} cities, with the odds, from ${n(s.stations.length)} NOAA stations (1991–2020). Seed calendar for each city.`,
    `Frost dates for ${s.cities.length} ${s.name} cities from NOAA 1991–2020 records, with a seed calendar for each.`,
  );
  const trail = [['/', 'Home'], ['/frost-dates/', 'Frost dates'], [null, s.name]];
  const rangeText = r ? `<p>Across the ${n(r.count)} ${esc(s.name)} stations where frost comes every year, the typical last spring frost runs from <b>${F.mdLong(r.early.lst32[1])}</b> at ${esc(r.early.name)} to <b>${F.mdLong(r.late.lst32[1])}</b> at ${esc(r.late.name)} (${n(Math.round(r.late.elev * 3.28084))} ft). Height and distance from the coast make most of that difference.</p>` : '';
  const extra = [rare ? `${rare} station${rare > 1 ? 's' : ''} where frost is rare` : '', yr ? `${yr} station${yr > 1 ? 's' : ''} where frost is possible in any month` : ''].filter(Boolean).join(' and ');
  const body = `${crumbs(trail)}
<h1>Frost dates in ${esc(s.name)}</h1>
<p class="lead">${s.cities.length ? `Typical last and first frost dates for ${s.cities.length} ${esc(s.name)} cities.` : `No ${esc(s.name)} city has its own page yet; use the ZIP lookup.`} Each city page has the odds, the weather station behind them and a seed calendar for spring ${Y}.</p>
${zipForm(`Not listed? Look up any ${s.name} ZIP`)}
${rangeText}
${s.cities.length ? `<h2>${esc(s.name)} cities</h2>${cityTable(s.cities)}` : ''}
<p class="src">${n(s.stations.length)} NOAA stations in ${esc(s.name)} have usable frost records for ${F.PERIOD}${extra ? `, including ${extra}` : ''}. City pages use the station nearest the city center (within ${CITY_MAX_KM} km), or one up to 10 km farther with a longer record at nearly the same height. <a href="/how-we-get-the-dates/">How we pick stations</a>.</p>`;
  return { path: s.path, title, description, html: page({ path: s.path, title, description, body, nav: '/frost-dates/', tool: true, jsonld: [crumbLd(trail)] }) };
}

export function statesHub(states) {
  const path = '/frost-dates/';
  const title = 'Frost Dates by State: Last and First Frost by City';
  const description = 'Last and first frost dates for US cities, state by state, from NOAA 1991–2020 climate normals, with the odds and a seed-starting calendar.';
  const body = `<h1>Frost dates by state</h1>
<p class="lead">Pick a state to see its cities' typical last spring frost and first fall frost, or look up a ZIP code.</p>
${zipForm()}
${cards(states.filter((s) => s.cities.length).map((s) => [s.path, s.name, `${s.cities.length} cit${s.cities.length === 1 ? 'y' : 'ies'}, ${n(s.stations.length)} stations`]))}`;
  return { path, title, description, html: page({ path, title, description, body, nav: path, tool: true, jsonld: [crumbLd([['/', 'Home'], [path, 'Frost dates']])] }) };
}

// ---------------------------------------------------------------- home
export function homePage(d, guides) {
  const path = '/';
  const title = 'Frost Dates by ZIP Code: Last Frost Odds + Seed Calendar';
  const description = 'Type a ZIP code to get your last and first frost dates with the real odds from NOAA 1991–2020 records, plus a seed-starting calendar for spring.';
  const big = [...d.cities].sort((a, b) => b.pop - a.pop).slice(0, 24).sort((a, b) => a.name.localeCompare(b.name));
  const faq = [
    ['What is a last frost date?', 'The date of the last night in spring when the low reaches 32°F. It changes every year, so NOAA gives it as odds: a typical (median) date, a late date that only 1 year in 10 goes past, and an early one. Gardeners use it to time seed starting and planting out. <a href="/guides/last-frost-date/">More on last frost dates</a>.'],
    ['Where do these frost dates come from?', `From NOAA's National Centers for Environmental Information (NCEI): the U.S. Climate Normals for ${F.PERIOD}, which give freeze-date odds for ${n(d.stations.length)} weather stations we can use. Your ZIP code is matched to a nearby station, and the page always names the station and its distance. <a href="/how-we-get-the-dates/">How we get the dates</a>.`],
    ['Which date should I plant by?', 'Hardy crops such as peas, lettuce and broccoli can go out before the typical date. Tender crops such as tomatoes and peppers go out after it; to be safer, wait for the "1 year in 10" date. Every result has a calendar for both.'],
    ['Is this the same as my planting zone?', `No. USDA hardiness zones are about the coldest winter night, which tells you which perennials survive. Frost dates are about spring and fall timing. <a href="/guides/what-planting-zone-am-i-in/">Zones vs frost dates</a>.`],
  ];
  const body = `<h1>Frost dates by ZIP code</h1>
<p class="lead">Your last spring frost and first fall frost, with the odds on either side, from NOAA's 1991–2020 records. Then a seed-starting calendar for spring ${Y}.</p>
${zipForm()}
<p class="small muted">Covers ${n(Object.keys(d.zips).length)} ZIP codes in the 50 states and DC, matched to ${n(d.stations.length)} NOAA weather stations. Nothing you type leaves your browser except the first three digits, which pick the data file to load.</p>
<h2>Why odds, not one date</h2>
<p>A single "last frost date" hides how much it moves. In Denver, for example, the typical last frost is ${F.mdLong(d.cities.find((c) => c.name === 'Denver')?.stationRec.lst32[1] || '05-01')}, but 1 year in 10 it is after ${F.mdLong(d.cities.find((c) => c.name === 'Denver')?.stationRec.lst32[0] || '05-01')}. Every result here shows the typical date and the late and early years, so you can choose how much risk to take. <a href="/guides/frost-date-probabilities/">What the odds mean</a>.</p>
<h2>Big cities</h2>
${cityTable(big)}
<p><a href="/frost-dates/">All ${n(d.cities.length)} cities, by state</a></p>
<h2>Guides</h2>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || '']))}
${faqHtml(faq)}`;
  const site = { '@type': 'WebSite', name: SITE.name, url: SITE.url + '/' };
  return { path, title, description, html: page({ path, title, description, body, nav: '/', tool: true, jsonld: [site, faqLd(faq)] }) };
}

// ---------------------------------------------------------------- method, about, privacy, 404
export function methodPage(d) {
  const path = '/how-we-get-the-dates/';
  const title = 'How We Get the Frost Dates: NOAA 1991–2020 Normals';
  const description = 'Where every frost date on this site comes from: NOAA NCEI 1991–2020 climate normals, how ZIP codes are matched to stations, and what we leave out.';
  const s = d.source;
  const c = s.counts;
  const body = `<h1>How we get the frost dates</h1>
<p class="lead">Every date on this site comes from one public source, NOAA's U.S. Climate Normals for ${F.PERIOD}. We do not estimate or adjust any frost date, and nothing is copied from other sites.</p>
<h2>The source</h2>
<p><a href="${esc(s.normalsUrl)}" rel="noopener">${esc(s.normals)}</a>, published by NOAA's National Centers for Environmental Information (NCEI). We downloaded the by-station archive (<code>${esc(s.normalsFile)}</code>) on ${esc(s.downloaded)}. It holds ${n(c.stationFiles)} station files; ${n(c.stations)} of them, in the 50 states and DC, have freeze records good enough to use.</p>
<p>For each station NCEI publishes, at 36°F, 32°F and 28°F:</p>
<ul class="list"><li><b>Last spring freeze</b> dates at 10% to 90% probability. NCEI's method defines these as the chance that the last spring freeze happens on or after the date. So the 10% date is the late one: only 1 year in 10 has a freeze after it.</li>
<li><b>First fall freeze</b> dates: the chance that the first fall freeze happens on or before the date. The 10% date is the early one.</li>
<li><b>Freeze-free season length</b>: the chance the season is at least that many days.</li>
<li><b>Yearly chance</b> of reaching each temperature at least once.</li></ul>
<p>NCEI builds these from daily low temperatures, gaps filled from nearby stations, then 10,000 simulated years per station so the odds are smooth. Its methodology notes say the dates are conditional where a freeze does not happen every year: they describe the years that have one. Our pages say so wherever that applies.</p>
<h2>What we leave out</h2>
<ul class="list"><li>Stations outside the 50 states and DC.</li>
<li>Records NCEI marks as "estimated" (E) or "provisional" (P). We keep only "standard" (S, 24 or more years) and "representative" (R, 10 or more years), and every page shows how many years are behind its numbers.</li>
<li>Stations with missing or out-of-order dates.</li></ul>
<p>Two special cases come straight from NCEI's flags. Where 32°F happens in fewer than 1 year in 10, NCEI publishes no dates; we say "frost is rare" and give the yearly chance (${n(c.rare)} stations). Where frost is possible in any month (flag V, mostly high mountains and Alaska), we say so and give no dates (${n(c.yearround)} stations).</p>
<h2>Matching ZIP codes and cities to stations</h2>
<p>ZIP codes use the Census Bureau's ZIP Code Tabulation Areas, 2024 Gazetteer, with each area's center point (public domain). Cities use incorporated places with 15,000 or more people in the Census Bureau's 2024 population estimates. Each point gets the nearest station, unless a station no more than 10 km farther, at nearly the same height (within 150 m), has a longer record; then that one is used. A city page is made only when that station is within ${CITY_MAX_KM} km. If two cities share a station, the larger one gets the page and the page lists the others.</p>
<p>A big ZIP code's center point can be far from where people live: ZIP 99701 (Fairbanks, Alaska) has its Census center near Wiseman, 270 km north. So for ZIP codes covering more than 300 square miles, or whose center is more than ${FAR_KM} km from a station (${n(c.zipsChoice)} of ${n(c.zips)}), the lookup gives no single answer. It lists the towns inside or touching the ZIP (from the Census Bureau's 2020 ZIP-to-place relationship file), each with its own station, plus nearby city pages, and you pick. Any result more than ${FAR_KM} km from its station carries a warning. For ${n(c.zipsNoStation)} ZIP codes (mostly remote Alaska) no station with frost records is within ${ZIP_MAX_KM} km, and the lookup says so instead of showing dates.</p>
<h2>Limits</h2>
<ul class="list"><li>These are 30-year odds, not a forecast. A warm or cold spring moves the real date. Watch the forecast before planting tender crops.</li>
<li>Frost depends on the spot: valleys and low ground collect cold air, cities stay warmer, and slopes and big water bodies stay milder. A station a few miles away can differ from your yard.</li>
<li>Springs since 2020 are not in these normals. NOAA updates the normals every 10 years; we do not adjust its numbers.</li></ul>
<h2>The seed-starting calendar</h2>
<p>Crop timings come from one extension publication: <a href="${SOURCE.url}" rel="noopener">${esc(SOURCE.name)}</a>, read ${SOURCE.read}. It gives weeks from seed to transplant and when each crop is safe to set out relative to the last frost. We apply those weeks to the station's median last frost date (and, for the safer plan, the 10% date). Crops the chart times by soil temperature get no date.</p>
<h2>What we do not use</h2>
<p>We do not reproduce the USDA Plant Hardiness Zone Map; for zones, use <a href="https://planthardiness.ars.usda.gov/" rel="noopener">USDA's official map</a>.</p>
<p class="small muted">Last checked ${CHECKED}. Corrections: <a href="mailto:${SITE.contact}">${SITE.contact}</a>.</p>`;
  const dataset = {
    '@type': 'Dataset', name: 'US frost date probabilities by station (derived from NOAA NCEI U.S. Climate Normals 1991–2020)',
    description: `Spring last-freeze and fall first-freeze dates at 10, 50 and 90 percent probability for 36, 32 and 28 °F, freeze-free season length and yearly freeze chance for ${c.stations} US weather stations, with ZIP code and city matching.`,
    temporalCoverage: '1991/2020', isBasedOn: s.normalsUrl, url: SITE.url + path,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    spatialCoverage: { '@type': 'Place', name: 'United States' },
  };
  return { path, title, description, html: page({ path, title, description, body, nav: path, jsonld: [dataset] }) };
}

export function aboutPage() {
  const path = '/about/';
  const title = `About ${SITE.name}`;
  const description = `${SITE.name} gives US frost dates with their odds, from NOAA's 1991–2020 records, and a seed calendar for each city. Who makes it and how it is funded.`;
  const body = `<h1>About ${esc(SITE.name)}</h1>
<p class="lead">A free, fast way to see your frost dates with the odds, not just one date.</p>
<p>${esc(SITE.name)} is made by ${esc(SITE.owner)}, a small software studio. We built it because most frost-date tools show one date per ZIP code, and gardeners lose plants in the years the frost comes late. NOAA already publishes the odds; this site makes them easy to read and turns them into a planting calendar.</p>
<p>Every date comes from NOAA's 1991–2020 climate normals, and every page names the weather station it uses. <a href="/how-we-get-the-dates/">How we get the dates</a>.</p>
<h2>Money</h2>
<p>The site is free. Some pages have a plain link to an Amazon search for a product type (seed-starting kits, frost cloth, indoor gardens). Today those links carry no affiliate tag and earn nothing. If that changes, the line under each link will say so.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a></p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function privacyPage() {
  const path = '/privacy/';
  const title = `Privacy: What ${SITE.name} Collects`;
  const description = `${SITE.name} has no accounts. The ZIP code you type stays in your browser. This page lists what is and is not collected, including Google Analytics.`;
  const body = `<h1>Privacy</h1>
<p class="lead">No accounts and no sign-up.</p>
<h2>The ZIP lookup</h2>
<p>The ZIP code you type is looked up in your own browser. To do that, the page downloads one data file named after the first three digits of the ZIP (for example <code>/data/zip/802.json</code>), so our host's logs see those three digits, the same for thousands of addresses. The full ZIP is not sent to us. It is kept in the page address after a <code>#</code> so you can bookmark it; browsers do not send that part to servers, and Google Analytics does not record it.</p>
<h2>What we receive</h2>
<p>The company that hosts these pages receives standard request logs (IP address, browser type, the page asked for). We do not combine them with anything else.</p>
<p>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. Ad features and Google signals are off, and we don't sell data. In the EU, UK and Switzerland it runs without analytics cookies. Outside those places Google Analytics may set its own cookies.</p>
<h2>Links</h2>
<p>Product links go to Amazon search results, which have their own privacy policy. Today they carry no affiliate tag.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a>. Last updated ${CHECKED}.</p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function notFoundPage() {
  const path = '/404.html';
  const title = `Page Not Found | ${SITE.name}`;
  const description = 'That page does not exist. Look up frost dates by ZIP code or browse cities by state.';
  const body = `<h1>That page is not here</h1>
<p class="lead">Try one of these instead.</p>
${cards([['/', 'ZIP lookup', 'Frost dates for any ZIP code'], ['/frost-dates/', 'By state', 'Every city with its own page'], ['/guides/', 'Guides', 'Frost odds, seed starting, frost protection']])}`;
  return { path, title, description, html: page({ path, title, description, body, noindex: true }) };
}

export { STATES };
