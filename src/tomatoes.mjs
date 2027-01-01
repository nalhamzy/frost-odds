// "When to plant tomatoes": one national page, plus a state page ONLY where that state has its own published
// planting advice to set against the frost records (not a template for 50 states: a page that only swaps the
// state name would be a doorway page). Sources read 2026-12-22; do not change a quoted date without re-reading.
import { SITE, SPRING_YEAR, UPDATED } from './config.mjs';
import { cards, crumbLd, crumbs, esc, faqHtml, faqLd, page, slots } from './layout.mjs';
import { stateRow } from './last-frost.mjs';
import { CROPS, SOURCE } from './shared/crops.js';
import * as F from './shared/frost.js';

const Y = SPRING_YEAR;
const DAY = 86400000;
const TOMATO = CROPS.filter((c) => c.name === 'Tomato');
const [T] = TOMATO;
export const HUB = '/when-to-plant-tomatoes/';

const SRC = {
  osuNews: 'https://u.osu.edu/thenews/2025/05/14/best-time-to-plant-tomatoes-is-late-may/',
  osuSheet: 'https://cfaes.osu.edu/fact-sheet/growing-tomatoes-ohio',
  harris: 'https://harris.agrilife.org/files/2019/03/Vegetable-Planting-Chart-2019.pdf',
  lubbock: 'https://agrilifeextension.tamu.edu/wp-content/uploads/2025/04/Vegetable-Planting-Calendar-1_Compress.pdf',
  planning: 'https://agrilifeextension.tamu.edu/wp-content/uploads/2024/05/planning-a-garden.pdf',
};
const a = (url, text) => `<a href="${url}" rel="noopener">${text}</a>`;

const n = (x) => x.toLocaleString('en-US');
const day = (md) => F.springDate(md, Y).getTime() / DAY;
const date = (x) => new Date(Math.round(x) * DAY);
const span = (from, to) => F.span([date(from), date(to)]);
const mid = (xs) => { const s = [...xs].sort((p, q) => p - q); return s[Math.round((s.length - 1) * 0.5)]; };
const frosty = (s) => ['every', 'most'].includes(F.kind(s));
const pct = (part, all) => Math.round((part / all) * 100);
const on = (m, d) => Date.UTC(Y, m - 1, d) / DAY;
/** Stations whose 1-in-10 last frost has come by a day: from then on a later frost has odds of 1 in 10 or less. */
const safeBy = (stations, x) => stations.filter((s) => day(s.lst32[0]) <= x).length;

const OUT = T.out.map((w) => w * 7), IN = T.indoor.map((w) => w * 7);
/** Planting-out and seed-sowing windows (day numbers) counted from a last-frost day. */
const windows = (frost) => ({ out: [frost + OUT[0], frost + OUT[1]], indoor: [frost + OUT[0] - IN[1], frost + OUT[0] - IN[0]] });

/** From this day on the frost rule is a fair guide. Harris County's own chart opens its ideal window in the second week of March. */
const EARLY = () => on(3, 8);

const cityBy = (d, name, st) => { const c = d.cities.find((x) => x.name === name && x.st === st); if (!c) throw new Error(`no city page for ${name}, ${st}`); return c; };
const biggest = (s, count) => [...s.cities].sort((p, q) => q.pop - p.pop).slice(0, count).sort((p, q) => p.name.localeCompare(q.name));

const tool = () => `<div class="tool" data-tool="zip" data-cities="1" data-crop="Tomato" data-spring-year="${Y}">
<form data-zip-form novalidate><div><label for="zip">ZIP code or city</label><input class="wide" id="zip" name="zip" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="60" placeholder="e.g. 43215 or Dayton, OH" required></div><button class="btn" type="submit">Show my tomato dates</button></form>
<div id="out" aria-live="polite"></div>
<noscript><p class="note">The lookup needs JavaScript. Every city also has its own page with a planting calendar: <a href="/frost-dates/">frost dates by state</a>.</p></noscript>
</div>`;
const CSS_EXTRA = '<style>.tool input.wide{width:100%;letter-spacing:0}.tool form>div{flex:1 1 220px;max-width:22em}.toms td,.toms th{padding:7px 5px}</style>';

