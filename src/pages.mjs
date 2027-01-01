// Page builders: home (ZIP lookup), state hub, state pages, city pages, method, about, privacy, 404.
import { CHECKED, SITE, SPRING_YEAR, UPDATED } from './config.mjs';
import { cards, crumbLd, crumbs, esc, faqHtml, faqLd, page, slots } from './layout.mjs';
import { tomatoLink } from './tomatoes.mjs';
import { stateRow } from './last-frost.mjs';
import { nearbyCities, stationsAround } from './data.mjs';
import { CITY_MAX_KM, STATES, ZIP_MAX_KM } from './geo.mjs';
import * as F from './shared/frost.js';
import { CROPS, SOURCE } from './shared/crops.js';
import { FAR_KM, answer, cautions, ft, kmMi, oddsTable, seedCalendar, stationLine, yearLine } from './shared/render.js';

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
  if (k === 'occasional') return [`${F.mdShort(st.lst32[1])} <small>if any</small>`, `${F.mdShort(st.fst32[1])} <small>if any</small>`, 'Most years no frost'];
  return [F.mdShort(st.lst32[1]), F.mdShort(st.fst32[1]), st.gsl32 ? (st.gsl32[1] >= 365 ? 'All year' : `${st.gsl32[1]} days`) : '—'];
}

/** The safer date (only 1 year in 10 goes past it) under the typical one, where frost is a normal part of the year. */
const safer = (st) => (['every', 'most'].includes(F.kind(st)) ? `<br><small>safer ${F.mdShort(st.lst32[0])}</small>` : '');

/** homeSt: the page's own state; cities elsewhere (or all, on the home page) get their state after the name. */
function cityTable(cities, homeSt) {
  return `<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Last frost<br><small>typical</small></th><th scope="col">First frost<br><small>typical</small></th><th scope="col">Growing season<br><small>half of years</small></th></tr></thead><tbody>${cities.map((c) => {
    const [l, f, g] = medians(c.stationRec);
    return `<tr><th scope="row"><a href="${c.path}">${esc(c.name)}${c.st === homeSt ? '' : `, ${c.st}`}</a></th><td>${l}${safer(c.stationRec)}</td><td>${f}</td><td>${g}</td></tr>`;
  }).join('')}</tbody></table></div>${cities.some((c) => safer(c.stationRec)) ? '\n<p class="cap">"Safer" is the date only 1 year in 10 has a frost after.</p>' : ''}`;
}

// ---------------------------------------------------------------- city pages
const seasonIdx = (md) => F.springDate(md, 2027).getTime() / 86400000;
const last50 = (st) => seasonIdx(st.lst32[1]);

/**
 * What the weather stations around the city show: a table of other NOAA stations within 40 km, how far
 * apart their typical dates are, and where the city stands in its state. All from data/stations.json.
 */
