// The frost report for one station: answer, probability table and seed calendar.
// Used by the build (city pages) and by the browser (ZIP lookup), so both show the same thing.
import * as F from './frost.js';
import { CROPS, SOURCE } from './crops.js';

export const FAR_KM = 40;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Miles first: the readers are in the US. */
export const kmMi = (k) => { const r = (x) => (x < 10 ? x.toFixed(1) : String(Math.round(x))); return `${r(k * 0.621371)} mi (${r(k)} km)`; };
export const ft = (m) => Math.round(m * 3.28084).toLocaleString('en-US');

/** A date in the calendar: "Mar 3", or "Nov 18, 2026" when it falls outside the calendar's spring year. */
const fmtIn = (d, year) => (d.getUTCFullYear() === year ? F.fmt(d) : `${F.fmt(d)}, ${d.getUTCFullYear()}`);
const spanIn = ([a, b], year) => (a.getTime() === b.getTime() ? fmtIn(a, year) : `${fmtIn(a, year)} – ${fmtIn(b, year)}`);

/** One sentence naming the source station. */
export function stationLine(st, o = {}) {
  const dist = Number.isFinite(o.km) ? `, ${kmMi(o.km)} from ${esc(o.label || 'here')}` : '';
  return `NOAA weather station <b>${esc(st.name)}</b> (${esc(st.id)})${dist}, at ${ft(st.elev)} ft. Numbers from the NOAA NCEI U.S. Climate Normals for ${F.PERIOD}, based on ${st.years} years of that period.`;
}

/** Warnings about distance and big ZIP areas. */
export function cautions(st, o = {}) {
  const out = [];
  if (Number.isFinite(o.km) && o.km > FAR_KM) out.push(`This station is ${kmMi(o.km)} away, so its dates may not fit you well. Height, valleys and nearby water all shift frost dates.`);
  return out.map((t) => `<p class="warn">${t}</p>`).join('');
}

/** The short answer at the top. */
export function answer(st, springYear) {
  const k = F.kind(st);
  if (k === 'yearround') {
    return `<div class="answer"><p class="big">Frost is possible in any month here.</p><p class="sub">NOAA marks this station as having a year-round risk of 32°F, so it publishes no last or first frost date for it. Plan on frost protection for tender plants at any time of year.</p></div>`;
  }
  if (k === 'rare') {
    return `<div class="answer"><p class="big">Frost is rare here.</p><p class="sub">The temperature fell to 32°F or lower ${F.chanceText(st.occ32)} (NOAA, ${F.PERIOD}). That is too rare for NOAA to publish frost dates, so there is no last frost date to plan around.</p></div>`;
  }
  const fd = F.frostDates(st, springYear);
  if (!fd) return '';
  const [l10, l50, l90] = fd.last, [f10, f50, f90] = fd.first;
  if (k === 'occasional') {
    return `<div class="answer"><p class="big">Most years, no frost here.</p><p class="sub">A 32°F night happened ${F.chanceText(st.occ32)} (NOAA, ${F.PERIOD}). In the years that had one:</p><ul class="kv">
<li><span>First frost</span><b>${F.fmtLong(f50)}</b><small>median of those years; 1 in 10 of them before ${F.fmtLong(f10)}</small></li>
<li><span>Last frost</span><b>${F.fmtLong(l50)}</b><small>median of those years; 1 in 10 of them after ${F.fmtLong(l10)}</small></li>
</ul></div>`;
  }
  const cond = k === 'every' ? '' : `<p class="note"><b>Not every year has a frost here.</b> A 32°F night happened ${F.chanceText(st.occ32)}. The dates describe the years that had one.</p>`;
  const days = (n) => (n >= 365 ? 'All year' : `${n} days`);
  const season = fd.season ? `<li><span>Growing season</span><b>${days(fd.season[1])}</b><small>in half of years; at least ${fd.season[2]} days in 9 years out of 10</small></li>` : '';
  return `<div class="answer"><ul class="kv">
<li><span>${F.lastLabel(l50)}</span><b>${F.fmtLong(l50)}</b><small>typical (median) date. 1 year in 10 it comes after ${F.fmtLong(l10)}; 1 in 10 before ${F.fmtLong(l90)}</small></li>
<li><span>${F.firstLabel(f50)}</span><b>${F.fmtLong(f50)}</b><small>typical (median) date. 1 year in 10 it comes before ${F.fmtLong(f10)}; 1 in 10 after ${F.fmtLong(f90)}</small></li>
${season}</ul>${cond}</div>`;
}

