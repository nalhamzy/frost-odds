import { F, bigCities, link } from '../guides.mjs';

export default {
  slug: 'first-frost-date',
  order: 3,
  published: '2026-12-16',
  title: 'First Frost Date: When Fall\'s First Freeze Comes',
  description: 'When to expect the first fall frost, the early date to plan by, and typical and early first frost dates for 20 big US cities from NOAA 1991–2020 records.',
  h1: 'First frost date: when fall\'s first freeze comes',
  card: 'The early date to plan your harvest by',
  lede: 'The first fall frost ends the season for tomatoes, peppers, squash and basil. NOAA\'s records give the typical date and an early date that comes 1 year in 10.',
  tool: true,
  body: (d) => {
    const big = bigCities(d, 20).sort((a, b) => a.name.localeCompare(b.name));
    return `<h2>First vs last frost</h2>
<p>The <b>last frost</b> is the last 32°F night of spring; the <b>first frost</b> is the first 32°F night of fall. The days between them are the freeze-free <a href="/guides/growing-season-length/">growing season</a>. NOAA gives odds for both. For fall, the 10% date is the early one: 1 year in 10 has a frost on or before it.</p>
<h2>First frost dates in big cities</h2>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">1 year in 10 by</th><th scope="col">Typical first frost</th></tr></thead><tbody>${big.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.fst32[0])}</td><td>${F.mdShort(c.stationRec.fst32[1])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>
<h2>Planning around it</h2>
<ul class="list"><li><b>Late plantings</b>: a crop needs its "days to maturity" (on the seed packet) before the first frost. Count back from the early (10%) date, not the typical one.</li>
<li><b>Fall crops</b>: hardy greens and cabbage-family crops planted in late summer keep growing after light frosts.</li>
<li><b>Before a forecast frost</b>: pick ripe tender crops, or cover the plants overnight. <a href="/guides/how-to-protect-plants-from-frost/">How to cover plants</a>.</li></ul>
<p>A frost on plants can come a little before the first 32°F night, on clear, calm nights when the air at 5 feet is in the mid-30s. Each city page also shows the first 36°F date. <a href="/guides/frost-vs-freeze/">Frost vs freeze</a>.</p>`;
  },
  faq: [
    ['When is the first frost?', 'It depends on where you are. In NOAA\'s 1991–2020 normals the typical first frost runs from late August in interior Alaska and September in much of the West and the northern states, to January, or almost never, in parts of Florida, the Gulf Coast, Arizona and California. Type your ZIP code above for your typical and early dates.'],
    ['What is the difference between the first and last frost date?', 'The last frost date is the end of the frost season in spring; the first frost date is its start in fall. Plants that cannot take frost have to grow between the two.'],
  ],
  related: ['/guides/last-frost-date/', '/guides/growing-season-length/', '/guides/frost-vs-freeze/'],
};
