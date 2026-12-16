// ZIP lookup. Loads /data/zip/<first 3 digits>.json and renders the same report the city pages use.
// The full ZIP stays in the browser (kept after "#" in the address so it can be bookmarked).
import * as F from './shared/frost.js';
import { esc, report, zipChoices } from './shared/render.js';

const tool = document.querySelector('[data-tool="zip"]');
if (tool) {
  const form = tool.querySelector('[data-zip-form]');
  const input = tool.querySelector('input');
  const out = tool.querySelector('#out');
  const springYear = Number(tool.dataset.springYear) || F.springYearFor(new Date());
  const cache = new Map();

  const say = (html) => { out.innerHTML = html; };
  const cityLink = (st) => (st.page ? `<p>Full page for this station: <a href="${esc(st.page)}">${esc(st.pageName)} frost dates</a>.</p>` : '');

  async function shard(prefix) {
    if (!cache.has(prefix)) {
      cache.set(prefix, fetch(`/data/zip/${prefix}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => undefined));
    }
    return cache.get(prefix);
  }

  function countdown(st) {
    const base = F.baseDate(st, springYear, 'p50');
    if (!base) return '';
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
      say(`<h2>Frost dates near ZIP ${esc(zip)}</h2>${zipChoices(zip, rec, sh.stations)}`);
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
      say(`<h2>Frost dates for ZIP ${esc(zip)}</h2>${countdown(st)}${report(st, { springYear, km, label: `the center of ZIP ${zip}`, h: 'h3' })}${cityLink(st)}`);
    }
    if (history.replaceState) history.replaceState(null, '', `#${zip}`);
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); lookup(input.value.trim()); });
  const fromHash = /^#(\d{5})$/.exec(location.hash);
  if (fromHash) { input.value = fromHash[1]; lookup(fromHash[1]); }
}
