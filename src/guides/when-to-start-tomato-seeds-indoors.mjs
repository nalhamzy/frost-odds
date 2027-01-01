import { SPRING_YEAR } from '../config.mjs';
import { CROPS, SOURCE } from '../shared/crops.js';
import { stateRow } from '../last-frost.mjs';
import { F, city, esc, link } from '../guides.mjs';

const Y = SPRING_YEAR, DAY = 86400000;
const PEPPER = CROPS.find((c) => c.name === 'Pepper'), TOMATO = CROPS.find((c) => c.name === 'Tomato');
// Read 2027-01-01.
const OSU = 'https://extension.oregonstate.edu/catalog/soil-temperature-conditions-vegetable-seed-germination';
const NMSU = 'https://pubs.nmsu.edu/_h/H240/index.html';
const UC = 'https://ucanr.edu/site/uc-master-gardeners-santa-clara-county/growing-great-peppers-and-chiles';
const a = (url, text) => `<a href="${url}" rel="noopener">${text}</a>`;

/** Sowing window and first set-out day counted from a last-frost Date, with the same crop table as every calendar here. */
export const plan = (frost, crop) => {
  const out = F.addDays(frost, crop.out[0] * 7);
  return { out, indoor: [F.addDays(out, -crop.indoor[1] * 7), F.addDays(out, -crop.indoor[0] * 7)] };
};
const both = (frost) => ({ tomato: plan(frost, TOMATO), pepper: plan(frost, PEPPER) });
export const states = (d) => d.states.map((s) => ({ s, r: stateRow(s) })).filter((x) => x.r.mid != null)
  .map(({ s, r }) => ({ s, typical: both(new Date(r.mid * DAY)), safe: both(new Date(r.safe * DAY)) }));

