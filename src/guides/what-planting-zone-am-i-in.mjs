import { F, bigCities, link } from '../guides.mjs';

export default {
  slug: 'what-planting-zone-am-i-in',
  order: 7,
  published: '2026-12-16',
  title: 'What Planting Zone Am I In? Zones vs Frost Dates',
  description: 'How to find your USDA planting zone on the official map, what the zone does and does not tell you, and why you also need your frost dates to plan planting.',
  h1: 'What planting zone am I in?',
  card: 'Zones vs frost dates, and where to look yours up',
  lede: 'Your planting zone comes from the USDA Plant Hardiness Zone Map. It tells you which plants survive your winter. It does not tell you when to plant.',
  body: (d) => {
    const ex = bigCities(d, 40);
    const pick = [ex.find((c) => c.name === 'Seattle'), ex.find((c) => c.name === 'Dallas'), ex.find((c) => c.name === 'Denver'), ex.find((c) => c.name === 'Atlanta')].filter(Boolean);
    return `<h2>Look up your zone on the official map</h2>
<p>The U.S. Department of Agriculture publishes the map at <a href="https://planthardiness.ars.usda.gov/" rel="noopener">planthardiness.ars.usda.gov</a>, where you can type a ZIP code. We do not copy the zone data here; the USDA site is the source.</p>
<h2>What a zone means</h2>
<p>The current map, released in 2023, is based on the <b>average coldest winter night</b> of each year from 1991 to 2020. Each zone is a 10°F band of that temperature, split into "a" and "b" halves of 5°F. A plant tag that says "hardy to zone 6" means the plant should survive winters in zone 6 and warmer.</p>
<h2>What a zone does not tell you</h2>
<p>A zone says nothing about <b>when</b> the last spring frost comes or how long the growing season is. Two places in the same zone can be weeks apart. A mild, damp coastal city and a dry inland city can share a winter low and still have very different springs.</p>
<p>For annual vegetables and flowers, which do not need to survive winter, the frost dates matter more than the zone:</p>
<div class="tw"><table><thead><tr><th scope="col">City</th><th scope="col">Typical last frost</th><th scope="col">Typical first frost</th><th scope="col">Growing season</th></tr></thead><tbody>${pick.map((c) => `<tr><th scope="row">${link(c)}</th><td>${F.mdShort(c.stationRec.lst32[1])}</td><td>${F.mdShort(c.stationRec.fst32[1])}</td><td>${c.stationRec.gsl32 ? `${c.stationRec.gsl32[1]} days` : '—'}</td></tr>`).join('')}</tbody></table></div>
<p class="cap">NOAA NCEI U.S. Climate Normals ${F.PERIOD}.</p>
<h2>Use both</h2>
<ul class="list"><li><b>Zone</b>: for perennials, shrubs and trees: will it live through winter?</li>
<li><b>Frost dates</b>: for timing: when to start seeds, when to plant out, how long you have before fall. <a href="/">Look up your ZIP code</a>.</li></ul>`;
  },
  faq: [
    ['How do I find my planting zone?', 'Type your ZIP code on the USDA Plant Hardiness Zone Map at planthardiness.ars.usda.gov. It is free and official.'],
    ['Does my planting zone tell me my last frost date?', 'No. Zones come from the coldest winter night, not from spring or fall frost timing. Look up your frost dates separately.'],
    ['Is a planting zone the same as a hardiness zone?', 'People use both names for the USDA Plant Hardiness Zone.'],
  ],
  related: ['/last-frost-date/', '/guides/last-frost-date/', '/guides/growing-season-length/', '/guides/when-to-start-seeds-indoors/'],
};
