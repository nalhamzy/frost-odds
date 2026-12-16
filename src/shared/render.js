// The frost report for one station: answer, probability table and seed calendar.
// Used by the build (city pages) and by the browser (ZIP lookup), so both show the same thing.
import * as F from './frost.js';
import { CROPS, SOURCE } from './crops.js';

export const FAR_KM = 40;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kmMi = (k) => `${k < 10 ? k.toFixed(1) : Math.round(k)} km (${(k * 0.621371) < 10 ? (k * 0.621371).toFixed(1) : Math.round(k * 0.621371)} mi)`;
const ft = (m) => Math.round(m * 3.28084).toLocaleString('en-US');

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
  const cond = k === 'every' ? '' : `<p class="note"><b>Not every year has a frost here.</b> A 32°F night happened ${F.chanceText(st.occ32)}. The dates describe the years that had one.</p>`;
  const season = fd.season ? `<li><span>Growing season</span><b>${fd.season[1]} days</b><small>in half of years; at least ${fd.season[2]} days in 9 years out of 10</small></li>` : '';
  return `<div class="answer"><ul class="kv">
<li><span>Last spring frost</span><b>${F.fmtLong(l50)}</b><small>typical (median) date. 1 year in 10 it comes after ${F.fmtLong(l10)}; 1 in 10 before ${F.fmtLong(l90)}</small></li>
<li><span>First fall frost</span><b>${F.fmtLong(f50)}</b><small>typical (median) date. 1 year in 10 it comes before ${F.fmtLong(f10)}; 1 in 10 after ${F.fmtLong(f90)}</small></li>
${season}</ul>${cond}</div>`;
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

function calTable(rows, year) {
  const body = rows.filter((r) => r.out).map((r) => {
    const how = r.crop.how === 'direct' ? 'Sow or plant outdoors' : r.crop.how === 'either' ? `Set out, or sow outdoors once soil is ${r.crop.soil}°F` : 'Set out';
    const indoor = r.indoor ? spanIn(r.indoor, year) : '<span class="muted">sow outdoors</span>';
    const note = r.crop.note ? `<br><small>${esc(r.crop.note)}</small>` : '';
    const when = r.crop.out[0] === 0 && r.crop.out[1] === 0 ? `From ${fmtIn(r.out[0], year)}` : spanIn(r.out, year);
    return `<tr><th scope="row">${esc(r.crop.name)}${note}</th><td>${indoor}</td><td>${when}<br><small>${how}</small></td></tr>`;
  }).join('');
  return `<div class="tw"><table class="cal"><thead><tr><th scope="col">Crop</th><th scope="col">Start seeds indoors</th><th scope="col">Plant outdoors</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Seed-starting calendar, counted from the median date, with a safer plan from the 10% date. */
export function seedCalendar(st, springYear, h = 'h2') {
  if (!F.hasDates(st)) return '';
  const k = F.kind(st);
  const med = F.calendar(st, springYear, CROPS, 'p50');
  const safe = F.calendar(st, springYear, CROPS, 'p10');
  const fd = F.frostDates(st, springYear);
  const soil = CROPS.filter((c) => c.soilText).map((c) => `${esc(c.name.toLowerCase())} ${esc(c.soilText)}`).join('; ');
  const warmNote = k === 'occasional' ? `<p class="warn">Most years here have no 32°F night at all, so this calendar is cautious. Your local Cooperative Extension office can give local planting dates for warm climates.</p>` : '';
  return `<${h} id="calendar">Seed-starting calendar for spring ${springYear}</${h}>
<p>Counted from the typical last frost date, <b>${F.fmtYear(fd.last[1])}</b>. Frost-tolerant crops go out before it; tender crops go out after it. Dates are the timings in the ${esc(SOURCE.short)} planting chart applied to this station's frost date.</p>
${warmNote}${calTable(med, springYear)}
<details class="safer"><summary>Safer plan: count from ${F.fmtLong(fd.last[0])} (frost after it only 1 year in 10)</summary>
${calTable(safe, springYear)}</details>
<p class="cap">Sow outdoors by soil temperature, not by date: ${soil}. Source for every timing: <a href="${SOURCE.url}" rel="noopener">${esc(SOURCE.name)}</a>. Weeks are rounded to whole days from the frost date; a seed packet's own timing wins where it differs.</p>`;
}

/** Everything for one station. o: { springYear, km, label, h } */
export function report(st, o) {
  return `${answer(st, o.springYear)}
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