/** What the odds mean for one named spring: weekdays and the first planting weekend. Not for places where most years have no frost. */
/** The spring-year line. `more`: optional HTML added at the end (city pages link the national page). */
export function yearLine(st, springYear, more = '') {
  if (!['every', 'most'].includes(F.kind(st))) return '';
  const fd = F.frostDates(st, springYear);
  const [typical, safe] = [fd.last[1], fd.last[0]];
  const year = (d) => (d.getUTCFullYear() === springYear ? '' : `, ${d.getUTCFullYear()}`);
  const [sat, sun] = F.weekendAfter(safe);
  const weekend = sat.getUTCMonth() === sun.getUTCMonth() ? `${F.fmtLong(sat)}–${sun.getUTCDate()}` : `${F.fmtLong(sat)} – ${F.fmtLong(sun)}`;
  return `<p class="yr"><b>Spring ${springYear}:</b> the typical last-frost date falls on ${F.fmtDay(typical)}${year(typical)}. The safer date, which only 1 year in 10 goes past, is ${F.fmtDay(safe)}${year(safe)}; the first full weekend after it is <b>${weekend}</b>. These are 30-year odds, not a forecast of this year's night.${more ? ` ${more}` : ''}</p>`;
}

/** The tomato answer for one station, shown above the full report on /when-to-plant-tomatoes/ pages. */
export function tomatoAnswer(st, springYear) {
  const k = F.kind(st);
  const county = 'Your county Cooperative Extension office publishes local planting months.';
  if (k === 'yearround') return `<div class="answer"><p class="big">Frost is possible in any month here.</p><p class="sub">There is no safe date for tomatoes outdoors without cover. ${county}</p></div>`;
  if (k === 'rare') return `<div class="answer"><p class="big">Frost does not set your tomato date.</p><p class="sub">Frost is rare here, so plant by season instead. ${county}</p></div>`;
  const tomato = CROPS.filter((c) => c.name === 'Tomato');
  const safe = F.frostDates(st, springYear).last[0];
  if (k === 'occasional') return `<div class="answer"><p class="big">Most years, no frost here.</p><p class="sub">In the years that have one, only 1 in 10 has a frost after <b>${F.fmtLong(safe)}</b>, so tomatoes are safe from frost after that. They may do well earlier too. ${county}</p></div>`;
  const [r] = F.calendar(st, springYear, tomato, 'p50');
  const early = r.out[0] < new Date(Date.UTC(springYear, 2, 8));
  return `<div class="answer"><ul class="kv">
<li><span>Start seeds indoors</span><b>${spanIn(r.indoor, springYear)}</b></li>
<li><span>Plant tomatoes out</span><b>${spanIn(r.out, springYear)}</b><small>1 to 2 weeks after the typical last frost; keep a cover ready</small></li>
<li><span>Safer: wait until</span><b>${fmtIn(safe, springYear)}</b><small>only 1 year in 10 has a frost after this</small></li>
</ul>${early ? `<p class="note"><b>These dates are early because frost ends early here.</b> Cool soil can still hold tomatoes back. ${county}</p>` : ''}</div>`;
}