function aroundSection(c, d) {
  const st = c.stationRec, k = F.kind(st);
  const all = stationsAround(c, d).filter((x) => F.kind(x.st) !== 'yearround');
  const dated = all.filter((x) => F.kind(x.st) === 'every' || (k === 'most' && F.kind(x.st) === 'most'));
  const byDate = [...dated].sort((a, b) => last50(a.st) - last50(b.st));
  const pick = new Map();
  for (const x of [byDate[0], byDate[byDate.length - 1], ...all]) if (x && pick.size < 6) pick.set(x.st.id, x);
  const rows = [...pick.values()].sort((a, b) => a.km - b.km);
  const name = esc(c.name);
  const bits = [];
  if (k === 'every' || k === 'most') {
    const group = [{ st, km: c.km }, ...dated].sort((a, b) => last50(a.st) - last50(b.st));
    const a = group[0], z = group[group.length - 1], gap = last50(z.st) - last50(a.st);
    if (group.length >= 2) {
      const spot = (x) => `${esc(x.st.name)} (${ft(x.st.elev)} ft)`;
      const up = Math.round((z.st.elev - a.st.elev) * 3.28084);
      const why = up >= 500 ? ` The later station sits ${up.toLocaleString('en-US')} ft higher.` : up <= -500 ? ` The later station is ${Math.abs(up).toLocaleString('en-US')} ft lower, a sign of cold air settling in low ground.` : '';
      bits.push(gap >= 4
        ? `Within 25 miles (40 km) of ${name}, the typical last frost runs from <b>${F.mdLong(a.st.lst32[1])}</b> at ${spot(a)} to <b>${F.mdLong(z.st.lst32[1])}</b> at ${spot(z)}: ${gap} days apart.${why}`
        : `The ${group.length} NOAA stations within 25 miles (40 km) of ${name} agree closely: their typical last frosts are all within ${Math.max(1, gap)} day${gap > 1 ? 's' : ''} of each other.`);
    }
    const peers = k !== 'every' ? [] : d.stateOf(c.st).cities.filter((x) => F.kind(x.stationRec) === 'every');
    if (peers.length >= 5) {
      const earlier = peers.filter((x) => last50(x.stationRec) < last50(st)).length;
      const later = peers.filter((x) => last50(x.stationRec) > last50(st)).length;
      bits.push(earlier === 0 || later === 0
        ? `No other ${esc(c.stateName)} city on this site has ${earlier === 0 ? 'an earlier' : 'a later'} typical last frost.`
        : `Of the other ${peers.length - 1} ${esc(c.stateName)} cities here with frost every year, ${earlier} ${earlier === 1 ? 'has' : 'have'} an earlier typical last frost than ${name} and ${later} ${later === 1 ? 'has' : 'have'} a later one.`);
    }
  }
  if (k !== 'every') {
    if (k === 'rare' && all.length && all.every((x) => F.kind(x.st) === 'rare')) {
      return `<h2>How frost varies around ${name}</h2>\n<p>It does not: none of the ${all.length} other NOAA stations within 25 miles (40 km) of ${name} has frost often enough for NOAA to publish dates either. The highest of them sits at ${ft(Math.max(...all.map((x) => x.st.elev)))} ft.</p>`;
    }
    const byOcc = [...all].sort((a, b) => b.st.occ32 - a.st.occ32), worst = byOcc[0], mild = byOcc[byOcc.length - 1];
    const at = (x) => `at ${esc(x.st.name)} (${ft(x.st.elev)} ft, ${kmMi(x.km)} from the city center) it happened ${F.chanceText(x.st.occ32)}`;
    const more = worst && worst.st.occ32 >= st.occ32 + 20, less = mild && mild.st.occ32 <= st.occ32 - 20;
    if (more || less) bits.push(`Frost is patchy here. At the station used for this page a 32°F night happened ${F.chanceText(st.occ32)}; ${[more ? at(worst) : '', less ? at(mild) : ''].filter(Boolean).join(', and ')}.`);
    else if (worst && k !== 'most') bits.push(`The other NOAA stations within 25 miles (40 km) of ${name} have frost about as often as this one.`);
  }
  if (!bits.length && !rows.length) return '';
  const showOcc = k !== 'every';
  const table = rows.length ? `<div class="tw"><table class="near"><thead><tr><th scope="col">Station</th><th scope="col">Height</th>${showOcc ? '<th scope="col">Years with<br>32°F</th>' : ''}<th scope="col">Last frost<br><small>typical</small></th><th scope="col">First frost<br><small>typical</small></th></tr></thead><tbody>${rows.map(({ st: s, km: far }) => {
    const [l, f] = medians(s);
    const diff = k === 'every' && F.kind(s) === 'every' ? last50(s) - last50(st) : null;
    const note = diff == null ? '' : `<br><small>${diff === 0 ? 'same day' : `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} ${diff > 0 ? 'later' : 'earlier'}`}</small>`;
    return `<tr><th scope="row">${esc(s.name)}<br><small>${kmMi(far)} away</small></th><td>${ft(s.elev)} ft</td>${showOcc ? `<td>${s.occ32 >= 99.5 ? 'all' : `${Math.round(s.occ32)}%`}</td>` : ''}<td>${l}${note}</td><td>${f}</td></tr>`;
  }).join('')}</tbody></table></div>
<p class="cap">Other NOAA stations within 25 miles (40 km) of the city center, 1991–2020${all.length > rows.length ? ` (${rows.length} of ${all.length})` : ''}. If your garden is closer to one of these in place and height, use its date.</p>` : '';
  return `<h2>How frost varies around ${name}</h2>
${bits.length ? `<p>${bits.join(' ')}</p>` : ''}
${table}`;
}

