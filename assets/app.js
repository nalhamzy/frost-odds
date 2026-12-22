// ZIP lookup. Loads /data/zip/<first 3 digits>.json and renders the same report the city pages use.
// The full ZIP stays in the browser (kept after "#" in the address so it can be bookmarked).
import * as F from './shared/frost.js';
import { esc, report, tomatoAnswer, zipChoices } from './shared/render.js';
import { STATES, findPlaces, letterOf, normName, parseQuery } from './shared/places.js';

const tool = document.querySelector('[data-tool="zip"]');
if (tool) {
  const form = tool.querySelector('[data-zip-form]');
  const input = tool.querySelector('input');
  const out = tool.querySelector('#out');
  const springYear = Number(tool.dataset.springYear) || F.springYearFor(new Date());
  const tomato = tool.dataset.crop === 'Tomato';
  const topic = tomato ? 'Tomato dates' : 'Frost dates', cityTopic = tomato ? 'When to plant tomatoes' : 'Last frost';
  const cache = new Map();

  const say = (html) => { out.innerHTML = html; };
  const cityLink = (st) => (st.page ? `<p>Full page for this station: <a href="${esc(st.page)}">${esc(st.pageName)} frost dates</a>.</p>` : '');

  async function shard(prefix, dir = 'zip') {
    if (!cache.has(prefix)) {
      cache.set(prefix, fetch(`/data/${dir}/${prefix}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => undefined));
    }
    return cache.get(prefix);
  }

  /** Tomato pages put the tomato dates first; other pages show the days left to the last frost. */
  function countdown(st) {
    if (tomato) return `${tomatoAnswer(st, springYear)}<p>The frost record behind this:</p>`;
    const base = F.baseDate(st, springYear, 'p50');
    if (!base || F.kind(st) === 'occasional') return '';
    const days = F.daysUntil(base, new Date());
    if (days > 0) return `<p class="note">${days} day${days === 1 ? '' : 's'} from today to the typical last frost.</p>`;
    return '';
  }

  async function lookup(zip) {
    if (!/^\d{5}$/.test(zip)) { say('<p class="warn">Type a 5-digit ZIP code.</p>'); return; }
    say('<p class="note">Looking up…</p>');
    const sh = await shard(zip.slice(0, 3));
    if (sh === undefined) { say('<p class="warn">Could not load the data. Check your connection and try again.</p>'); return; }
    const rec = sh && sh.zips[zip];
    if (!rec) {
      say(`<p class="warn">ZIP ${esc(zip)} is not in our list. We cover the ZIP code areas the Census Bureau maps in the 50 states and DC; post-office-box and single-building ZIPs are not mapped. Try a nearby ZIP, or <a href="/frost-dates/">find your city</a>.</p>`);
      return;
    }
    if (!Array.isArray(rec)) {
      say(`<h2>${topic} near ZIP ${esc(zip)}</h2>${zipChoices(zip, rec, sh.stations)}`);
      const picked = out.querySelector('.picked');
      out.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
        out.querySelectorAll('.pick').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const st = sh.stations[b.dataset.st];
        picked.innerHTML = `<h3>${esc(b.textContent)}</h3>${countdown(st)}${report(st, { springYear, km: Number(b.dataset.km), label: b.dataset.label, h: 'h3' })}${cityLink(st)}`;
        picked.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
    } else {
      const [id, km] = rec;
      if (!id) {
        say(`<p class="warn">No NOAA weather station with usable frost records is within 100 km (62 mi) of ZIP ${esc(zip)}; the nearest is ${Math.round(km)} km away. We would rather show nothing than dates from that far. Your local Cooperative Extension office can give local frost dates.</p>`);
        return;
      }
      const st = sh.stations[id];
      say(`<h2>${topic} for ZIP ${esc(zip)}</h2>${countdown(st)}${report(st, { springYear, km, label: `the center of ZIP ${zip}`, h: 'h3' })}${cityLink(st)}`);
    }
    if (history.replaceState) history.replaceState(null, '', `#${zip}`);
  }

  /** City search (only where the box says "ZIP code or city"). The file is picked by first letter. */
  async function cityLookup(q) {
    const letter = letterOf(q);
    if (!letter || normName(q).length < 2) { say('<p class="warn">Type a 5-digit ZIP code or a city name.</p>'); return; }
    say('<p class="note">Looking up…</p>');
    const file = await shard(letter, 'places');
    if (file === undefined) { say('<p class="warn">Could not load the data. Check your connection and try again.</p>'); return; }
    const found = file ? findPlaces(q, file.places) : [];
    const { state } = parseQuery(q);
    const stateLink = state ? `<p>Looking for the state? <a href="/frost-dates/${normName(STATES[state]).replace(/ /g, '-')}/">All ${esc(STATES[state])} cities</a>.</p>` : '';
    const label = ([name, st, , , via]) => (st ? `${name}, ${st}` : `${name} (near ${via})`);
    const show = ([name, , , id, via, km], box, h) => {
      const st = file.stations[id];
      const shared = via ? `<p class="note">${esc(name)} shares a weather station with ${esc(via)}.</p>` : '';
      box.innerHTML = `${countdown(st)}${shared}${report(st, { springYear, km: km ?? undefined, label: `${name} city center`, h })}${cityLink(st)}`;
    };
    if (!found.length) {
      say(state ? stateLink : `<p class="warn">No city page matches “${esc(q)}”. We list cities of 15,000 or more people; for a smaller town, type its ZIP code.</p>`);
      return;
    }
    if (found.length === 1) {
      say(`<h2>${cityTopic} in ${esc(label(found[0]))}, ${springYear}</h2>${stateLink}<div class="picked"></div>`);
      show(found[0], out.querySelector('.picked'), 'h3');
      return;
    }
    say(`<h2>Which one?</h2>${stateLink}<ul class="picks">${found.map((p, i) => `<li><button type="button" class="pick" data-i="${i}">${esc(label(p))}</button></li>`).join('')}</ul><div class="picked" aria-live="polite"></div>`);
    const picked = out.querySelector('.picked');
    out.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
      out.querySelectorAll('.pick').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      show(found[Number(b.dataset.i)], picked, 'h3');
      picked.insertAdjacentHTML('afterbegin', `<h3>${cityTopic} in ${esc(b.textContent)}, ${springYear}</h3>`);
      picked.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (tool.dataset.cities && !/^\d/.test(q)) cityLookup(q); else lookup(q);
  });
  const fromHash = /^#(\d{5})$/.exec(location.hash);
  if (fromHash) { input.value = fromHash[1]; lookup(fromHash[1]); }
}