/** Early / median / late table for 36, 32 and 28 F. */
export function oddsTable(st) {
  if (!F.hasDates(st)) return '';
  const rows = [];
  const add = (label, s, spring) => {
    if (!s) return;
    const cells = spring ? [s[2], s[1], s[0]] : [s[0], s[1], s[2]];
    rows.push(`<tr><th scope="row">${label}</th>${cells.map((x) => `<td>${F.mdShort(x)}</td>`).join('')}</tr>`);
  };
  add('Last light frost (36°F)', st.lst36, true);
  add('<b>Last frost (32°F)</b>', st.lst32, true);
  add('Last hard freeze (28°F)', st.lst28, true);
  add('First hard freeze (28°F)', st.fst28, false);
  add('<b>First frost (32°F)</b>', st.fst32, false);
  add('First light frost (36°F)', st.fst36, false);
  return `<div class="tw"><table><thead><tr><th scope="col">Event</th><th scope="col">Early year<br><small>1 in 10</small></th><th scope="col">Typical<br><small>median</small></th><th scope="col">Late year<br><small>1 in 10</small></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<p class="cap">"Early year" means only 1 year in 10 has the event before that date; "late year" means only 1 year in 10 has it after. Temperatures are the night's low at screen height (about 5 ft). Frost can form on plants when the air there is a few degrees above 32°F, which is why the 36°F row is shown. <a href="/guides/frost-date-probabilities/">What the odds mean</a>.</p>`;
}

/** rows: calendar from the median date. safe: the same crops from the 10% date, or null for a one-plan table. */
function calTable(rows, safe, year) {
  const when = (r) => (r.crop.out[0] === 0 && r.crop.out[1] === 0 ? `From ${fmtIn(r.out[0], year)}` : spanIn(r.out, year));
  const body = rows.map((r, i) => {
    if (!r.out) return '';
    const how = r.crop.how === 'direct' ? 'Sow or plant outdoors' : r.crop.how === 'either' ? `Set out, or sow outdoors once soil is ${r.crop.soil}°F` : 'Set out';
    const indoor = r.indoor ? spanIn(r.indoor, year) : '<span class="muted">not needed</span>';
    const note = r.crop.note ? `<br><small>${esc(r.crop.note)}</small>` : '';
    return `<tr><th scope="row">${esc(r.crop.name)}${note}</th><td>${indoor}</td><td>${when(r)}<br><small>${how}</small></td>${safe ? `<td>${fmtIn(safe[i].out[0], year)}</td>` : ''}</tr>`;
  }).join('');
  return `<div class="tw"><table class="cal"><thead><tr><th scope="col">Crop</th><th scope="col">Start seeds indoors</th><th scope="col">Plant outdoors</th>${safe ? '<th scope="col">Safer: outdoors from</th>' : ''}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** The first seeds to start: the crops whose indoor window opens first. */
function firstJob(rows, year) {
  const withIndoor = rows.filter((r) => r.indoor);
  const t = Math.min(...withIndoor.map((r) => r.indoor[0].getTime()));
  const names = withIndoor.filter((r) => r.indoor[0].getTime() === t).map((r) => esc(r.crop.name.toLowerCase()));
  return `The first seeds to start indoors are ${names.join(' and ')}, from <b>${fmtIn(new Date(t), year)}</b>.`;
}

/** Seed-starting calendar, counted from the median date, with the safer dates from the 10% date beside it. */
export function seedCalendar(st, springYear, h = 'h2') {
  if (!F.hasDates(st)) return '';
  const fd = F.frostDates(st, springYear);
  const safe = F.calendar(st, springYear, CROPS, 'p10');
  const soil = CROPS.filter((c) => c.soilText).map((c) => `${esc(c.name.toLowerCase())} ${esc(c.soilText)}`).join('; ');
  const source = `Source for every timing: <a href="${SOURCE.url}" rel="noopener">${esc(SOURCE.name)}</a>. A seed packet's own timing wins where it differs.`;
  if (F.kind(st) === 'occasional') {
    // Frost in under half of years: a full calendar counted from a "typical" frost would be false precision.
    const later = Math.max(1, Math.round(st.occ32 / 10));
    return `<${h} id="calendar">Planting around frost, spring ${springYear}</${h}>
<p>Frost nights here, when they come at all, fall mostly between <b>${F.fmtLong(fd.first[0])}</b> and <b>${F.fmtLong(fd.last[0])}</b>. Frost after ${F.fmtLong(fd.last[0])} came in about ${later} of every 100 years, so it is a careful date to count from for tender crops:</p>
${calTable(safe.filter((r) => !r.crop.cool), null, springYear)}
<p class="cap">Cool-season crops (lettuce, broccoli, kale, onions) stand light frost, so a frost night here rarely stops them. Your local Cooperative Extension office has warm-climate planting months. ${source}</p>`;
  }
  const med = F.calendar(st, springYear, CROPS, 'p50');
  const shift = F.daysBetween(fd.last[1], fd.last[0]);
  return `<${h} id="calendar">Seed-starting calendar for spring ${springYear}</${h}>
<p>Counted from the typical last frost date, <b>${F.fmtYear(fd.last[1])}</b>. ${firstJob(med, springYear)} The last column is the safer plan, counted from ${F.fmtLong(fd.last[0])} (frost comes after it only 1 year in 10): everything moves ${shift} days later, indoor sowing too.</p>
${calTable(med, safe, springYear)}
<p class="cap">Sow outdoors by soil temperature, not by date: ${soil}. ${source}</p>`;
}

