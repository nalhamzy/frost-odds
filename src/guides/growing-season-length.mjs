import { F, bigCities, link } from '../guides.mjs';

export default {
  slug: 'growing-season-length',
  order: 8,
  published: '2026-12-16',
  title: 'Growing Season Length: Frost-Free Days by City',
  description: 'How many frost-free days you get between the last spring and first fall frost, with NOAA odds for big US cities, and how to use it with days to maturity.',
  h1: 'Growing season length: how many frost-free days you get',
  card: 'Frost-free days, and what fits in them',
  lede: 'The growing season is the run of days between the last 32°F night in spring and the first in fall. It decides which crops have time to ripen.',
  tool: true,
  body: (d) => {
    const big = bigCities(d, 40).filter((c) => c.stationRec.gsl32);
    const sorted = [...big].sort((a, b) => a.stationRec.gsl32[1] - b.stationRec.gsl32[1]);
    const rows = [...sorted.slice(0, 6), ...sorted.slice(-6)];
    return `<h2>Season length as odds</h2>
<p>NOAA's 1991–2020 normals give the freeze-free season at several odds. The number to plan by is the one you get in 9 years out of 10: a crop that fits inside it will ripen in almost every year.</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Half of years<br><small>at least</small></th><th scope="col">9 years in 10<br><small>at least</small></th></tr></thead><tbody>${rows.map((c) => `<tr><th scope="row">${link(c)}</th><td>${c.stationRec.gsl32[1]} days</td><td>${c.stationRec.gsl32[2]} days</td></tr>`).join('')}</tbody></table></div>
<p class="cap">The six shortest and six longest seasons among the 40 biggest cities with a frost every year. NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>
<h2>Using it with days to maturity</h2>
<p>Seed packets list "days to maturity", usually counted from planting out (for transplants) or from sowing. Add some days for harvest time, and compare with your season:</p>
<ol class="list"><li>Find your season in the <a href="/">ZIP lookup</a> or your <a href="/frost-dates/">city page</a>.</li>
<li>Tender crops can only use the season itself: from planting out after the last frost to the first frost.</li>
<li>Hardy crops get extra time: they can go out before the last frost and keep growing after light frosts in fall.</li>
<li>Short season? Start tender crops indoors and pick faster varieties. <a href="/guides/when-to-start-seeds-indoors/">When to start seeds indoors</a>.</li></ol>`;
  },
  faq: [
    ['How long is the growing season?', 'In NOAA\'s 1991–2020 normals it ranges from under 100 days (in half of years) at high mountain stations, mostly in the West, to the whole year in parts of Florida, Texas, Arizona, California and Hawaii. Type your ZIP code above to see yours, with the odds.'],
    ['What counts as the growing season?', 'Here it is the freeze-free period: the days between the last 32°F night in spring and the first in fall, as NOAA defines it.'],
  ],
  related: ['/guides/first-frost-date/', '/guides/last-frost-date/', '/guides/what-planting-zone-am-i-in/'],
};
