import { SPRING_YEAR } from '../config.mjs';
import { F, bigCities, link } from '../guides.mjs';

export default {
  slug: 'last-frost-date',
  order: 2,
  published: '2026-12-16',
  updated: '2026-12-20',
  title: 'Last Frost Date: What It Is and How to Find Yours',
  description: `How the last spring frost date works, how to look yours up by ZIP code, and typical and late last frost dates for 20 big US cities from NOAA records.`,
  h1: 'Last frost date: what it is and how to find yours',
  card: 'Typical and late dates for 20 big cities',
  lede: 'Your last frost date is the point in spring after which a 32°F night becomes unlikely. It sets your whole planting season. Type your ZIP code to see yours.',
  tool: true,
  body: (d) => {
    const big = bigCities(d, 20).sort((a, b) => a.name.localeCompare(b.name));
    return `<p>Only want this spring's dates? <a href="/last-frost-date/">Last frost date ${SPRING_YEAR}</a> has the US map, every state and a city search.</p>
<h2>What it means</h2>
<p>The last frost date is the last night in spring when the low reaches 32°F. Weather stations measure it about 5 feet above the ground. NOAA collects 30 years of these dates for each station and turns them into odds. The number most charts call "the last frost date" is the median: half of springs have their last frost before it, half after.</p>
<p>Because half of springs have a later frost, gardeners often plant tender crops 1 to 2 weeks after it, or wait for the date that only 1 spring in 10 goes past. <a href="/guides/frost-date-probabilities/">How the odds work</a>.</p>
<h2>Last frost dates in big cities</h2>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last frost</th><th scope="col">1 year in 10 after</th></tr></thead><tbody>${big.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst32[0])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}, the station nearest each city with a long record. Each city page names its station.</p>
<h2>What to do with it</h2>
<ol class="list"><li><b>Find your date</b> with the ZIP lookup above, or your city in the <a href="/frost-dates/">state list</a>.</li>
<li><b>Count back</b> to start seeds indoors: 6 to 8 weeks for tomatoes, 8 to 10 for peppers. <a href="/guides/when-to-start-seeds-indoors/">The full seed-starting chart</a>.</li>
<li><b>Plant hardy crops early</b>: peas, spinach, onions and the cabbage family go out 2 to 6 weeks before it.</li>
<li><b>Plant tender crops after it</b>, and keep a cover ready. <a href="/guides/how-to-protect-plants-from-frost/">Protecting plants from a late frost</a>.</li></ol>
<p>Every result includes a calendar for spring ${SPRING_YEAR} counted from your date.</p>`;
  },
  faq: [
    ['How do I find my last frost date by ZIP code?', 'Type the ZIP code into the lookup at the top of this page. It matches the ZIP to a nearby NOAA weather station and shows the typical date, the late and early dates, and the distance to the station.'],
    ['Is the last frost date the same every year?', 'No. The real date moves by weeks. That is why we show the date only 1 spring in 10 goes past, not just the typical one.'],
    ['Can it frost after the last frost date?', 'Yes. After the typical (median) date, a frost still happens in about half of springs. After the 10% date, it happened in about 1 spring in 10 during 1991–2020.'],
  ],
  related: ['/guides/frost-date-probabilities/', '/guides/when-to-start-seeds-indoors/', '/guides/first-frost-date/'],
};
