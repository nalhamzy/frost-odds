import { F, bigCities, city, esc, everyStations, gapDays, link, median } from '../guides.mjs';

export default {
  slug: 'frost-date-probabilities',
  order: 1,
  published: '2026-12-16',
  title: 'Frost Date Odds: What 10%, 50% and 90% Mean',
  description: 'A frost date is a probability, not a promise. What the 10%, 50% and 90% last and first frost dates mean, with real NOAA numbers, and which to plant by.',
  h1: 'Frost date odds: what 10%, 50% and 90% mean',
  card: 'Which of the three dates to plant by',
  lede: 'NOAA does not publish one last frost date for a place. It publishes odds: the date by which a frost is likely, very likely or almost certainly over. Here is how to read them.',
  body: (d) => {
    const den = city(d, 'Denver', 'CO') || bigCities(d, 1)[0];
    const s = den.stationRec;
    const ev = everyStations(d);
    const spread = median(ev.map((x) => gapDays(x.lst32[1], x.lst32[0])));
    const spread90 = median(ev.map((x) => gapDays(x.lst32[2], x.lst32[0])));
    const wide = [...bigCities(d, 40)].sort((a, b) => gapDays(b.stationRec.lst32[1], b.stationRec.lst32[0]) - gapDays(a.stationRec.lst32[1], a.stationRec.lst32[0])).slice(0, 5);
    return `<h2>The three spring dates</h2>
<p>For spring, NOAA's 1991–2020 normals give the date at several probability levels. NOAA's method defines each one as the chance that the last 32°F night comes <i>on or after</i> that date:</p>
<ul class="list"><li><b>90% date</b>: 9 years in 10 still have a frost on or after it. This is the early date; planting tender crops then is a gamble you will usually lose.</li>
<li><b>50% date</b>: the median. Half of springs have their last frost before it and half after. Most "last frost date" charts show only this one.</li>
<li><b>10% date</b>: only 1 year in 10 has a frost after it. This is the safe date for tender plants.</li></ul>
<h2>A real example: ${link(den)}</h2>
<p>NOAA station ${esc(s.name)} (${esc(s.id)}) gives:</p>
<div class="tw"><table><thead><tr><th scope="col">Probability</th><th scope="col">Last spring frost (32°F)</th><th scope="col">First fall frost (32°F)</th></tr></thead><tbody>
<tr><th scope="row">90%</th><td>${F.mdLong(s.lst32[2])}</td><td>${F.mdLong(s.fst32[2])}</td></tr>
<tr><th scope="row">50% (typical)</th><td>${F.mdLong(s.lst32[1])}</td><td>${F.mdLong(s.fst32[1])}</td></tr>
<tr><th scope="row">10%</th><td>${F.mdLong(s.lst32[0])}</td><td>${F.mdLong(s.fst32[0])}</td></tr></tbody></table></div>
<p class="cap">Source: NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>
<p>So in ${esc(den.name)} the last frost is typically ${F.mdLong(s.lst32[1])}, but planting tomatoes on that day loses them in about half of springs. Waiting until ${F.mdLong(s.lst32[0])} cuts the risk to 1 year in 10. In 8 years of 10 the last frost falls between ${F.mdLong(s.lst32[2])} and ${F.mdLong(s.lst32[0])}.</p>
<h2>Fall runs the other way</h2>
<p>For the first fall frost, NOAA gives the chance that it comes <i>on or before</i> the date. The 10% date is the early one: 1 year in 10 has frost by then. If you want ripe tomatoes before the first frost, count back from the 10% fall date, not the typical one.</p>
<h2>How wide is the gap?</h2>
<p>Across the ${ev.length.toLocaleString('en-US')} stations in the 50 states and DC where frost comes every year, the median gap between the typical (50%) and safe (10%) last frost dates is <b>${spread} days</b>, and the whole 90%-to-10% range spans a median of <b>${spread90} days</b>. In some big cities the gap is wider:</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last frost</th><th scope="col">1 year in 10 after</th><th scope="col">Gap</th></tr></thead><tbody>${wide.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst32[0])}</td><td>${gapDays(c.stationRec.lst32[1], c.stationRec.lst32[0])} days</td></tr>`).join('')}</tbody></table></div>
<h2>Which date to plan by</h2>
<ul class="list"><li><b>Frost-tolerant crops</b> (peas, spinach, lettuce, onions, cabbage family) go out weeks <i>before</i> the typical date; a light frost does not kill them.</li>
<li><b>Tender crops</b> (tomatoes, peppers, squash, basil, beans): plant after the typical date if you can cover them on a cold night, or after the 10% date if you cannot.</li>
<li><b>Starting seeds indoors</b>: count back from the date you plan to plant out. Every city page has a calendar for both dates.</li></ul>
<h2>Where frost does not come every year</h2>
<p>In warm places, NOAA's dates describe only the years that have a frost. Our pages show the yearly chance alongside the dates. Where 32°F happens in fewer than 1 year in 10, NOAA publishes no dates at all, and our pages say "frost is rare".</p>`;
  },
  faq: [
    ['Is the last frost date the date of the last frost?', 'No. It is a statistic from 30 years of records. The real last frost moves by weeks from year to year, which is why the odds matter more than any single date.'],
    ['Why does my seed packet say a different date?', 'Packets and charts usually show one date, often the median or a rounded date for a whole region. NOAA\'s station odds are more local, and the late (10%) date is often 1 to 3 weeks after the median.'],
    ['Does the 10% date guarantee no frost?', 'No. It means a frost after that date happened in about 1 year in 10 at that station during 1991–2020. Watch the forecast, too.'],
  ],
  related: ['/guides/last-frost-date/', '/guides/first-frost-date/', '/how-we-get-the-dates/'],
};