const MOTHERS_DAY = F.mothersDay(Y);
/** "Is it safe by Mother's Day?", only where that is a real question (the late-year date is April 10 or after). */
function mothersDayFaq(c, st, fd) {
  if (F.kind(st) !== 'every' || seasonIdx(st.lst32[0]) < seasonIdx('04-10')) return [];
  const a = {
    under1: `In most years, yes. By then a 32°F night still comes in 1 year in 10 or fewer (the 1-in-10 date is ${F.fmtLong(fd.last[0])}). Nights in the 30s can still hurt peppers and basil, so check the forecast.`,
    '1to5': `It is a gamble. Half of years have had their last frost by ${F.fmtLong(fd.last[1])}, but the 1-in-10 late date is ${F.fmtLong(fd.last[0])}, after Mother's Day. Have covers ready, or wait.`,
    '5to9': `No. In more than half of years ${c.name} still has a 32°F night after that date; the typical last frost is ${F.fmtLong(fd.last[1])}.`,
    over9: `No. In at least 9 years out of 10 there is another 32°F night after that date; the typical last frost is ${F.fmtLong(fd.last[1])}.`,
  }[F.chanceAfter(st, MOTHERS_DAY, Y)];
  return [[`Can I plant tomatoes by Mother's Day in ${c.name}?`, `Mother's Day ${Y} is ${F.fmtLong(MOTHERS_DAY)}. ${esc(a)}`]];
}

