import { F, bigCities, everyStations, gapDays, link, median } from '../guides.mjs';

const SDSU = 'https://extension.sdstate.edu/frost-and-freeze-impacts-plants';
const SDSU_VEG = 'https://extension.sdstate.edu/fall-frost-tolerance-common-vegetables';
const NWS_ARX = 'https://www.weather.gov/arx/why_frost';

// Freezing or not is arithmetic from 32°F; the plant column uses the same groups as the tables below it (WRCC, SDSU).
const PLANTS = (f) => (f >= 33 ? 'Frost possible on clear, calm nights: cover tender plants' : f >= 29 ? 'Light freeze: kills or badly hurts tender plants' : 'Hard freeze: damages most plants');
const away = (f) => (f === 32 ? 'Yes, this is the freezing point' : f > 32 ? `No, ${f - 32} ${f === 33 ? 'degree' : 'degrees'} above` : `Yes, ${32 - f} ${f === 31 ? 'degree' : 'degrees'} below`);

export default {
  slug: 'frost-vs-freeze',
  order: 6,
  published: '2026-12-16',
  updated: '2026-12-30',
  title: 'Is 36 Degrees Freezing? Frost vs Freeze vs Hard Freeze',
  description: 'No: water freezes at 32°F, though frost can form on plants at 33 to 36°F. A chart from 28 to 36 degrees: is it freezing, and does it hurt your plants?',
  h1: 'Is 36°F freezing? Frost vs freeze vs hard freeze',
  card: '36°F, 32°F and 28°F: what each does to plants',
  lede: 'No. Water freezes at 32°F, and 36°F is 4 degrees above it. But a night with a low of 36°F can still put frost on your plants, because the leaves can be colder than the thermometer.',
  body: (d) => {
    const ev = everyStations(d).filter((s) => s.lst36 && s.lst28);
    const g3632 = median(ev.map((s) => gapDays(s.lst32[1], s.lst36[1])));
    const g3228 = median(ev.map((s) => gapDays(s.lst28[1], s.lst32[1])));
    const ex = bigCities(d, 30).filter((c) => c.stationRec.lst36 && c.stationRec.lst28).slice(0, 8);
    return `<h2>Is it freezing? 28°F to 36°F, degree by degree</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Air</th><th scope="col">Is it freezing?</th><th scope="col">For your plants</th></tr></thead><tbody>
${[36, 35, 34, 33, 32, 31, 30, 29, 28].map((f) => `<tr><th scope="row">${f}°F (${((f - 32) * 5 / 9).toFixed(1).replace('-', '−').replace('−0.0', '0.0')}°C)</th><td>${away(f)}</td><td>${PLANTS(f)}</td></tr>`).join('\n')}</tbody></table></div>
<p class="cap">Freezing means the point where plain water turns to ice: 32°F, or 0°C. Sources for the plant column are in the next two sections.</p>
<h2>Why frost forms at 36°F</h2>
<p>The low in a forecast is the air temperature about 5 feet above the ground, where weather stations keep their thermometers. On a clear, calm night the ground and leaves lose heat to the open sky, and the air touching them cools faster than the air above. The National Weather Service office in La Crosse notes that ground-level temperatures <q>can be up to 10 degrees cooler</q> than at 4 to 5 feet, so the air can read 36°F while the surface is 30°F or colder (<a href="${NWS_ARX}" rel="noopener">NWS La Crosse</a>).</p>
<p>When the leaf surface reaches 32°F and the air next to it reaches its dew point, ice crystals form: that is frost. South Dakota State University Extension loosely puts frost nights at air temperatures of 33 to 36°F (<a href="${SDSU}" rel="noopener">SDSU Extension</a>).</p>
<ul class="list"><li><b>Clear and calm, 36°F:</b> frost on plants is likely. Treat it like a frost night.</li>
<li><b>Cloudy or windy, 36°F:</b> frost is less likely. Clouds hold heat in, and wind keeps mixing the colder air at the ground with warmer air above it.</li>
<li><b>Low ground:</b> cold air drains downhill, so hollows and valley floors are the first places to frost.</li></ul>
<h2>Frost, freeze and hard freeze</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Night low (air)</th><th scope="col">Name</th><th scope="col">What happens</th></tr></thead><tbody>
<tr><th scope="row">33–36°F</th><td>Frost</td><td>The air stays above freezing, but on clear, calm nights ice forms on leaves, grass and car roofs. Tender plants can be damaged.</td></tr>
<tr><th scope="row">29–32°F</th><td>Light freeze</td><td>The air itself freezes. Tender plants such as tomatoes, peppers, squash and basil are killed or badly hurt; little harm to most other plants.</td></tr>
<tr><th scope="row">25–28°F</th><td>Moderate or hard freeze</td><td>Damage to most plants, heavy damage to fruit blossoms. Only hardy crops come through.</td></tr>
<tr><th scope="row">24°F and below</th><td>Severe freeze</td><td>Heavy damage to most plants.</td></tr></tbody></table></div>
<p class="cap">Freeze categories from the <a href="https://wrcc-archive.dri.edu/Climate/Education/freeze_frost.php" rel="noopener">Western Regional Climate Center</a>. A "hard" or "killing" freeze usually means 28°F or lower (<a href="${SDSU}" rel="noopener">SDSU Extension</a>). How long the cold lasts matters too: Iowa State Extension notes damage above 28°F is likelier when the freezing temperatures last 5 hours or more.</p>
<h2>What the weather warnings mean</h2>
<ul class="list"><li><b>Frost Advisory:</b> frost is expected that can harm sensitive plants (<a href="https://www.weather.gov/safety/cold-ww" rel="noopener">weather.gov</a>). Offices set their own numbers: State College, Pennsylvania uses lows of 33 to 36°F with mostly clear skies and light winds (<a href="https://www.weather.gov/ctp/wwaCriteria" rel="noopener">NWS State College</a>); Tallahassee uses 32 to 36°F on calm nights (<a href="https://www.weather.gov/tae/frost_and_freeze_info" rel="noopener">NWS Tallahassee</a>).</li>
<li><b>Freeze Watch:</b> a freeze is possible in the next day or two.</li>
<li><b>Freeze Warning:</b> lows at or below 32°F are forecast. Cover or bring in tender plants.</li>
<li><b>Hard Freeze Warning:</b> used by some offices, and the number varies: Tallahassee uses 25°F. The national page notes that lows below 28°F for a long time <q>can kill most types of commercial crops</q> (<a href="https://www.weather.gov/safety/cold-ww" rel="noopener">weather.gov</a>).</li></ul>
<p>Many offices issue frost and freeze alerts only during the growing season, so a 30°F night in midwinter may bring none.</p>
<h2>Which plants each one hurts</h2>
<div class="tw"><table class="txt"><thead><tr><th scope="col">Group</th><th scope="col">Takes</th><th scope="col">Vegetables</th></tr></thead><tbody>
<tr><th scope="row">Tender</th><td>No frost</td><td>Tomatoes, peppers, eggplant, beans, sweet corn, cucumbers, summer squash, melons, sweet potatoes</td></tr>
<tr><th scope="row">Semi-hardy</th><td>Light freezes, 28–32°F</td><td>Beets, carrots, lettuce, onions, garlic, parsley, peas, radishes, spinach, Swiss chard</td></tr>
<tr><th scope="row">Hardy</th><td>Moderate freezes, 24–28°F</td><td>Broccoli, cabbage, kale, kohlrabi, turnips, Brussels sprouts</td></tr></tbody></table></div>
<p class="cap">Groups from <a href="${SDSU_VEG}" rel="noopener">SDSU Extension, fall frost tolerance of common vegetables</a>. Lists differ a little between extension services (Purdue, for example, puts peas, spinach and onions with the hardy crops), and young transplants are tenderer than grown plants. Flowers vary just as much: after a 31°F night, Iowa State saw petunias stay green while coleus died (<a href="https://yardandgarden.extension.iastate.edu/how-to/how-protect-plants-frost-and-freeze" rel="noopener">Iowa State Extension</a>).</p>
<h2>How far apart are the dates?</h2>
<p>NOAA's 1991–2020 normals give last and first dates for all three temperatures: 36°F, 32°F and 28°F. Across ${ev.length.toLocaleString('en-US')} stations where frost comes every year, the typical last 36°F night comes a median of <b>${g3632} days</b> after the last 32°F night, and the last 28°F night a median of <b>${g3228} days</b> before it. So in a typical spring, 36°F nights, and with them frost on leaves, go on for about ${g3632} days after the last 32°F night.</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Last 28°F</th><th scope="col">Last 32°F</th><th scope="col">Last 36°F</th></tr></thead><tbody>${ex.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst28[1])}</td><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.lst36[1])}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">Typical (median) dates, NOAA NCEI U.S. Climate Normals ${F.PERIOD}. Every city page shows all three, with the odds. <a href="/last-frost-date/">Find yours by ZIP code or city</a>.</p>
<h2>What it means for planting</h2>
<ul class="list"><li>Hardy crops that go out before the last frost (peas, spinach, onions, the cabbage family) handle frost and light freezes. A hard freeze can still hurt young transplants.</li>
<li>Tender crops need the last 32°F night behind them; for extra margin, wait for the 36°F date or the safer 1-in-10 date.</li>
<li>On a 36°F forecast after planting, cover them. <a href="/guides/how-to-protect-plants-from-frost/">When and how to cover plants</a>.</li></ul>`;
  },
  faq: [
    ['Is 36 degrees freezing?', 'No. Water freezes at 32°F. But on a clear, calm night with a low of 36°F, leaves and grass can fall below 32°F and frost can form on them, so tender plants need a cover.'],
    ['Is 33 or 34 degrees freezing?', 'No. 33°F is 1 degree above freezing and 34°F is 2 degrees above, so water in the open air does not freeze. Frost can still form on leaves and grass on a clear, calm night.'],
    ['Is 30 degrees freezing?', 'Yes. 30°F is 2 degrees below the freezing point of 32°F, or about −1°C. Gardeners call it a light freeze: it kills or badly hurts tender plants such as tomatoes, peppers and basil.'],
    ['Will 36 degrees kill my plants?', 'Usually not hardy ones. Tender plants such as tomatoes, peppers, basil and squash can be damaged if frost forms on them, which is most likely on clear, calm nights and in low spots.'],
    ['Can you have frost above 32 degrees?', 'Yes. Thermometers sit about 5 feet up. On clear, calm nights the ground and leaves can be up to 10 degrees colder than that, according to the National Weather Service.'],
    ['What is a hard freeze?', 'Usually a low of 28°F or colder. It damages most plants that are still growing. Some National Weather Service offices use a lower number, such as 25°F. NOAA\'s normals give dates for 28°F, and our city pages show them.'],
  ],
  related: ['/guides/how-to-protect-plants-from-frost/', '/last-frost-date/', '/guides/frost-date-probabilities/', '/guides/first-frost-date/'],
};
