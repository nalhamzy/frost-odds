import { F, bigCities, link } from '../guides.mjs';

export default {
  slug: 'how-to-protect-plants-from-frost',
  order: 4,
  published: '2026-12-16',
  title: 'How to Protect Plants From Frost: Covers That Work',
  description: 'How to protect plants on a frost night: what to cover them with, when covers go on and come off, why plastic needs care, and what the warnings mean.',
  h1: 'How to protect plants from frost',
  card: 'Covers, timing and what the warnings mean',
  lede: 'A late spring frost or an early fall one can kill tender plants in one night. A cover put on in the evening and taken off the next morning saves most of them.',
  slots: ['frostCloth'],
  body: (d) => {
    const ex = bigCities(d, 30).filter((c) => c.stationRec.lst36).slice(0, 6);
    return `<h2>Know when a frost night is coming</h2>
<p>The National Weather Service issues a <b>Frost Advisory</b> when frost is expected that can hurt sensitive plants, and a <b>Freeze Warning</b> when temperatures are forecast to drop below 32°F (<a href="https://www.weather.gov/safety/cold-ww" rel="noopener">weather.gov</a>). Frost is most likely on clear, calm nights, when plants lose heat to the open sky.</p>
<p>Your frost dates tell you when to expect these nights. Frost on plants is possible a little after the last 32°F night, when lows are in the mid-30s:</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last 32°F</th><th scope="col">Typical last 36°F</th></tr></thead><tbody>${ex.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst36[1])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}. Lows are measured about 5 feet above the ground; plants near the ground can be colder.</p>
<h2>Covering plants</h2>
<ol class="list"><li><b>Cover in the evening</b>, before the temperature drops, so the cover traps the warmth the soil gives off overnight.</li>
<li><b>Use breathable fabric</b>: frost cloth, old sheets or blankets. Let it reach the ground and weigh the edges down so warm air cannot escape.</li>
<li><b>Keep plastic off the leaves.</b> Plastic touching foliage can make the damage worse; if plastic is all you have, hold it up on stakes or hoops and anchor it (<a href="https://nwdistrict.ifas.ufl.edu/hort/2024/11/06/frost-in-the-panhandle-practical-tips-for-protecting-your-garden/" rel="noopener">UF/IFAS Extension</a>).</li>
<li><b>Watch for wet fabric.</b> A cover that soaks up water can chill the air next to it as the water evaporates (<a href="https://extension.colostate.edu/resource/frost-protection-and-extending-the-growing-season/" rel="noopener">Colorado State University Extension</a>).</li>
<li><b>Take covers off in the morning</b> once it warms, so plants get light and do not overheat (<a href="https://www.canr.msu.edu/news/protecting_trees_and_shrubs_from_frost_damage" rel="noopener">Michigan State University Extension</a>).</li></ol>
<h2>Other ways to cut the risk</h2>
<ul class="list"><li><b>Move pots</b> into a garage, shed or the house for the night.</li>
<li><b>Plant later</b>: tender crops planted after your safer (10%) last frost date rarely need covering.</li>
<li><b>Mind low spots</b>: cold air settles in hollows and at the bottom of slopes, so those beds frost first.</li>
<li><b>Harden off transplants</b> over a week or so before planting out, so they are tougher when they meet a cold night.</li></ul>
<p>Not sure when your frost nights fall? <a href="/">Look up your ZIP code</a>.</p>`;
  },
  faq: [
    ['What temperature should I cover my plants?', 'Cover tender plants when the forecast low is in the mid-30s or below, especially on a clear, calm night. Frost can form on plants when the thermometer at 5 feet still reads above 32°F.'],
    ['Can I use plastic to cover plants for frost?', 'Only if it does not touch the leaves. Prop it up on stakes or hoops, anchor the edges, and remove it in the morning so plants do not overheat. Breathable cloth is better.'],
    ['When should I take the frost cover off?', 'The next morning, once the temperature has risen above freezing. Leaving it on in the sun can cook the plants.'],
  ],
  related: ['/guides/frost-vs-freeze/', '/guides/last-frost-date/', '/guides/first-frost-date/'],
};