function finish({ path, title, description, h1, crumb, body, faq }) {
  const trail = path === HUB ? [['/', 'Home'], [null, crumb]] : [['/', 'Home'], [HUB, 'When to plant tomatoes'], [null, crumb]];
  const ld = path === HUB ? [['/', 'Home'], [path, crumb]] : [['/', 'Home'], [HUB, 'When to plant tomatoes'], [path, crumb]];
  const article = { '@type': 'Article', headline: h1, datePublished: UPDATED.tomatoes, dateModified: UPDATED.tomatoes, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: SITE.url + path };
  return { path, title, description, published: UPDATED.tomatoes, html: page({ path, title, description, body: `${CSS_EXTRA}${crumbs(trail)}\n<h1>${h1}</h1>\n${body}`, nav: path, tool: true, jsonld: [article, crumbLd(ld), faqLd(faq)] }) };
}

const rule = `${T.out[0]} to ${T.out[1]} weeks`;
const unh = a(SOURCE.url, 'University of New Hampshire Extension');

// ---------------------------------------------------------------- national
function stateTable(d) {
  const rows = d.states.map((s) => {
    const r = stateRow(s);
    const local = STATE_PAGES[s.st];
    const name = local ? `<a href="${HUB}${s.slug}/">${esc(s.name)}</a>` : s.cities.length ? `<a href="${s.path}">${esc(s.name)}</a>` : esc(s.name);
    if (r.mid == null) return `<tr><th scope="row">${name}</th><td colspan="3" style="white-space:normal">Too few stations with regular frost for one state date. Use the lookup above</td></tr>`;
    const w = windows(r.mid);
    return `<tr><th scope="row">${name}</th><td>${span(...w.indoor)}</td><td>${span(...w.out)}${w.out[0] < EARLY() ? ' *' : ''}</td><td>${F.fmt(date(r.safe))}</td></tr>`;
  }).join('');
  return `<div class="tw"><table class="toms"><thead><tr><th scope="col">State</th><th scope="col">Start seeds<br>indoors</th><th scope="col">Plant<br>outside</th><th scope="col">Frost after this:<br>1 year in 10</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">Counted from the state's middle NOAA station, ${F.PERIOD}. Mountains, valleys and coasts inside one state can differ by weeks, so use your own ZIP for planting. * The frost rule gives a very early date here, and cool soil can hold tomatoes back after frost has ended. Check your county Extension planting chart first.</p>`;
}

