import { SPRING_YEAR } from '../config.mjs';
import { F, bigCities, everyStations, gapDays, link, median } from '../guides.mjs';

// The explainer. The page that answers "last frost date <year>" and "by ZIP code" is /last-frost-date/;
// this one explains what the date means and how it is worked out, and sends date-seekers there.
export default {
  slug: 'last-frost-date',
  order: 2,
  published: '2026-12-16',
  updated: '2026-12-21',
  title: 'Last Frost Date Meaning: How It Is Worked Out',
  description: 'What a last frost date means, how NOAA works it out from 30 years of station records, why charts disagree, and which date to plant by. With 20 big cities.',
  h1: 'What a last frost date means and how it is worked out',
  card: 'How the date is calculated, and which one to use',
  lede: 'A last frost date is not a forecast. It is a summary of 30 springs at one weather station. Knowing how it is made tells you how much to trust it.',
  body: (d) => {
    const big = bigCities(d, 20).sort((a, b) => a.name.localeCompare(b.name));
    const ev = everyStations(d);
    const spread = median(ev.map((x) => gapDays(x.lst32[1], x.lst32[0])));
    return `<div class="answer"><p class="big">Looking for your ${SPRING_YEAR} date?</p>
<p class="sub"><a href="/last-frost-date/"><b>Last frost date ${SPRING_YEAR} by ZIP code</b></a>: type a ZIP code or city and get the typical and the safer date, with a US map and every state.</p></div>
<h2>What it means</h2>
<p>The last frost date is the last night in spring when the low reaches 32°F. The number most charts call "the last frost date" is the median: half of springs have their last frost before it, half after.</p>
<h2>How it is worked out</h2>
<ol class="list"><li><b>A thermometer about 5 feet up.</b> Each weather station records the lowest temperature of every day.</li>
<li><b>One date per spring.</b> For each year, the last day the low reached 32°F is noted. NOAA does the same for 36°F (light frost) and 28°F (hard freeze).</li>
<li><b>30 springs.</b> NOAA's current normals use ${F.PERIOD}. Gaps in a station's record are filled from nearby stations.</li>
<li><b>Odds, not one date.</b> NOAA turns those dates into probabilities: the dates with a 90%, 50% and 10% chance of a later frost. It updates them every 10 years. <a href="/how-we-get-the-dates/">Our full method</a>.</li></ol>
<p>At the ${ev.length.toLocaleString('en-US')} stations where frost comes every year, the 10% date (only 1 spring in 10 has a frost after it) falls a median of <b>${spread} days</b> after the typical date. That gap is why gardeners often plant tender crops 1 to 2 weeks after the typical date. <a href="/guides/frost-date-probabilities/">How the odds work</a>.</p>
<h2>Why frost date charts disagree</h2>
<ul class="list"><li><b>Different stations.</b> A valley station and a hilltop one a few miles apart can be weeks apart. Every page here names its station and its distance.</li>
<li><b>Different years.</b> Older charts use earlier 30-year periods, such as 1981–2010, which give different dates.</li>
<li><b>Different temperatures.</b> Some charts use 32°F, others 28°F or 36°F. <a href="/guides/frost-vs-freeze/">Frost vs freeze</a>.</li>
<li><b>Different odds.</b> Some show the median, some the safer 10% date, some do not say.</li></ul>
<h2>Last frost dates in big cities</h2>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last frost</th><th scope="col">1 year in 10 after</th></tr></thead><tbody>${big.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst32[0])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}, the station nearest each city with a long record. Each city page names its station. Every state: <a href="/last-frost-date/">last frost date ${SPRING_YEAR} by state</a>.</p>
<h2>What to do with it</h2>
<ol class="list"><li><b>Find your date</b> on the <a href="/last-frost-date/">${SPRING_YEAR} last frost page</a>, by ZIP code or city.</li>
<li><b>Count back</b> to start seeds indoors: 6 to 8 weeks for tomatoes, 8 to 10 for peppers. <a href="/guides/when-to-start-seeds-indoors/">The full seed-starting chart</a>.</li>
<li><b>Plant hardy crops early</b>: peas, spinach, onions and the cabbage family go out 2 to 6 weeks before it.</li>
<li><b>Plant tender crops after it</b>, and keep a cover ready. <a href="/guides/how-to-protect-plants-from-frost/">When to cover plants for frost</a>.</li></ol>`;
  },
  faq: [
    ['How is the last frost date calculated?', 'From 30 years of daily lows at one weather station. For each spring the last night at 32°F or below is noted, and NOAA turns those dates into odds: a typical (median) date, and dates with a 10% and a 90% chance of a later frost.'],
    ['Why do frost date charts give different dates?', 'They use different stations, different 30-year periods, different temperatures (36, 32 or 28°F) or a different level of odds. Check which station and which odds a chart uses.'],
    ['Is the last frost date the same every year?', 'No. The real date moves by weeks. That is why we show the date only 1 spring in 10 goes past, not just the typical one.'],
    ['Can it frost after the last frost date?', 'Yes. After the typical (median) date, a frost still happens in about half of springs. After the 10% date, it happened in about 1 spring in 10 during 1991–2020.'],
  ],
  related: ['/last-frost-date/', '/guides/frost-date-probabilities/', '/guides/when-to-start-seeds-indoors/'],
};