/** Everything for one station. o: { springYear, km, label, h } */
export function report(st, o) {
  return `${answer(st, o.springYear)}
${yearLine(st, o.springYear)}
${cautions(st, o)}
<p class="src">${stationLine(st, o)}</p>
${F.hasDates(st) ? `<${o.h || 'h2'}>Frost odds at a glance</${o.h || 'h2'}>${oddsTable(st)}` : ''}
${seedCalendar(st, o.springYear, o.h || 'h2')}`;
}

/**
 * A ZIP that is too big, or too far from a station, for one answer. rec is the flagged record from
 * data/zips.json: { area, km, id, places: [[name, stationId, km]], cities: [[path, name, km]] }
 * (cities resolved to paths by the build). stations: id -> station record. Returns HTML with one
 * button per choice (data-st, data-km, data-label); the page script shows the report for the one picked.
 */
export function zipChoices(zip, rec, stations) {
  const why = [];
  if (rec.area > 300) why.push(`covers about ${Math.round(rec.area).toLocaleString('en-US')} square miles`);
  if (rec.km > FAR_KM) why.push(`has its center point ${kmMi(rec.km)} from the nearest NOAA station with frost records`);
  const btn = (stId, k, label, text) => `<button type="button" class="pick" data-st="${esc(stId)}" data-km="${k}" data-label="${esc(label)}">${text}</button>`;
  const items = rec.places.filter(([, id]) => stations[id]).map(([name, id, k]) => {
    const st = stations[id];
    return `<li>${btn(id, k, `${name} town center`, esc(name))} <small>station ${esc(st.name)}, ${kmMi(k)} from ${esc(name)}</small></li>`;
  });
  if (rec.id && stations[rec.id]) {
    items.push(`<li>${btn(rec.id, rec.km, `the center of ZIP ${zip}`, `The center of ZIP ${esc(zip)}`)} <small>station ${esc(stations[rec.id].name)}, ${kmMi(rec.km)} away</small></li>`);
  }
  const cities = rec.cities.length ? `<p class="small">City pages near the ZIP's center: ${rec.cities.map(([p, name, k]) => `<a href="${esc(p)}">${esc(name)}</a> (${kmMi(k)})`).join(', ')}.</p>` : '';
  if (!items.length && !cities) {
    return `<p class="warn">ZIP ${esc(zip)} ${why.join(' and ')}, and no NOAA station with usable frost records is within 100 km (62 mi) of it or of any town in it. We would rather show nothing than dates from that far. Your local Cooperative Extension office can give local frost dates.</p>`;
  }
  return `<p class="warn">ZIP ${esc(zip)} ${why.join(' and ')}, so one weather station cannot answer for all of it. Pick the place nearest you:</p>
${items.length ? `<ul class="picks">${items.join('')}</ul>` : ''}${cities}<div class="picked" aria-live="polite"></div>`;
}