export function cityPage(c, d) {
  const st = c.stationRec, k = F.kind(st);
  const place = `${c.name}, ${c.st}`;
  const fd = F.frostDates(st, Y);
  const far = kmMi(c.km);
  let title, description, lead, h1;
  if (fd && k !== 'occasional') {
    h1 = `Last frost date for ${esc(place)}, ${Y}`;
    const on = F.fmt(fd.last[1]);
    title = fitTitle(`${place} Last Frost Date ${Y}: Typically ${on}`, `${place} Last Frost ${Y}: Typically ${on}`, `${place} Last Frost ${Y}: About ${on}`);
    description = fitDesc(
      `Last frost in ${place} for ${Y}: typically ${F.fmtLong(fd.last[1])}, safer ${F.fmtLong(fd.last[0])} (1 year in 10 is later). First frost ${F.fmtLong(fd.first[1])}. Odds from NOAA records.`,
      `Last frost in ${place}: ${F.fmtLong(fd.last[1])}, 1 year in 10 after ${F.fmtLong(fd.last[0])}. First frost ${F.fmtLong(fd.first[1])}. NOAA 1991–2020 data.`,
      `${place} frost dates from NOAA 1991–2020 data: last frost ${F.fmtLong(fd.last[1])}, first frost ${F.fmtLong(fd.first[1])}.`,
    );
    const slip = F.daysBetween(fd.last[1], fd.last[0]);
    lead = k === 'every'
      ? `In half of years ${esc(c.name)} has had its last frost by <b>${F.fmtLong(fd.last[1])}</b>. In 1 year in 10 it drags on past ${F.fmtLong(fd.last[0])}, ${slip} days later. Fall frost typically arrives on <b>${F.fmtLong(fd.first[1])}</b>.`
      : `${esc(c.name)} had a 32°F night ${F.chanceText(st.occ32)}, so ${st.occ32 >= 95 ? 'only a rare winter passes' : 'some winters pass'} without one. When there is frost, the last one typically comes on <b>${F.fmtLong(fd.last[1])}</b>; 1 time in 10 it comes after ${F.fmtLong(fd.last[0])}.`;
  } else if (fd) {
    h1 = `Frost in ${esc(place)}: most years none`;
    title = fitTitle(`Does It Frost in ${place}? Last Frost Odds`, `Does It Frost in ${place}?`, `${place} Frost Odds`);
    description = fitDesc(
      `${place} gets a 32°F night ${F.chanceText(st.occ32)}, mostly between ${F.fmtLong(fd.first[0])} and ${F.fmtLong(fd.last[0])}. NOAA 1991–2020 odds and safe planting dates.`,
      `${place}: 32°F ${F.chanceText(st.occ32)}, mostly ${F.fmt(fd.first[0])} to ${F.fmt(fd.last[0])}. NOAA 1991–2020 odds.`,
    );
    lead = `Most winters pass without a 32°F night in ${esc(c.name)}. When frost does come, it is mostly between ${F.fmtLong(fd.first[0])} and ${F.fmtLong(fd.last[0])}.`;
  } else {
    h1 = `Frost in ${esc(place)}: rare`;
    title = fitTitle(`Does It Frost in ${place}? Frost Odds`, `${place} Frost Odds`);
    description = fitDesc(
      `Frost is rare in ${place}: 32°F happened ${F.chanceText(st.occ32)} at the nearest NOAA station (1991–2020). What that means for planting.`,
      `Frost is rare in ${place}: 32°F ${F.chanceText(st.occ32)} (NOAA 1991–2020 normals).`,
    );
    lead = `Here is how rare, from NOAA's 1991–2020 records at the nearest station, and what the stations around ${esc(c.name)} show.`;
  }
  const trail = [['/', 'Home'], ['/frost-dates/', 'Frost dates'], [`/frost-dates/${d.stateOf(c.st).slug}/`, c.stateName], [null, c.name]];
  const near = nearbyCities(c, d.cities, 6);
  const tomato = fd ? F.calendar(st, Y, CROPS.filter((x) => x.name === 'Tomato'), k === 'occasional' ? 'p10' : 'p50')[0] : null;
  const source = `NOAA's 1991–2020 climate normals for ${esc(st.name)} (${esc(st.id)}), ${far} from the city center`;
  const spanY = ([a, b]) => (a.getUTCFullYear() === b.getUTCFullYear() ? `${F.span([a, b])}, ${b.getUTCFullYear()}` : `${F.fmt(a)}, ${a.getUTCFullYear()} – ${F.fmt(b)}, ${b.getUTCFullYear()}`);
  let faq;
  if (fd && k !== 'occasional') {
    const hard = st.fst28 && fd.first28 ? F.daysBetween(fd.first[1], fd.first28[1]) : null;
    faq = [
      [`When is the last frost date in ${place} for ${Y}?`, `Plan on ${F.fmtYear(fd.last[1])}, the typical (median) last 32°F night. The exact night is not known ahead of time: one year in 10 it comes after ${F.fmtLong(fd.last[0])}, and one year in 10 before ${F.fmtLong(fd.last[2])}. These odds come from ${source}.`],
      [`When is the first frost in ${place}?`, `The typical first 32°F night is ${F.fmtLong(fd.first[1])}; plan for ${F.fmtLong(fd.first[0])} to be ready in an early year (1 in 10).${hard > 0 ? ` A hard freeze (28°F) typically follows about ${hard} day${hard === 1 ? '' : 's'} later, on ${F.fmtLong(fd.first28[1])}${st.occ28 < 99.5 ? ', in years that have one' : ''}.` : ''}`],
      [`When should I plant tomatoes in ${place}?`, `Set plants out ${spanY(tomato.out)}, from seeds started indoors ${spanY(tomato.indoor)}. That counts 1 to 2 weeks after the typical last frost, with 6 to 8 weeks to grow a transplant (University of New Hampshire Extension timing). To play safe, count from ${F.fmtLong(fd.last[0])} instead.`],
      ...mothersDayFaq(c, st, fd),
    ];
  } else if (fd) {
    faq = [
      [`Does it frost in ${place}?`, `Some years. A 32°F night happened ${F.chanceText(st.occ32)}, according to ${source}.`],
      [`When is the last frost in ${place}?`, `In most years there is none. In the years that had a frost, the last one came by ${F.fmtLong(fd.last[1])} half of the time. One time in 10 it came after ${F.fmtLong(fd.last[0])}.`],
      [`When can tomatoes go out after winter in ${place}?`, `A careful window is ${spanY(tomato.out)}: 1 to 2 weeks after ${F.fmtLong(fd.last[0])}, the date few frosts come after. Warm places also grow tomatoes in other months; your local Cooperative Extension office lists them.`],
    ];
  } else {
    faq = [
      [`Does it frost in ${place}?`, `Rarely. At ${esc(st.name)} (${esc(st.id)}), ${far} from the city center, the temperature fell to 32°F or lower ${F.chanceText(st.occ32)} in NOAA's 1991–2020 records. Low spots away from the coast or the city can be colder.`],
      [`Is there a last frost date for ${place}?`, `NOAA publishes frost dates only where 32°F happens in at least 1 year in 10, and here it does not. Plant by season and soil warmth rather than a frost date; your local Cooperative Extension office has local planting dates.`],
    ];
  }
  const also = c.also.length ? `<p class="small muted">The same station is used for ${esc(c.also.join(', '))}${c.also.length >= 8 ? ' and other nearby towns' : ''}, so these dates are theirs too.</p>` : '';
  const body = `${crumbs(trail)}
<h1>${h1}</h1>
<p class="lead">${lead}</p>
${answer(st, Y)}
${yearLine(st, Y, `<a href="/last-frost-date/">Last frost date ${Y} across the US</a>.`)}
${cautions(st, { km: c.km })}
<p class="src">${stationLine(st, { km: c.km, label: `${c.name} city center` })}</p>
${also}
${fd ? `<h2>Frost odds at a glance</h2>${oddsTable(st)}` : ''}
${aroundSection(c, d)}
${seedCalendar(st, Y, 'h2')}
${fd ? slots(k === 'every' ? ['seedKit', 'indoorGarden'] : ['seedKit']) : ''}
${faqHtml(faq)}
${near.length ? `<h2>Frost dates in nearby cities</h2>
${cityTable(near.map((x) => x.c), c.st)}` : '<h2>More</h2>'}
<ul class="list">
<li><a href="/frost-dates/${d.stateOf(c.st).slug}/">All ${esc(c.stateName)} cities</a></li>
${k === 'every' || k === 'most' ? `<li><a href="/last-frost-date/#${d.stateOf(c.st).slug}">Last frost date ${Y} by state</a>: the US map and how ${esc(c.stateName)} compares</li>
` : ''}${fd ? `<li><a href="${tomatoLink(c.st, d.stateOf(c.st).slug)}">When to plant tomatoes</a>${c.st === 'OH' || c.st === 'TX' ? ` in ${esc(c.stateName)}` : ` in ${Y}, by state`}</li>
<li><a href="/guides/frost-date-probabilities/">What "1 year in 10" means</a>, and which date to plan around</li>
<li><a href="/guides/how-to-protect-plants-from-frost/">How to protect plants</a> when a late frost is forecast</li>` : `<li><a href="/guides/frost-vs-freeze/">Frost vs freeze</a>: why plants can frost above 32°F</li>`}
<li>Another address? <a href="/">Look up any ZIP code</a></li>
</ul>`;
  const dataset = {
    '@type': 'Dataset', name: `Frost date probabilities for ${place} (${st.name}, NOAA 1991–2020 normals)`,
    description: `Spring last-frost and fall first-frost dates at 10, 50 and 90 percent probability for 36, 32 and 28 °F, and freeze-free season length, for NOAA station ${st.id}, from the NOAA NCEI U.S. Climate Normals 1991–2020.`,
    temporalCoverage: '1991/2020', isBasedOn: d.source.normalsUrl,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    spatialCoverage: { '@type': 'Place', name: place, geo: { '@type': 'GeoCoordinates', latitude: st.lat, longitude: st.lon } },
    variableMeasured: ['Last spring freeze date', 'First fall freeze date', 'Freeze-free season length'],
  };
  return {
    path: c.path, title, description, published: UPDATED.cities,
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

/** The state's middle station: typical and 1-in-10 last frost, typical first frost. Null where too few stations have regular frost. */
function stateTypical(s) {
  const r = stateRow(s);
  if (r.mid == null) return null;
  const date = (x) => new Date(Math.round(x) * 86400000);
  const falls = s.stations.filter((x) => ['every', 'most'].includes(F.kind(x))).map((x) => F.fallDate(x.fst32[1], Y).getTime()).sort((a, b) => a - b);
  return { ...r, mid: date(r.mid), safe: date(r.safe), from: date(r.from), to: date(r.to), fall: new Date(falls[Math.round((falls.length - 1) * 0.5)]) };
}

export function statePage(s) {
  const r = stateRange(s);
  const rare = s.stations.filter((x) => F.kind(x) === 'rare').length;
  const yr = s.stations.filter((x) => F.kind(x) === 'yearround').length;
  const t = stateTypical(s);
  const title = t
    ? fitTitle(`${s.name} Last Frost Date ${Y} by City + First Frost Dates`, `${s.name} Last Frost Date ${Y} by City + First Frost`, `${s.name} Last Frost Date ${Y} by City`)
    : fitTitle(`${s.name} Frost Dates by City: Last and First Frost`, `${s.name} Frost Dates by City`);
  const description = fitDesc(
    ...(t ? [
      `Last frost in ${s.name} for ${Y}: typically ${F.fmtLong(t.mid)} at the middle station, safer ${F.fmtLong(t.safe)}. Dates and odds for ${s.cities.length} cities, first fall frost too.`,
      `Last frost in ${s.name} for ${Y}: typically ${F.fmtLong(t.mid)}, safer ${F.fmtLong(t.safe)}. Dates and odds for ${s.cities.length} cities, first frost too.`,
    ] : []),
    `Last and first frost dates for ${s.cities.length} ${s.name} cities, with the odds, from ${n(s.stations.length)} NOAA stations (1991–2020). Seed calendar for each city.`,
    `Frost dates for ${s.cities.length} ${s.name} cities from NOAA 1991–2020 records, with a seed calendar for each.`,
  );
  const trail = [['/', 'Home'], ['/frost-dates/', 'Frost dates'], [null, s.name]];
  const rangeText = r ? `<p>Across the ${n(r.count)} ${esc(s.name)} stations where frost comes every year, the typical last spring frost runs from <b>${F.mdLong(r.early.lst32[1])}</b> at ${esc(r.early.name)} to <b>${F.mdLong(r.late.lst32[1])}</b> at ${esc(r.late.name)} (${ft(r.late.elev)} ft).${r.late.elev - r.early.elev > 150 ? ` The later station sits ${ft(r.late.elev - r.early.elev)} ft higher.` : ''}</p>` : '';
  const shared = s.cities.flatMap((c) => c.also.map((a) => [a, c])).sort((a, b) => a[0].localeCompare(b[0]));
  const extra = [rare ? `${rare} station${rare > 1 ? 's' : ''} where frost is rare` : '', yr ? `${yr} station${yr > 1 ? 's' : ''} where frost is possible in any month` : ''].filter(Boolean).join(' and ');
  const body = `${crumbs(trail)}
<h1>${t ? `${esc(s.name)} last frost date ${Y}, by city` : `Frost dates in ${esc(s.name)}`}</h1>
${t ? `<div class="answer"><ul class="kv">
<li><span>Last spring frost</span><b>${F.fmtLong(t.mid)}</b><small>typical date at the state's middle station; ${t.few ? 'its stations run' : '8 in 10 stations fall'} from ${F.fmtLong(t.from)} to ${F.fmtLong(t.to)}</small></li>
<li><span>Safer date</span><b>${F.fmtLong(t.safe)}</b><small>only 1 year in 10 has a frost after this at the middle station</small></li>
<li><span>${F.firstLabel(t.fall)}</span><b>${F.fmtLong(t.fall)}</b><small>typical date at the middle station</small></li>
</ul>${t.dated < t.usable * 0.9 ? `<p class="note">Counted from the ${t.dated} of ${t.usable} stations with frost dates and a frost in at least half of years.</p>` : ''}</div>
<p>These are odds from ${F.PERIOD} records, not a forecast for ${Y}. ${esc(s.name)} next to every other state: <a href="/last-frost-date/#${s.slug}">last frost date ${Y} by state, with a US map</a>.</p>` : ''}
<p${t ? '' : ' class="lead"'}>${s.cities.length ? `Typical last and first frost dates for ${s.cities.length} ${esc(s.name)} cities.` : `No ${esc(s.name)} city has its own page yet; use the ZIP lookup.`} Each city page has the odds, the weather station behind them and a seed calendar for spring ${Y}.</p>
${zipForm(`Not listed? Look up any ${s.name} ZIP`)}
${rangeText}
<p>${t ? '' : `<a href="/last-frost-date/">Last frost date ${Y}: how ${esc(s.name)} compares with other states</a>. `}<a href="${tomatoLink(s.st, s.slug)}">When to plant tomatoes${tomatoLink(s.st, s.slug).includes(s.slug) ? ` in ${esc(s.name)}` : ''}</a>.</p>
${s.cities.length ? `<h2>${esc(s.name)} cities</h2>${cityTable(s.cities, s.st)}` : ''}
${shared.length ? `<h2>Towns that share a station</h2>
<p>The nearest good station to these towns is the one used for the city in brackets, so that page's dates are theirs too.</p>
<ul class="cols">${shared.map(([a, c]) => `<li>${esc(a)} (<a href="${c.path}">${esc(c.name)}</a>)</li>`).join('')}</ul>` : ''}
<p class="src">${n(s.stations.length)} NOAA stations in ${esc(s.name)} have usable frost records for ${F.PERIOD}${extra ? `, including ${extra}` : ''}. City pages use the station nearest the city center (within 15 miles), or one up to 6 miles farther with a longer record at nearly the same height. <a href="/how-we-get-the-dates/">How we pick stations</a>.</p>`;
  return { path: s.path, title, description, published: UPDATED.states, html: page({ path: s.path, title, description, body, nav: '/frost-dates/', tool: true, jsonld: [crumbLd(trail)] }) };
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
  const title = `Last Frost Date ${Y} by ZIP Code + First Frost Odds`;
  const description = `Type your ZIP code for your ${Y} last frost date: the typical day, and a safer one only 1 year in 10 goes past. First frost and a seed calendar too.`;
  // The biggest cities where frost comes every year: there "last frost date" is a real question.
  const big = d.cities.filter((c) => F.kind(c.stationRec) === 'every').sort((a, b) => b.pop - a.pop).slice(0, 24).sort((a, b) => a.name.localeCompare(b.name));
  const faq = [
    ['What is a last frost date?', 'The date of the last night in spring when the low reaches 32°F. It changes every year, so NOAA gives it as odds: a typical (median) date, a late date that only 1 year in 10 goes past, and an early one. Gardeners use it to time seed starting and planting out. <a href="/guides/last-frost-date/">More on last frost dates</a>.'],
    ['Where do these frost dates come from?', `From NOAA's National Centers for Environmental Information (NCEI): the U.S. Climate Normals for ${F.PERIOD}, which give freeze-date odds for ${n(d.stations.length)} weather stations we can use. Your ZIP code is matched to a nearby station, and the page always names the station and its distance. <a href="/how-we-get-the-dates/">How we get the dates</a>.`],
    ['Which date should I plant by?', 'Hardy crops such as peas, lettuce and broccoli can go out before the typical date. Tender crops such as tomatoes and peppers go out after it; to be safer, wait for the "1 year in 10" date. Every calendar here shows both.'],
    ['Is this the same as my planting zone?', `No. USDA hardiness zones are about the coldest winter night, which tells you which perennials survive. Frost dates are about spring and fall timing. <a href="/guides/what-planting-zone-am-i-in/">Zones vs frost dates</a>.`],
  ];
  const body = `<h1>Last frost date ${Y} by ZIP code</h1>
<p class="lead">Get your typical last spring frost, a safer date that only 1 year in 10 goes past, and your first fall frost. They are odds from NOAA's 1991–2020 records, not a forecast.</p>
${zipForm()}
<p class="small muted">Covers ${n(Object.keys(d.zips).length)} ZIP codes in the 50 states and DC, matched to ${n(d.stations.length)} NOAA weather stations. Nothing you type leaves your browser except the first three digits, which pick the data file to load.</p>
<h2>Last frost dates in big cities</h2>
${cityTable(big)}
<p><b>Planning ahead?</b> <a href="/last-frost-date/">Last frost date ${Y} by state</a> has a US map, a city search and what can be known about this spring so far. <a href="/when-to-plant-tomatoes/">When to plant tomatoes in ${Y}</a> turns your ZIP code into seed-starting and planting dates.</p>
<h2>Why odds, not one date</h2>
<p>A single "last frost date" hides how much it moves. In Denver, for example, the typical last frost is ${F.mdLong(d.cities.find((c) => c.name === 'Denver')?.stationRec.lst32[1] || '05-01')}, but 1 year in 10 it is after ${F.mdLong(d.cities.find((c) => c.name === 'Denver')?.stationRec.lst32[0] || '05-01')}. Every result here shows the typical date and the late and early years, so you can choose how much risk to take. <a href="/guides/frost-date-probabilities/">What the odds mean</a>.</p>
<h2>All ${n(d.cities.length)} cities, by state</h2>
<ul class="cols">${d.states.filter((s) => s.cities.length).map((s) => `<li><a href="${s.path}">${esc(s.name)}</a></li>`).join('')}</ul>
<h2>Guides</h2>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || '']))}
${faqHtml(faq)}`;
  const site = { '@type': 'WebSite', name: SITE.name, url: SITE.url + '/' };
  return { path, title, description, published: UPDATED.home, html: page({ path, title, description, body, nav: '/', tool: true, jsonld: [site, faqLd(faq)] }) };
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
<p>The ZIP code you type is looked up in your own browser. To do that, the page downloads one data file named after the first three digits of the ZIP (for example <code>/data/zip/802.json</code>), so our host's logs see those three digits, the same for thousands of addresses. The full ZIP is not sent to us. On the <a href="/last-frost-date/">last frost date page</a> you can also type a city; that is matched in your browser against one list that is the same for everyone. The ZIP is kept in the page address after a <code>#</code> so you can bookmark it; browsers do not send that part to servers, and Google Analytics does not record it.</p>
<h2>What we receive</h2>
<p>The company that hosts these pages receives standard request logs (IP address, browser type, the page asked for). We do not combine them with anything else.</p>
<p>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. Ad features and Google signals are off, and we don't sell data. In the EU, UK and Switzerland it runs without analytics cookies. Outside those places Google Analytics may set its own cookies.</p>
<h2>Links</h2>
<p>Product links go to Amazon search results, which have their own privacy policy. Today they carry no affiliate tag.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a>. Last updated 2026-12-20.</p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function notFoundPage() {
  const path = '/404.html';
  const title = `Page Not Found | ${SITE.name}`;
  const description = 'That page does not exist. Look up frost dates by ZIP code or browse cities by state.';
  const body = `<h1>That page is not here</h1>
<p class="lead">Try one of these instead.</p>
${cards([['/', 'ZIP lookup', 'Frost dates for any ZIP code'], ['/last-frost-date/', `Last frost date ${Y}`, 'By state, city and ZIP'], ['/frost-dates/', 'By state', 'Every city with its own page'], ['/guides/', 'Guides', 'Frost odds, seed starting, frost protection']])}`;
  return { path, title, description, html: page({ path, title, description, body, noindex: true }) };
}

export { STATES };
