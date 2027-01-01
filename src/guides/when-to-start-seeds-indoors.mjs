import { SPRING_YEAR } from '../config.mjs';
import { CROPS, SOURCE } from '../shared/crops.js';
import { F, bigCities, city, esc, gapDays, link } from '../guides.mjs';

/** Last frost dates the ready-made chart covers, two weeks or so apart. */
const COLS = ['03-15', '04-01', '04-15', '05-01', '05-15', '06-01'];
const INDOOR = CROPS.filter((c) => c.indoor);
const MONTHS = ['December', 'January', 'February', 'March', 'April', 'May'];
const monthOf = (date) => (date.getUTCMonth() === 11 ? 0 : date.getUTCMonth() + 1);
/** Sowing windows for one last frost date, through the same calendar the ZIP lookup uses. */
const sowing = (md) => F.calendar({ status: 'normal', occ32: 100, lst32: [md, md, md], fst32: ['10-01', '10-01', '10-01'] }, SPRING_YEAR, INDOOR);
/** The biggest cities whose typical last frost is within 3 days of a date. */
const like = (d, md, n) => bigCities(d, 400).filter((c) => Math.abs(gapDays(md, c.stationRec.lst32[1])) <= 3).slice(0, n);
const names = (rows) => rows.map((r, i) => (i ? r.crop.name.toLowerCase().replace('brussels', 'Brussels').replace('swiss', 'Swiss') : r.crop.name)).join(', ');