export function tomatoPage(d) {
  const all = d.stations.filter(frosty);
  const gaps = all.map((s) => day(s.lst32[0]) - day(s.lst32[1]));
  const stillRisky = pct(gaps.filter((g) => g > OUT[1]).length, all.length);
  const md = F.mothersDay(Y), m = md.getTime() / DAY;
  const mdRule = pct(all.filter((s) => day(s.lst32[1]) + OUT[0] <= m).length, all.length), mdSafe = pct(safeBy(all, m), all.length);
  const hou = cityBy(d, 'Houston', 'TX'), h = windows(day(hou.stationRec.lst32[1]));
  const faq = [
    ['How many weeks after the last frost can I plant tomatoes?', `${rule} after your typical last frost, says ${unh}. The typical date is the middle of 30 years of records, so half of springs still have a frost after it. At ${stillRisky}% of US stations the odds of another frost are still above 1 in 10 two weeks later. Keep a cover ready, or wait for the safer date.`],
    [`Can I plant tomatoes on Mother's Day in ${Y}?`, `Mother's Day is ${F.fmtLong(md)} in ${Y}. By then the usual one-week wait after the typical last frost is over at ${mdRule}% of US stations with regular frost, and the safer date has passed at ${mdSafe}%. So it depends on where you live: your ZIP result above says which side you are on.`],
    ['When should I start tomato seeds indoors?', `Allow ${T.indoor[0]} to ${T.indoor[1]} weeks from sowing to a plant ready for the garden. Count back from the day you plan to plant out, not from the frost date. <a href="/guides/when-to-start-tomato-seeds-indoors/">Tomato and pepper seed dates by state</a>.`],
    ['What if frost is forecast after I have planted?', 'Cover the plants in the evening when the forecast low is 36°F or below, and uncover them once the morning is above freezing. Plants still in pots can come indoors for the night. <a href="/guides/how-to-protect-plants-from-frost/">How to cover plants for frost</a>.'],
  ];
  const body = `<p class="lead">Plant tomatoes outside ${rule} after your typical last frost. Type your ZIP code or city for your own ${Y} dates: when to start seeds, when to plant out, and the date after which frost comes only 1 year in 10.</p>
${tool()}
<h2>Tomato planting dates ${Y} by state</h2>
${stateTable(d)}
<h2>Early or safe: what the wait buys you</h2>
<p>The typical last frost is a coin flip: half of springs have a frost after it. The safer date is the one only 1 spring in 10 goes past. At the middle US station the two are ${mid(gaps)} days apart.</p>
<ul class="list"><li><b>Plant early</b>, ${rule} after the typical date, if you can cover the plants on a cold night. Even at the end of that window, ${stillRisky}% of stations still have more than 1-in-10 odds of another frost.</li>
<li><b>Plant on the safer date</b> if you will not be there to cover them, or have only a few plants to lose.</li>
<li><b>Either way, read the forecast</b> for the week ahead. The odds come from past years; the forecast is about this one.</li></ul>
<h2>Where the frost date is the wrong guide</h2>
<p>In the warm South, frost can be over long before tomato weather starts. At ${esc(hou.stationRec.name)} in Houston the frost rule gives ${span(...h.out)}. The county's ${a(SRC.harris, 'own planting chart')} puts the ideal time from the second week of March to mid-April, a month later.</p>
<p>Heat closes the window at the other end. Ohio State University Extension says ${a(SRC.osuNews, 'blossoms can drop')} when nights fall below 55°F, and again when days pass 90°F with nights above 75°F. In Texas, county charts add a second planting time in July and August: see <a href="${HUB}texas/">when to plant tomatoes in Texas</a>.</p>
<h2>States with their own page</h2>
<p>These two have published local dates that we could check against the frost records.</p>
${cards(Object.entries(STATE_PAGES).map(([st, p]) => [`${HUB}${d.stateOf(st).slug}/`, d.stateOf(st).name, p.card]))}
${slots(['seedKit', 'frostCloth'])}
${faqHtml(faq)}
<h2>Next</h2>
${cards([['/last-frost-date/', `Last frost date ${Y}`, 'US map, every state, and a city or ZIP search'], ['/guides/when-to-start-seeds-indoors/', 'When to start seeds indoors', 'Weeks to count back, crop by crop'], ['/guides/how-to-protect-plants-from-frost/', 'When to cover plants for frost', 'The temperature to cover at, and how']])}
<p class="src">Timing: ${unh}, ${T.indoor[0]}–${T.indoor[1]} weeks from seed to transplant, planted out ${T.out[0]}–${T.out[1]} weeks after the last frost. Frost odds: NOAA NCEI U.S. Climate Normals ${F.PERIOD}, ${n(all.length)} stations with frost in at least half of years. <a href="/how-we-get-the-dates/">How we get the dates</a>.</p>`;
  return finish({ path: HUB, title: `When to Plant Tomatoes in ${Y}: Dates by ZIP and State`, description: `When to plant tomatoes outside in ${Y}, by ZIP code, city or state: seed-starting dates, planting-out dates and the odds of a frost after you plant.`, h1: `When to plant tomatoes in ${Y}, by ZIP code and state`, crumb: `When to plant tomatoes`, body, faq });
}

