import { F, bigCities, everyStations, gapDays, link, median } from '../guides.mjs';

const ISU = 'https://yardandgarden.extension.iastate.edu/how-to/how-protect-plants-frost-and-freeze';
const CSU = 'https://extension.colostate.edu/resource/frost-protection-and-extending-the-growing-season/';
const UF = 'https://sfyl.ifas.ufl.edu/lawn-and-garden/winter-plant-protection/';
const SDSU_VEG = 'https://extension.sdstate.edu/fall-frost-tolerance-common-vegetables';

export default {
  slug: 'how-to-protect-plants-from-frost',
  order: 4,
  published: '2026-12-16',
  updated: '2026-12-21',
  title: 'When to Cover Plants for Frost (and How to Do It)',
  description: 'Cover tender plants when the forecast low is 36°F or below on a clear, calm night. What each crop can take, what to use, and when covers come off.',
  h1: 'When to cover plants for frost, and how',
  card: 'The temperature to cover at, and covers that work',
  lede: 'Cover tender plants when the forecast low is 36°F or colder and the night will be clear and calm. Put the cover on in the evening and take it off the next morning once it is above freezing.',
  slots: ['frostCloth'],
  body: (d) => {
    const ex = bigCities(d, 30).filter((c) => c.stationRec.lst36 && c.stationRec.fst36).slice(0, 8);
    const ev = everyStations(d).filter((s) => s.lst36);
    const tail = median(ev.map((s) => gapDays(s.lst32[1], s.lst36[0])));
    return `<h2>When to cover: by the forecast low</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Forecast low</th><th scope="col">What to do</th></tr></thead><tbody>
<tr><th scope="row">37°F or above</th><td>Usually no cover needed. Watch low spots on very clear, still nights.</td></tr>
<tr><th scope="row">33–36°F, clear and calm</th><td><b>Cover tender plants</b> (tomatoes, peppers, basil, squash, beans) and new transplants. Frost can form on leaves while the thermometer reads above freezing. This is the range many Weather Service offices use for a Frost Advisory.</td></tr>
<tr><th scope="row">33–36°F, cloudy or windy</th><td>Frost is less likely, but covering tender plants is cheap insurance.</td></tr>
<tr><th scope="row">29–32°F</th><td>Cover tender plants and bring pots inside; uncovered, tender plants are likely to be killed. Semi-hardy crops such as lettuce, carrots and spinach usually come through.</td></tr>
<tr><th scope="row">28°F or below</th><td>Covers are <q>typically no longer effective</q> at this point (<a href="${ISU}" rel="noopener">Iowa State Extension</a>). Pick what you can of tender crops the day before. Hardy crops such as kale and cabbage survive down to about 24–28°F.</td></tr></tbody></table></div>
<p class="cap">Why 36°F: thermometers sit about 5 feet up, and on clear, calm nights the ground can be up to 10 degrees colder (<a href="https://www.weather.gov/arx/why_frost" rel="noopener">NWS La Crosse</a>). <a href="/guides/frost-vs-freeze/">Is 36 degrees freezing?</a> Crop groups from <a href="${SDSU_VEG}" rel="noopener">SDSU Extension</a>.</p>
<h2>Which plants need a cover</h2>
<ul class="list"><li><b>Always cover:</b> tomatoes, peppers, eggplant, beans, sweet corn, cucumbers, squash, melons, sweet potatoes, basil, and summer flowers such as impatiens and coleus.</li>
<li><b>Cover below 32°F:</b> beets, carrots, lettuce, onions, peas, radishes, spinach, chard, and seedlings of anything.</li>
<li><b>Rarely need it:</b> kale, cabbage, broccoli, Brussels sprouts and turnips (to about 24–28°F), and established perennials, shrubs and trees, which <q>typically tolerate</q> lows at or just below freezing with little damage (<a href="${ISU}" rel="noopener">Iowa State</a>). Fruit tree blossoms and new spring growth are the exception.</li></ul>
<h2>How to cover plants</h2>
<ol class="list"><li><b>Cover in the evening</b>, before the temperature drops. The cover holds in the heat the ground gives off overnight; it does not make heat of its own.</li>
<li><b>Use fabric</b>: frost cloth (floating row cover), old sheets, blankets or towels. Floating row covers can give up to 10°F of protection (<a href="${CSU}" rel="noopener">Colorado State University Extension</a>).</li>
<li><b>Take it to the ground.</b> Covers that reach the soil and do not touch the leaves trap the most heat (<a href="${UF}" rel="noopener">UF/IFAS Extension</a>). Weigh the edges down with bricks or soil.</li>
<li><b>Hold it off the leaves</b> with stakes, hoops, tomato cages or patio chairs (<a href="${ISU}" rel="noopener">Iowa State</a>).</li>
<li><b>Keep plastic off the leaves.</b> Leaves touching plastic are often injured because the plastic draws heat away (<a href="${UF}" rel="noopener">UF/IFAS</a>). Plastic on a frame gave about 3°F to over 6°F of protection in Fort Collins trials (<a href="${CSU}" rel="noopener">CSU Extension</a>).</li>
<li><b>Water dry soil during the day.</b> Moist soil stores more heat and gives it back at night (<a href="${UF}" rel="noopener">UF/IFAS</a>).</li>
<li><b>Watch for wet fabric.</b> A cover that soaks up water can chill the air next to it as the water evaporates (<a href="${CSU}" rel="noopener">CSU Extension</a>).</li></ol>
<h2>When to take covers off</h2>
<p>The next morning, once the temperature is above freezing (<a href="${ISU}" rel="noopener">Iowa State</a>). Do not leave a closed cover on in the sun: under a closed cover, an hour of sun can push the temperature past 130°F (<a href="${CSU}" rel="noopener">CSU Extension</a>). The soil also needs daytime sun to store heat for the next night. If another cold night is coming, put the cover back on in the evening.</p>
<h2>When frost nights come where you live</h2>
<p>A frost date tells you which weeks to keep covers handy. In spring, a 36°F night can still come well after the last 32°F one: across ${ev.length.toLocaleString('en-US')} NOAA stations with yearly frost, the date after which only 1 spring in 10 sees 36°F falls a median of <b>${tail} days</b> after the typical last 32°F night.</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last 32°F</th><th scope="col">Keep covers handy until</th><th scope="col">Typical first 36°F in fall</th></tr></thead><tbody>${ex.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst36[0])}</td><td>${F.mdShort(c.stationRec.fst36[1])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}. "Keep covers handy until" is the 36°F date with a 1-in-10 chance of a later 36°F night. Lows are measured about 5 feet up; low beds can be colder. Your own dates: <a href="/last-frost-date/">last frost date by ZIP code or city</a>.</p>
<h2>Other ways to cut the risk</h2>
<ul class="list"><li><b>Move pots</b> into a garage, shed or the house for the night.</li>
<li><b>Plant later</b>: tender crops planted after your safer (1-in-10) last frost date rarely need covering.</li>
<li><b>Mind low spots</b>: cold air settles in hollows and at the bottom of slopes, so those beds frost first.</li>
<li><b>Harden off transplants</b> over a week or so before planting out. Hardened plants are more likely to come through a light freeze (<a href="${ISU}" rel="noopener">Iowa State</a>).</li></ul>`;
  },
  faq: [
    ['What temperature should I cover my plants?', 'Cover tender plants when the forecast low is 36°F or below, especially on a clear, calm night. Frost can form on leaves when the thermometer at 5 feet still reads above 32°F.'],
    ['Should I cover plants if it is windy or cloudy?', 'Frost is less likely on windy or cloudy nights, because wind mixes the air and clouds hold heat in. If the low is near 32°F, cover tender plants anyway: a freeze does not need clear skies.'],
    ['Can I use plastic to cover plants for frost?', 'Only if it does not touch the leaves. Prop it up on stakes or hoops, anchor the edges, and remove it in the morning so plants do not overheat. Breathable cloth is better.'],
    ['When should I take the frost cover off?', 'The next morning, once the temperature has risen above freezing. Leaving it on in the sun can cook the plants, and the soil needs sun to store heat for the next night.'],
    ['Is it worth covering plants at 28 degrees?', 'Covers are typically no longer effective below about 28°F, according to Iowa State Extension. Pick ripe tender crops, move pots indoors, and rely on hardy crops such as kale and cabbage.'],
  ],
  related: ['/when-to-plant-tomatoes/', '/guides/frost-vs-freeze/', '/last-frost-date/', '/guides/first-frost-date/'],
};
