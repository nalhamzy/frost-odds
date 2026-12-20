// City search for the lookup box on /last-frost-date/. No imports, no DOM: the build writes
// /data/places/<first letter>.json with it and the browser searches that file. Tested in test/places.test.mjs.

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

/** "St. Louis" and "Saint Louis" -> "st louis"; "Ft Worth" -> "fort worth". */
export const normName = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.'\u2019]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/^saint /, 'st ').replace(/^ft /, 'fort ').replace(/^mt /, 'mount ');

/** Which file a typed name is in: its first letter, or null when there is none. */
export const letterOf = (name) => (/^[a-z]/.exec(normName(name)) || [null])[0];

/** "portland, or" -> { name: 'portland', st: 'OR' }; "maine" -> { name: 'maine', st: null, state: 'ME' }. */
export function parseQuery(q) {
  const t = normName(q);
  let state = null, name = t, st = null;
  for (const [abbr, full] of Object.entries(STATES)) {
    const f = normName(full);
    if (t === f) state = abbr;
    for (const tail of [f, abbr.toLowerCase()]) {
      // The longest tail wins: "charleston west virginia" is not "charleston west" in Virginia.
      if (t.endsWith(' ' + tail) && t.slice(0, -tail.length - 1).length < name.length) { name = t.slice(0, -tail.length - 1); st = abbr; }
    }
  }
  return { full: t, name, st, state };
}

/**
 * places: [[name, state or '', page path, station id, name of the city whose page it shares or '', km or null]].
 * Exact names first, then names that start with what was typed. Order within each group is the file's (biggest city first).
 */
export function findPlaces(q, places, max = 12) {
  const { full, name, st } = parseQuery(q);
  if (name.length < 2) return [];
  const ok = (p) => !st || !p[1] || p[1] === st;
  const key = places.map((p) => normName(p[0]));
  const exact = places.filter((p, i) => key[i] === full || (key[i] === name && ok(p)));
  if (exact.length) return exact.slice(0, max);
  return places.filter((p, i) => key[i].startsWith(full) || (key[i].startsWith(name) && ok(p))).slice(0, max);
}
