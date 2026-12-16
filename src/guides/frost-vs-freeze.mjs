import { F, bigCities, everyStations, gapDays, link, median } from '../guides.mjs';

export default {
  slug: 'frost-vs-freeze',
  order: 6,
  published: '2026-12-16',
  title: 'Frost vs Freeze: 36°F, 32°F and 28°F Explained',
  description: 'Frost and freeze are not the same: what a light frost, a freeze and a hard freeze mean for plants, and how far apart those dates fall, from NOAA records.',
  h1: 'Frost vs freeze: what is the difference?',
  card: 'Light frost, freeze and hard freeze',
  lede: 'Frost is ice crystals on plants. A freeze is the air itself dropping to 32°F or below. They often come together, but not always, and plants care about the difference.',
  body: (d) => {
    const ev = everyStations(d).filter((s) => s.lst36 && s.lst28);
    const g3632 = median(ev.map((s) => gapDays(s.lst32[1], s.lst36[1])));
    const g3228 = median(ev.map((s) => gapDays(s.lst28[1], s.lst32[1])));
    const ex = bigCities(d, 30).filter((c) => c.stationRec.lst36 && c.stationRec.lst28).slice(0, 8);
    return `<h2>Three temperatures that matter</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Night low</th><th scope="col">Common name</th><th scope="col">What happens</th></tr></thead><tbody>
<tr><th scope="row">33–36°F</th><td>Light frost</td><td>The air stays above freezing, but on clear, calm nights leaves and grass can drop below 32°F and frost forms on them. Tender plants can be damaged.</td></tr>
<tr><th scope="row">32°F or below</th><td>Freeze</td><td>The standard "frost date" threshold. Tender plants such as tomatoes, peppers, squash and basil are killed or badly hurt.</td></tr>
<tr><th scope="row">28°F or below</th><td>Hard freeze</td><td>Most garden crops are damaged, including many hardy ones if it lasts. The National Weather Service notes that extended periods below 28°F can damage most crop and garden plants.</td></tr></tbody></table></div>
<p class="cap">Temperatures are measured about 5 feet above the ground. Warning names and criteria vary between National Weather Service offices; see <a href="https://www.weather.gov/safety/cold-ww" rel="noopener">weather.gov</a>.</p>
<h2>How far apart are the dates?</h2>
<p>NOAA's 1991–2020 normals give last and first dates for all three temperatures. Across ${ev.length.toLocaleString('en-US')} stations where frost comes every year, the typical last 36°F night comes a median of <b>${g3632} days</b> after the last 32°F night, and the last 28°F night a median of <b>${g3228} days</b> before it.</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Last 28°F</th><th scope="col">Last 32°F</th><th scope="col">Last 36°F</th></tr></thead><tbody>${ex.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst28[1])}</td><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst36[1])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">Typical (median) dates, NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>
<h2>What it means for planting</h2>
<ul class="list"><li>Hardy crops that go out before the last frost (peas, spinach, onions, the cabbage family) handle light frosts. A hard freeze can still hurt young transplants.</li>
<li>Tender crops need the last 32°F night behind them; for extra margin, wait until the 36°F date or the safer 10% date.</li>
<li>Every city page shows all three temperatures. <a href="/frost-dates/">Find your city</a>.</li></ul>`;
  },
  faq: [
    ['Can you have frost above 32 degrees?', 'Yes. On clear, calm nights, leaves and ground lose heat to the sky and can fall below freezing while the air at 5 feet, where thermometers sit, reads 33 to 36°F.'],
    ['What is a hard freeze?', 'Usually a low of 28°F or colder. NOAA\'s normals give dates for 28°F as well as 32°F; our city pages show both.'],
  ],
  related: ['/guides/how-to-protect-plants-from-frost/', '/guides/frost-date-probabilities/', '/guides/first-frost-date/'],
};
