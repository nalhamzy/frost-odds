import { SPRING_YEAR } from '../config.mjs';
import { CROPS, SOURCE } from '../shared/crops.js';
import { F, bigCities, esc, gapDays, link } from '../guides.mjs';

const Y = SPRING_YEAR;
// Read 2027-01-01.
const UF = 'https://gardeningsolutions.ifas.ufl.edu/infographics-collection/text-version-of-what-to-plant-by-month/';
const ILL = 'https://extension.illinois.edu/blogs/ilriverhort/2023-12-29-january-and-february-are-prime-time-winter-sowing';
const a = (url, text) => `<a href="${url}" rel="noopener">${text}</a>`;

/** Typical last frost dates covered, warm to cold. */
export const FROSTS = ['02-15', '03-01', '03-15', '04-01', '04-15', '05-01', '05-15'];

/**
 * Jobs whose window touches a month (1 = January): seeds to sow indoors, plants to set out, seeds to sow outdoors.
 * Outdoors lists hardy (cool) crops only: in winter the frost rule alone puts tomatoes and beans into cold soil too early.
 */
export function jobs(md, month) {
  const st = { status: 'normal', occ32: 100, lst32: [md, md, md], fst32: ['10-01', '10-01', '10-01'] };
  const from = Date.UTC(Y, month - 1, 1), to = Date.UTC(Y, month, 0);
  const hits = (w) => w && w[0].getTime() <= to && w[1].getTime() >= from;
  const rows = F.calendar(st, Y, CROPS, 'p50').filter((r) => r.out);
  const names = (xs) => xs.map((r) => r.crop.name);
  return {
    indoor: names(rows.filter((r) => hits(r.indoor))),
    out: names(rows.filter((r) => r.crop.cool && r.crop.how !== 'direct' && hits(r.out))),
    sow: names(rows.filter((r) => r.crop.cool && r.crop.how === 'direct' && hits(r.out))),
  };
}
const list = (xs) => xs.map((x, i) => (i ? x.toLowerCase().replace('brussels', 'Brussels').replace('swiss', 'Swiss') : x)).join(', ');

