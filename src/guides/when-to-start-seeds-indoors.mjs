import { SPRING_YEAR } from '../config.mjs';
import { CROPS, SOURCE } from '../shared/crops.js';
import { F, city, esc, link } from '../guides.mjs';

export default {
  slug: 'when-to-start-seeds-indoors',
  order: 5,
  published: '2026-12-16',
  title: 'When to Start Seeds Indoors: Chart by Last Frost Date',
  description: `How many weeks before the last frost to start tomatoes, peppers, broccoli and 25 more crops, from a university extension chart, with dates for your ZIP.`,
  h1: 'When to start seeds indoors',
  card: 'Weeks before your last frost, crop by crop',
  lede: 'Count back from your last frost date. The chart below gives the weeks for each crop, and the ZIP lookup turns them into dates for your place.',
  tool: true,
  slots: ['seedKit', 'indoorGarden'],
  body: (d) => {
    const ex = city(d, 'Chicago', 'IL') || d.cities[0];
    const cal = F.calendar(ex.stationRec, SPRING_YEAR, CROPS.filter((c) => ['Tomato', 'Pepper', 'Broccoli', 'Onion'].includes(c.name)), 'p50');
    const rows = CROPS.filter((c) => c.out || c.soilText).map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${c.indoor ? `${c.indoor[0]}–${c.indoor[1]} weeks` : 'Sow outdoors'}</td><td>${c.out ? F.weeksText(c.out) : esc(c.soilText)}${c.note ? `; ${esc(c.note)}` : ''}${c.how === 'either' ? `; or sow outdoors once soil is ${c.soil}°F` : ''}</td></tr>`).join('');
    return `<h2>The rule</h2>
<p>Start seeds indoors so the plants reach transplant size on the day you plan to set them out. That day depends on the crop: frost-tolerant crops go out before your last frost, tender ones after it. So the start date is: <b>planting-out date minus the weeks from seed to transplant</b>.</p>
<h2>Seed-starting chart</h2>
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
    ['How many weeks before the last frost do I start tomatoes?', 'Tomatoes take 6 to 8 weeks from seed to transplant and go out 1 to 2 weeks after the last frost. Timed for the first planting-out day, that means sowing them 5 to 7 weeks before your last frost date.'],
    ['When do I start peppers indoors?', 'Peppers take 8 to 10 weeks from seed and go out about 2 weeks after the last frost, so sow them 6 to 8 weeks before your last frost date.'],
    ['Which seeds should not be started indoors?', 'Root crops such as carrots, beets, radishes and parsnips, plus peas, beans and sweet corn: the extension chart has them sown straight into the garden.'],
  ],
  related: ['/when-to-plant-tomatoes/', '/last-frost-date/', '/guides/frost-date-probabilities/', '/guides/how-to-protect-plants-from-frost/'],
};