// ---------------------------------------------------------------- Ohio
function ohioPage(d) {
  const s = d.stateOf('OH'), st = s.stations.filter(frosty), N = st.length;
  const frost = mid(st.map((x) => day(x.lst32[1]))), safe = mid(st.map((x) => day(x.lst32[0])));
  const w = windows(frost), may15 = on(5, 15), may20 = on(5, 20);
  const north = st.filter((x) => x.lat >= 40.7), central = st.filter((x) => x.lat >= 39.5 && x.lat < 40.7);
  const typ = (xs) => F.fmtLong(date(mid(xs.map((x) => day(x.lst32[1])))));
  const cle = cityBy(d, 'Cleveland', 'OH'), war = cityBy(d, 'Warren', 'OH'), col = cityBy(d, 'Columbus', 'OH');
  const apart = day(war.stationRec.lst32[1]) - day(cle.stationRec.lst32[1]);
  const md = F.mothersDay(Y), m = md.getTime() / DAY;
  const fall = mid(st.map((x) => F.fallDate(x.fst32[1], Y).getTime() / DAY));
  const late = st.filter((x) => day(x.lst32[0]) > may20).sort((p, q) => day(q.lst32[0]) - day(p.lst32[0]));
  const sowFor = [may15 - IN[1], may15 - IN[0]];
  const faq = [
    [`Can I plant tomatoes on Mother's Day in Ohio?`, `Mother's Day is ${F.fmtLong(md)} in ${Y}. By that day the odds of another frost are 1 in 10 or less at ${safeBy(st, m)} of ${N} Ohio stations. It is a fair bet in the warmer places if you have a cover ready, and early for the rest.`],
    ['When should I start tomato seeds indoors in Ohio?', `To have plants ready for ${F.fmtLong(date(may15))}, sow between ${F.fmtLong(date(sowFor[0]))} and ${F.fmtLong(date(sowFor[1]))}. That allows ${T.indoor[0]} to ${T.indoor[1]} weeks to grow a transplant (${unh}).`],
    ['Is June too late to plant tomatoes in Ohio?', `Not for most varieties. From ${F.fmtLong(date(on(6, 10)))} to the typical first fall frost, ${F.fmtLong(date(fall))} at the middle Ohio station, there are ${Math.round(fall - on(6, 10))} days. Compare that with the days to maturity on the plant label, which are usually counted from planting out.`],
  ];
  const rows = biggest(s, 20).map((c) => { const r = c.stationRec, x = windows(day(r.lst32[1])); return `<tr><th scope="row"><a href="${c.path}">${esc(c.name)}</a></th><td>${span(...x.indoor)}</td><td>${span(...x.out)}</td><td>${F.mdShort(r.lst32[0])}</td></tr>`; }).join('');
  const body = `<p class="lead">Mid-May suits most of Ohio. By ${F.fmtLong(date(may15))} the odds of another frost are 1 in 10 or less at ${safeBy(st, may15)} of the state's ${N} NOAA stations; by May 20, at ${safeBy(st, may20)}.</p>
<div class="answer"><ul class="kv">
<li><span>Start seeds indoors</span><b>${span(...sowFor)}</b><small>for plants ready in mid-May</small></li>
<li><span>Early, cover ready</span><b>${span(...w.out)}</b><small>${rule} after the typical last frost at the middle Ohio station, ${F.fmtLong(date(frost))}</small></li>
<li><span>Most gardens</span><b>From ${F.fmtLong(date(may15))}</b><small>a ${F.fmtDay(date(may15)).split(',')[0]} in ${Y}</small></li>
<li><span>Coldest spots</span><b>From late May</b><small>${late.length ? `at ${late.slice(0, 3).map((x) => esc(x.name)).join(', ')} the 1-in-10 frost date runs to ${F.fmtLong(date(day(late[late.length - 1].lst32[0])))} or later` : 'low valleys and high ground'}</small></li>
</ul></div>
<h2>Why Ohio State says mid-May and May 20</h2>
<p>Ohio State University Extension gives two dates for central Ohio. Its ${a(SRC.osuSheet, 'tomato fact sheet')} puts planting around mid-May; its ${a(SRC.osuNews, 'May 2025 article')} says May 20 or after. Both say the odds of frost on that date are still 50 percent or less, falling about 10 points a week.</p>
<p>NOAA's ${F.PERIOD} records are kinder than that. At the Columbus airport, half of springs had their last 32°F night by ${F.mdLong(col.stationRec.lst32[1])}, and only 1 in 10 had one after ${F.mdLong(col.stationRec.lst32[0])}. By May 20, only ${N - safeBy(st, may20)} of ${N} Ohio stations still have more than 1-in-10 odds.</p>
<p>So is waiting for May 20 pointless? No. Frost is not the only thing that stops a tomato: the same Extension pages warn that blossoms can drop when nights fall below 55°F. And a thermometer at an airport can miss frost in a low garden. Mid-May is a good target; May 20 costs you a few days and saves you some worry.</p>
<h2>North or south matters less than the lake</h2>
<p>The Extension rule is a week earlier in southern Ohio and a week later in the north. The records show a different pattern. The middle station in northern Ohio (${north.length} stations) has its typical last frost on ${typ(north)}. In central Ohio (${central.length} stations) it is ${typ(central) === typ(north) ? 'the same day' : typ(central)}.</p>
<p>The big gap is inside the north. ${esc(cle.stationRec.name)}, on Lake Erie, has its typical last frost on ${F.mdLong(cle.stationRec.lst32[1])}. ${esc(war.stationRec.name)}, inland to the southeast, has it on ${F.mdLong(war.stationRec.lst32[1])}, ${apart} days later. If you garden near the shore, frost ends early but nights can still be cool. If you garden in the northeast away from the lake, give it until late May.</p>
<h2>Tomato dates for Ohio cities, spring ${Y}</h2>
<div class="tw"><table class="toms"><thead><tr><th scope="col">City</th><th scope="col">Start seeds<br>indoors</th><th scope="col">Early planting,<br>cover ready</th><th scope="col">Frost after this:<br>1 year in 10</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">The 20 largest Ohio cities with a page here. Early planting is ${rule} after the typical last frost at the station nearest the city. All <a href="${s.path}">${s.cities.length} Ohio cities</a> have the full odds and a calendar for ${CROPS.length} crops.</p>
<h2>Another place in Ohio</h2>
${tool()}
<h2>In fall, stop the plant before the frost does</h2>
<p>The Ohio State fact sheet suggests cutting the top 4 inches off tall (indeterminate) tomato plants about a month before the first fall frost. The typical first frost at the middle Ohio station is ${F.fmtLong(date(fall))}, which puts that job around ${F.fmtLong(date(fall - 30))}.</p>
${slots(['seedKit', 'frostCloth'])}
${faqHtml(faq)}
<h2>Next</h2>
${cards([[HUB, `When to plant tomatoes in ${Y}`, 'Every state, and what the wait buys you'], [s.path, 'Ohio frost dates', `${s.cities.length} cities with last and first frost`], ['/guides/how-to-protect-plants-from-frost/', 'When to cover plants for frost', 'The temperature to cover at, and how']])}
<p class="src">Ohio advice: ${a(SRC.osuSheet, 'Growing Tomatoes in Ohio, HYG-1624')} (updated November 2026) and ${a(SRC.osuNews, 'Best time to plant tomatoes is late May')} (Fairfield County, May 2025), read December 22, 2026. "Northern" here means stations north of 40.7° latitude, about Mansfield; "central" is from 39.5° to there. Frost odds: NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>`;
  return finish({ path: `${HUB}ohio/`, title: `When to Plant Tomatoes in Ohio: ${Y} Dates by City`, description: `Mid-May suits most of Ohio. Tomato planting dates for 20 Ohio cities, why Ohio State says both mid-May and May 20, and what frost records show.`, h1: `When to plant tomatoes in Ohio in ${Y}`, crumb: 'Ohio', body, faq });
}