function monthTable(d, month) {
  const big = bigCities(d, 400);
  return `<div class="tw"><table class="txt"><thead><tr><th scope="col">Last frost near</th><th scope="col">Start indoors</th><th scope="col">Outdoors</th></tr></thead><tbody>${FROSTS.map((md) => {
    const j = jobs(md, month);
    const near = big.filter((c) => Math.abs(gapDays(md, c.stationRec.lst32[1])) <= 4).slice(0, 2);
    const outdoors = [j.out.length ? `<b>Set out plants</b>: ${esc(list(j.out))}` : '', j.sow.length ? `<b>Sow or plant</b>: ${esc(list(j.sow))}` : ''].filter(Boolean).join('<br>');
    return `<tr><th scope="row">${F.mdShort(md)}${near.length ? `<br><small>${near.map(link).join('<br>')}</small>` : ''}</th><td>${esc(list(j.indoor)) || 'Nothing yet'}</td><td>${outdoors || 'Nothing yet'}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

export default {
  slug: 'what-to-plant-in-january-and-february',
  order: 7,
  published: '2027-01-01',
  title: 'What to Plant in January and February, by Last Frost Date',
  description: `What to plant in January and February ${Y}: which vegetables to start indoors and which to put outside, by your last frost date, with a ZIP lookup.`,
  h1: 'What to plant in January and February',
  card: 'Indoors and outside, by your last frost date',
  lede: 'It depends on your last frost. If yours comes in early March, you can sow and plant outside in February. If it comes in mid-May, only a few slow seeds indoors are due, and not before February. Type your ZIP code for your date, then find its row.',
  tool: true,
  slots: ['seedKit', 'indoorGarden'],
  body: (d) => `<h2>What to plant in January ${Y}</h2>
${monthTable(d, 1)}
<h2>What to plant in February ${Y}</h2>
${monthTable(d, 2)}
<p class="cap">A crop is listed when its planting window touches the month, so it can appear in both. Windows are counted from the typical last frost with ${a(SOURCE.url, 'University of New Hampshire Extension')} timing. The outdoor column lists hardy crops only. Tomatoes, beans and other tender crops need warm soil as well as a frost-free night, so for those follow your county Extension calendar. Cities are examples whose typical last frost is within 4 days of the row's date. Between two rows, use the later date.</p>
<h2>Peas, beets and carrots: go by the soil</h2>
<p>These are not in the tables because the same Extension guide times them by soil, not by frost. Sow peas as soon as the soil thaws, beets when it reaches 45°F, and carrots at 60°F. A cheap soil thermometer settles it.</p>
<h2>If frost is rare where you live</h2>
<p>In much of Florida and parts of California and Arizona, a frost date is a poor guide. Use a local planting calendar. For Florida, the ${a(UF, 'University of Florida list by month')} has these, among others:</p>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Florida</th><th scope="col">January</th><th scope="col">February</th></tr></thead><tbody>
<tr><th scope="row">North</th><td>Broccoli, cabbage, kale, lettuce, potatoes, carrots, radishes</td><td>The same, and tomato, pepper and eggplant plants</td></tr>
<tr><th scope="row">Central</th><td>Tomato and pepper plants, cucumbers, corn, squash, lettuce</td><td>The same, and beans, okra and sweet potatoes</td></tr>
<tr><th scope="row">South</th><td>Tomato and pepper plants, beans, corn, okra, sweet potatoes</td><td>Much the same</td></tr></tbody></table></div>
<p>A cold night is still possible in north and central Florida in both months, so keep covers near tomatoes. <a href="/frost-dates/florida/">Frost odds for Florida cities</a>.</p>
<h2>If your garden is frozen: winter sowing</h2>
<p>Hardy seeds can start outside in January or February in closed, see-through containers such as milk jugs. ${a(ILL, 'University of Illinois Extension')} names kale, broccoli, spinach and Brussels sprouts as good vegetables for it, and says to keep tomatoes and squash until March or April. In short:</p>
<ol class="list"><li>Cut drainage holes in the jug. Cut around it below the handle and leave a small hinge.</li>
<li>Add 3 to 4 inches of light, damp soil. Sow, close, tape and label.</li>
<li>Stand it outside in the sun, out of strong wind, where rain and snow can reach it.</li>
<li>Once seedlings are up, open it on sunny days and close it at dusk.</li></ol>
<h2>What can wait</h2>
<p>Tomatoes and peppers tempt people too early. Most states should wait for February, March or later: see <a href="/guides/when-to-start-tomato-seeds-indoors/">tomato and pepper seed dates by state</a>. For the exact sowing days of every crop, use the <a href="/guides/when-to-start-seeds-indoors/">seed starting chart</a>.</p>`,
  faq: [
    ['What vegetables can I plant outside in January?', 'With a typical last frost in mid-February: onion, leek, cabbage, broccoli, kale and lettuce plants, plus radish and turnip seed. Around March 1, only spinach plants, at the end of the month. With a last frost in mid-March or later, the calendar has nothing to plant outside in January.'],
    ['What vegetables can I plant outside in February?', 'With a last frost around March 1: onion, leek, cabbage, broccoli, kale and lettuce plants, radish and turnip seed, and seed potatoes. With a last frost in mid-April or later, wait, or try winter sowing in jugs.'],
    ['Can I plant potatoes in February?', 'Yes, if your typical last frost comes in the first days of March or earlier. Seed potatoes go in 1 to 2 weeks before the last frost.'],
  ],
  related: ['/last-frost-date/', '/guides/when-to-start-seeds-indoors/', '/guides/when-to-start-tomato-seeds-indoors/', '/guides/how-to-protect-plants-from-frost/'],
};