function dateChart(d) {
  const byCol = COLS.map(sowing);
  return `<div class="tw"><table class="stick"><thead><tr><th scope="col">Last frost</th>${COLS.map((c) => `<th scope="col">${F.mdShort(c)}</th>`).join('')}</tr></thead><tbody>${INDOOR.map((c, i) => `<tr><th scope="row">${esc(c.name)}</th>${byCol.map((rows) => `<td>${F.span(rows[i].indoor)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="cap">When to sow indoors in ${SPRING_YEAR}. Find your column with the ZIP lookup above; between two columns, the later one is the safer choice. To print the chart or save it as a PDF, use your browser's Print. Places with a typical last frost near each date: ${COLS.map((c) => [c, like(d, c, 2)]).filter(([, l]) => l.length).map(([c, l]) => `${F.mdShort(c)}, ${l.map(link).join(' and ')}`).join('; ')}.</p>`;
}

function monthChart() {
  const months = [0, 1, 2, 3, 4];
  return `<div class="tw"><table class="txt"><thead><tr><th scope="col">Last frost</th><th scope="col">Start indoors in</th></tr></thead><tbody>${COLS.map((c) => {
    const rows = sowing(c);
    const lines = months.map((m) => [m, rows.filter((r) => monthOf(r.indoor[0]) === m)]).filter(([, hit]) => hit.length).map(([m, hit]) => `<b>${MONTHS[m]}</b>: ${esc(names(hit))}`);
    return `<tr><th scope="row">${F.mdShort(c)}</th><td>${lines.join('<br>')}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

export default {
  slug: 'when-to-start-seeds-indoors',
  order: 5,
  published: '2026-12-16',
  updated: '2027-01-01',
  title: `When to Start Seeds Indoors: ${SPRING_YEAR} Seed Starting Chart`,
  description: `Seed starting chart for ${SPRING_YEAR}: sowing dates for 21 crops by your last frost date, which seeds to start in January, February and March, and a ZIP lookup.`,
  h1: 'When to start seeds indoors',
  card: 'Weeks before your last frost, crop by crop',
  lede: 'Count back from your last frost date. Enter your ZIP for your own dates, or read them off the chart below.',
  tool: true,
  slots: ['seedKit', 'indoorGarden'],
  body: (d) => {
    const ex = city(d, 'Chicago', 'IL') || d.cities[0];
    const cal = F.calendar(ex.stationRec, SPRING_YEAR, CROPS.filter((c) => ['Tomato', 'Pepper', 'Broccoli', 'Onion'].includes(c.name)), 'p50');
    const rows = CROPS.filter((c) => c.out || c.soilText).map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${c.indoor ? `${c.indoor[0]}–${c.indoor[1]} weeks` : 'Sow outdoors'}</td><td>${c.out ? F.weeksText(c.out) : esc(c.soilText)}${c.note ? `; ${esc(c.note)}` : ''}${c.how === 'either' ? `; or sow outdoors once soil is ${c.soil}°F` : ''}</td></tr>`).join('');
    return `<h2>Seed starting chart ${SPRING_YEAR}, by last frost date</h2>
${dateChart(d)}
<h2>Which seeds to start in January, February, March and April</h2>
<p>Each crop is listed in the month its sowing window opens. January is early for most gardens: with a last frost around May 1 only onions, leeks and parsley are due, at the very end of the month, and with a last frost in mid-May or later nothing is. Seeds started too soon outgrow their pots before it is safe outside.</p>
${monthChart()}
<p>For outdoor sowing in those two months as well, see <a href="/guides/what-to-plant-in-january-and-february/">what to plant in January and February</a>.</p>
<h2>Seed starting by zone: why this chart uses frost dates</h2>
<p>Many charts are sorted by planting zone (zone 5, 6, 7). A zone comes from the coldest winter night, so it says which perennials survive, not when spring frost ends. Two gardens in one zone can have last frosts weeks apart. If you only know your zone, enter your ZIP above to get the date, then use the column for it. <a href="/guides/what-planting-zone-am-i-in/">Zones and frost dates compared</a>.</p>
<h2>The rule</h2>
<p>Start seeds indoors so the plants reach transplant size on the day you plan to set them out. That day depends on the crop: frost-tolerant crops go out before your last frost, tender ones after it. So the start date is: <b>planting-out date minus the weeks from seed to transplant</b>.</p>
<h2>Weeks for each crop</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Crop</th><th scope="col">Seed to transplant</th><th scope="col">Safe to plant outdoors</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">Source: <a href="${SOURCE.url}" rel="noopener">${esc(SOURCE.name)}</a>, read ${SOURCE.read}. It was written for New Hampshire, but its timings are counted from the last frost date, so they travel. Seed packets sometimes differ; the packet wins.</p>
<h2>Worked example: ${link(ex)}</h2>
<p>The typical last frost at ${esc(ex.stationRec.name)} is ${F.mdLong(ex.stationRec.lst32[1])}. For spring ${SPRING_YEAR}:</p>
<div class="tw"><table><thead><tr><th scope="col">Crop</th><th scope="col">Start indoors</th><th scope="col">Plant outdoors</th></tr></thead><tbody>${cal.map((r) => `<tr><th scope="row">${esc(r.crop.name)}</th><td>${F.span(r.indoor)}</td><td>${F.span(r.out)}</td></tr>`).join('')}</tbody></table></div>
<p>To be safer with the tender crops, count from ${F.mdLong(ex.stationRec.lst32[0])}, the date only 1 spring in 10 has a later frost. Each city page and ZIP result shows both plans.</p>
<h2>Tips that make the dates work</h2>
<ul class="list"><li><b>Light</b>: seedlings on a windowsill stretch and flop. A light a few inches above them keeps them short and sturdy.</li>
<li><b>Harden off</b>: put seedlings outside for a few hours a day for about a week before planting out.</li>
<li><b>Do not start too early</b>: plants held indoors past transplant size get root-bound and set back.</li></ul>`;
  },
  faq: [
    ['What seeds should I start in January?', 'It depends on your last frost. Around May 1: onions, leeks and parsley, in the last days of January. Around April 15: those three from early January, then celery and spinach. Around April 1: also broccoli, cabbage, kale and lettuce. In mid-March: tomatoes, peppers and eggplant too. With a last frost in mid-May or later, nothing needs a January start.'],
    ['How many weeks before the last frost do I start tomatoes?', 'Tomatoes take 6 to 8 weeks from seed to transplant and go out 1 to 2 weeks after the last frost. Timed for the first planting-out day, that means sowing them 5 to 7 weeks before your last frost date.'],
    ['When do I start peppers indoors?', 'Peppers take 8 to 10 weeks from seed and go out about 2 weeks after the last frost, so sow them 6 to 8 weeks before your last frost date. <a href="/guides/when-to-start-tomato-seeds-indoors/">Tomato and pepper dates by state</a>.'],
    ['Which seeds should not be started indoors?', 'Root crops such as carrots, beets, radishes and parsnips, plus peas, beans and sweet corn: the extension chart has them sown straight into the garden.'],
  ],
  related: ['/when-to-plant-tomatoes/', '/guides/when-to-start-tomato-seeds-indoors/', '/guides/what-to-plant-in-january-and-february/', '/last-frost-date/', '/guides/frost-date-probabilities/', '/guides/how-to-protect-plants-from-frost/'],
};