// ---------------------------------------------------------------- Texas
const LUBBOCK_DAYS = 70; // "Days to Maturity: 70" on the Lubbock calendar's tomato card
function texasPage(d) {
  const s = d.stateOf('TX');
  const hou = cityBy(d, 'Houston', 'TX'), lub = cityBy(d, 'Lubbock', 'TX'), dal = cityBy(d, 'Dallas', 'TX'), ama = cityBy(d, 'Amarillo', 'TX');
  const w = (c) => windows(day(c.stationRec.lst32[1]));
  const fallEnd = (c) => F.addDays(F.fallDate(c.stationRec.fst32[0], Y), -LUBBOCK_DAYS);
  const list = biggest(s, 24);
  const rows = list.map((c) => {
    const r = c.stationRec, name = `<th scope="row"><a href="${c.path}">${esc(c.name)}</a></th>`;
    if (!frosty(r)) return `<tr>${name}<td style="white-space:normal">Most years no frost *</td><td>${F.mdShort(r.lst32[0])}</td><td style="white-space:normal">No frost most years</td></tr>`;
    const x = w(c);
    return `<tr>${name}<td>${span(...x.out)}${x.out[0] < EARLY() ? ' *' : ''}</td><td>${F.mdShort(r.lst32[0])}</td><td>${F.fmt(fallEnd(c))}</td></tr>`;
  }).join('');
  const faq = [
    ['When should I plant tomatoes in North Texas?', `At ${esc(dal.stationRec.name)} in Dallas the typical last frost is ${F.mdLong(dal.stationRec.lst32[1])}, so the ${T.out[0]}-to-${T.out[1]}-week rule gives ${span(...w(dal).out)}. Only 1 spring in 10 has a frost after ${F.mdLong(dal.stationRec.lst32[0])}. Outer suburbs run later: check your own ZIP above.`],
    ['When do I plant tomatoes in Houston?', `Harris County's chart shows the ideal time from the second week of March to mid-April, with the last week of February possible but marginal. For a second crop it shows the last week of July and the first week of August.`],
    ['Can I plant tomatoes in July in Texas?', `Yes, as a second crop. Lubbock County's calendar lists transplants for July 9–24 and Harris County's chart marks late July to early August. New plants need shade and water in that heat; Harris County notes that summer plantings do better with shading while they establish.`],
  ];
  const body = `<p class="lead">Texas has two tomato seasons. Spring planting runs from about March on the Gulf Coast to late April in the Panhandle. A second planting goes in around July and ripens before the fall frost.</p>
<h2>What two Texas counties publish</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Place</th><th scope="col">Spring planting</th><th scope="col">Second planting</th><th scope="col">Frost rule alone</th></tr></thead><tbody>
<tr><th scope="row">${a(SRC.harris, 'Houston')} (Harris County)</th><td>Ideal: second week of March to mid-April. Marginal: from the last week of February, and to the end of April</td><td>Ideal: last week of July to first week of August. Marginal: a week or so either side</td><td>${span(...w(hou).out)}</td></tr>
<tr><th scope="row">${a(SRC.lubbock, 'Lubbock')} (Lubbock County)</th><td>Set out plants April 15–30</td><td>Set out plants July 9–24</td><td>${span(...w(lub).out)}</td></tr>
</tbody></table></div>
<p class="cap">Both are Texas A&amp;M AgriLife Extension county charts. Houston's weeks are read off a colored bar chart, so take them as about a week either way; its heading says dates are for seeds unless noted, and the tomato row has no note. "Frost rule alone" is ${rule} after the typical last frost at the NOAA station we use for each city.</p>
<p>Look at the last column. In Lubbock the frost rule and the county agree to within a few days. In Houston the rule is a month too early. The typical last frost there is ${F.mdLong(hou.stationRec.lst32[1])}, but Texas A&amp;M's ${a(SRC.planning, 'garden planning guide')} says warm-season crops will not grow while the soil is cool. So the farther south you are, the less the frost date tells you.</p>
<h2>Your dates</h2>
${tool()}
<h2>Tomato dates for Texas cities, ${Y}</h2>
<div class="tw"><table class="toms"><thead><tr><th scope="col">City</th><th scope="col">Spring planting<br>by frost</th><th scope="col">Frost after this:<br>1 year in 10</th><th scope="col">Second crop:<br>plant before</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="cap">The 24 largest Texas cities with a page here. * Early by frost alone. Cool soil can hold plants back at this time of year, so check a county chart too: Houston's opens its ideal window in the second week of March. "Plant before" counts ${LUBBOCK_DAYS} days, the time to maturity on Lubbock's tomato list, back from an early first frost (1 year in 10). It is the last date for any ripe fruit in such a year. Planting some weeks earlier gives you a longer harvest, and Houston's chart ends its ideal window in the first week of August. All <a href="${s.path}">${s.cities.length} Texas cities</a>.</p>
<h2>Why there is a gap in summer</h2>
<p>Very hot weather stops tomatoes from setting fruit. Ohio State University Extension puts numbers on it: ${a(SRC.osuNews, 'blossoms can drop')} when days are above 90°F and nights stay above 75°F. A spring crop has to set its fruit before that weather arrives, so a late start costs you tomatoes.</p>
<h2>One thing to know about the Lubbock calendar</h2>
<p>It disagrees with itself on the second crop. The tomato card says to set plants out July 9–24, while the bar chart on an earlier page draws the same step in August. The frost records favor July. An early first frost in Lubbock comes on ${F.mdLong(lub.stationRec.fst32[0])}, and ${LUBBOCK_DAYS} days before that is ${F.fmtLong(fallEnd(lub))}. In Amarillo it is ${F.fmtLong(fallEnd(ama))}.</p>
${slots(['seedKit', 'frostCloth'])}
${faqHtml(faq)}
<h2>Next</h2>
${cards([[HUB, `When to plant tomatoes in ${Y}`, 'Every state, and what the wait buys you'], [s.path, 'Texas frost dates', `${s.cities.length} cities with last and first frost`], ['/guides/first-frost-date/', 'First frost date', 'The date that ends the second crop']])}
<p class="src">Sources, read December 22, 2026: Harris County ${a(SRC.harris, 'Vegetable Garden Planting Dates')} (2019 file); ${a(SRC.lubbock, 'Lubbock TX (Zone 7) Planting Calendar')} (updated January 2021); Texas A&amp;M AgriLife ${a(SRC.planning, 'Planning a Garden, EHT-074')} (June 2014). Frost odds: NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>`;
  return finish({ path: `${HUB}texas/`, title: `When to Plant Tomatoes in Texas: ${Y} Dates by City`, description: `Texas has two tomato seasons. Spring and second-crop planting dates for 24 Texas cities, with the Houston and Lubbock county charts compared.`, h1: `When to plant tomatoes in Texas in ${Y}`, crumb: 'Texas', body, faq });
}

/** Add a state only with its own published planting advice to compare; `card` is its line on other pages. */
export const STATE_PAGES = {
  OH: { build: ohioPage, card: 'Mid-May or May 20? 20 cities, and the Lake Erie effect' },
  TX: { build: texasPage, card: 'Two seasons: spring and July. 24 cities' },
};
export const tomatoPages = (d) => [tomatoPage(d), ...Object.values(STATE_PAGES).map((p) => p.build(d))];
/** The tomato page to link from a state's own pages. */
export const tomatoLink = (st, slug) => (STATE_PAGES[st] ? `${HUB}${slug}/` : HUB);