function stateTable(rows) {
  return `<div class="tw"><table class="stick"><thead><tr><th scope="col">State</th><th scope="col">Tomato seeds</th><th scope="col">Pepper seeds</th><th scope="col">Tomato seeds,<br>safer plan</th><th scope="col">Pepper seeds,<br>safer plan</th></tr></thead><tbody>${rows.map(({ s, typical, safe }) => `<tr><th scope="row"><a href="${s.path}">${esc(s.name)}</a></th>${[typical.tomato, typical.pepper, safe.tomato, safe.pepper].map((p) => `<td>${F.span(p.indoor)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="cap">When to sow indoors. Counted from the typical last frost at each state's middle NOAA station (${F.PERIOD}). The safer plan counts from the date only 1 year in 10 has a frost after. Hawaii and DC have too few stations for a state date. Mountains and coasts can differ by weeks, so use your ZIP code for your own plan. In the warmest states a second crop and much earlier dates are possible: ask your county Extension office.</p>`;
}

/** States grouped by the month their tomato window opens. */
function byMonth(rows) {
  const names = ['January', 'February', 'March', 'April'];
  const before = rows.filter((x) => x.typical.tomato.indoor[0].getUTCFullYear() < Y);
  const late = before.length ? `<li><b>Late December</b>: ${before.map((x) => esc(x.s.name)).join(', ')}</li>` : '';
  return `<ul class="list">${late}${names.map((m, i) => {
    const hit = rows.filter((x) => { const t = x.typical.tomato.indoor[0]; return t.getUTCFullYear() === Y && t.getUTCMonth() === i; });
    return hit.length ? `<li><b>${m}</b>: ${hit.map((x) => esc(x.s.name)).join(', ')}</li>` : '';
  }).filter(Boolean).join('')}</ul>`;
}

const CITIES = [['Minneapolis', 'MN'], ['Denver', 'CO'], ['Chicago', 'IL'], ['Columbus', 'OH'], ['Seattle', 'WA'], ['Dallas', 'TX']];
function seasonTable(d) {
  const rows = CITIES.map(([name, st]) => {
    const c = city(d, name, st);
    if (!c) throw new Error(`no city page for ${name}, ${st}`);
    const fd = F.frostDates(c.stationRec, Y), p = both(fd.last[1]);
    const cell = (x) => `<td>${F.daysBetween(x.out, fd.first[1])} days<br><small>${F.daysBetween(x.out, fd.first[0])} in an early-frost year</small></td>`;
    return `<tr><th scope="row">${link(c)}</th>${cell(p.tomato)}${cell(p.pepper)}</tr>`;
  }).join('');
  return `<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Tomatoes</th><th scope="col">Peppers</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">Days from the first planting-out day to the typical first fall frost, from each city's NOAA station, ${F.PERIOD}. An early-frost year is one in 10.</p>`;
}

export default {
  slug: 'when-to-start-tomato-seeds-indoors',
  order: 6,
  published: '2027-01-01',
  title: `When to Start Tomato Seeds Indoors: ${Y} Dates by State`,
  description: `Start tomato seeds indoors 5 to 7 weeks before your last frost, peppers 6 to 8. ${Y} sowing dates for 49 states, a ZIP lookup and a safer plan.`,
  h1: `When to start tomato and pepper seeds indoors in ${Y}`,
  card: 'Sowing dates by state, with a safer plan',
  lede: 'Sow tomato seeds indoors 5 to 7 weeks before your typical last frost, and pepper seeds 6 to 8 weeks before it. Find your state below, or type your ZIP code: the seed calendar in the result has a row for each.',
  tool: true,
  slots: ['seedKit'],
  body: (d) => {
    const rows = states(d), frost = new Date(Date.UTC(Y, 3, 15)), p = both(frost);
    return `<h2>Tomato and pepper seed dates ${Y}, by state</h2>
${stateTable(rows)}
<h2>Which states start tomatoes in January, February or March</h2>
<p>Each state is listed in the month its tomato window opens. Peppers open a week earlier.</p>
${byMonth(rows)}
<h2>How the dates are counted</h2>
<p>With a last frost on ${F.fmtLong(frost)}:</p>
<div class="tw"><table><thead><tr><th scope="col">Crop</th><th scope="col">Weeks to<br>transplant</th><th scope="col">Weeks after<br>last frost</th><th scope="col">Start seeds</th><th scope="col">Plant out<br>from</th></tr></thead><tbody>${[[TOMATO, p.tomato], [PEPPER, p.pepper]].map(([c, x]) => `<tr><th scope="row">${c.name}</th><td>${c.indoor[0]}–${c.indoor[1]}</td><td>${c.out[0] === c.out[1] ? c.out[0] : `${c.out[0]}–${c.out[1]}`}</td><td>${F.span(x.indoor)}</td><td>${F.fmt(x.out)}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">Timing: ${a(SOURCE.url, 'University of New Hampshire Extension')}.</p>
<p>Not every source allows peppers that long. ${a(NMSU, 'New Mexico State University')} gives chile peppers 6 to 8 weeks to reach transplant size, and ${a(UC, 'UC Master Gardeners')} say to sow 6 to 8 weeks before transplanting. So if you miss the pepper window by a week or two, sow anyway.</p>
<h2>Cold soil can cost you two weeks</h2>
<p>Days for seedlings to appear, from seed sown half an inch deep:</p>
<div class="tw"><table><thead><tr><th scope="col">Soil</th><th scope="col">Tomato</th><th scope="col">Pepper</th></tr></thead><tbody><tr><th scope="row">59°F</th><td>14 days</td><td>25 days</td></tr><tr><th scope="row">68°F</th><td>8 days</td><td>12 days</td></tr><tr><th scope="row">77°F</th><td>6 days</td><td>8 days</td></tr><tr><th scope="row">86°F</th><td>6 days</td><td>8 days</td></tr><tr><th scope="row">95°F</th><td>9 days</td><td>9 days</td></tr></tbody></table></div>
<p class="cap">Source: ${a(OSU, 'Oregon State University Extension')}, data by J. F. Harrington, University of California, Davis.</p>
<p>At 59°F peppers take 17 days longer to come up than at 77°F, and tomatoes 8 days longer. Measure the soil in the tray, not the room. If it is cool, a heat mat under the tray speeds them up.</p>
<h2>Will they have time to ripen?</h2>
<p>Compare these days with the "days to maturity" on your seed packet, which for tomatoes and peppers is usually counted from planting out. If it is close, pick a faster variety.</p>
${seasonTable(d)}
<h2>Before you plant them out</h2>
<p>Read the forecast lows for the week first. Peppers want more warmth than a frost date promises: UC Master Gardeners keep the seedlings sheltered until nights are consistently 55°F or above. For planting-out dates, see <a href="/when-to-plant-tomatoes/">when to plant tomatoes</a>.</p>`;
  },
  faq: [
    ['How many weeks before the last frost should I start tomato seeds?', '5 to 7 weeks before the last frost date, if you plant out one week after it. Tomatoes take 6 to 8 weeks from seed to transplant. If you will wait for the safer date, count from that date instead, so the plants do not outgrow their pots.'],
    ['Should I start peppers before tomatoes?', 'Yes, by about a week. Peppers take 8 to 10 weeks to reach transplant size and tomatoes 6 to 8, but peppers also go out a week later.'],
    ['Is January too early to start tomato seeds?', 'For most of the country, yes. In January the tomato window opens only where the typical last frost falls between about February 19 and March 21. Plants started long before their window need bigger pots and a light until it is safe outside.'],
    ['Do very hot peppers need an earlier start?', 'Go by the packet. If yours asks for more weeks than the 8 to 10 used here, count them back from your planting-out day.'],
  ],
  related: ['/guides/when-to-start-seeds-indoors/', '/when-to-plant-tomatoes/', '/last-frost-date/', '/guides/what-to-plant-in-january-and-february/'],
};
