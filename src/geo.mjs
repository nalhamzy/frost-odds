// States, distances and slugs. Shared by the data import and the build.

export const STATES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
  RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

export const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’.]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const stateSlug = (st) => slugify(STATES[st]);

/** Great-circle distance in kilometres. */
export function km(aLat, aLon, bLat, bLon) {
  const r = Math.PI / 180, R = 6371.0088;
  const dLat = (bLat - aLat) * r, dLon = (bLon - aLon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const kmToMi = (k) => k * 0.621371;
export const mToFt = (m) => m * 3.28084;

/** A ZIP is "far" from its station beyond this many km; the page then says the dates may not fit. */
export const FAR_KM = 40;
/** Beyond this, a ZIP gets no frost dates at all: the page says no station is close enough. */
export const ZIP_MAX_KM = 100;
/** City pages are only made when the nearest station is within this many km. */
export const CITY_MAX_KM = 25;

/**
 * Spatial index over a list of {lat, lon}. A coarse 1-degree grid keeps the ZIP import fast
 * (33,000 ZIPs x 6,800 stations would otherwise be 200 million distance calls).
 *   nearest(lat, lon)        -> { item, km } or null
 *   within(lat, lon, maxKm)  -> [{ item, km }] sorted by distance
 */
export function makeIndex(items) {
  const grid = new Map();
  const key = (a, b) => `${a},${b}`;
  for (const it of items) {
    const k = key(Math.floor(it.lat), Math.floor(it.lon));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(it);
  }
  const ring = (la, lo, r, fn) => {
    for (let i = la - r; i <= la + r; i++) for (let j = lo - r; j <= lo + r; j++) {
      if (Math.max(Math.abs(i - la), Math.abs(j - lo)) !== r) continue;
      for (const it of grid.get(key(i, j)) || []) fn(it);
    }
  };
  // Cells in ring r+1 are at least r degrees away in latitude or longitude. A degree of longitude
  // is ~35 km at 71.6 N (the far north of Alaska), so 35 km per ring is a safe lower bound.
  const PER_RING = 35;
  function nearest(lat, lon) {
    let best = null, bestKm = Infinity;
    const la = Math.floor(lat), lo = Math.floor(lon);
    for (let r = 0; r <= 15; r++) {
      ring(la, lo, r, (it) => { const d = km(lat, lon, it.lat, it.lon); if (d < bestKm) { bestKm = d; best = it; } });
      if (best && bestKm < r * PER_RING) break;
    }
    return best ? { item: best, km: bestKm } : null;
  }
  function within(lat, lon, maxKm) {
    const out = [], la = Math.floor(lat), lo = Math.floor(lon);
    for (let r = 0; r <= Math.ceil(maxKm / PER_RING) + 1; r++) {
      ring(la, lo, r, (it) => { const d = km(lat, lon, it.lat, it.lon); if (d <= maxKm) out.push({ item: it, km: d }); });
    }
    return out.sort((a, b) => a.km - b.km);
  }
  return { nearest, within };
}

/**
 * The station to use for a point. Start from the nearest station; any station no more than
 * 10 km farther than that one, and within 150 m of its height, may be used instead if it has a
 * longer record (more years of the 1991-2020 period behind its numbers). Ties go to the nearer one. ZIPs and city pages use the same rule
 * (a ZIP's center point can still land on a different station than its city's center).
 */
export const MAX_SWAP_ELEV_M = 150;

export function pickStation(index, lat, lon) {
  const n = index.nearest(lat, lon);
  if (!n) return null;
  if (n.item.status === 'yearround') return n; // never swap away a "frost in any month" warning
  const cands = index.within(lat, lon, n.km + 10);
  let best = n;
  for (const c of cands) {
    // Height changes frost dates a lot (cold air drains downhill), so only swap to a station at
    // nearly the same height as the nearest one.
    if (Math.abs(c.item.elev - n.item.elev) > MAX_SWAP_ELEV_M) continue;
    if (c.item.years > best.item.years) best = c;
  }
  return best;
}
