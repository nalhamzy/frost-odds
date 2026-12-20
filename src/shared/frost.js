// Frost-date maths. No imports, no DOM: the build uses it for every page and the browser loads the
// same file (/assets/shared/frost.js) for the ZIP lookup, so both always agree. Tested in test/frost.test.mjs.
//
// Station records come from data/stations.json (tools/import-data.mjs). Dates are "MM-DD" strings in
// NOAA NCEI's 1991-2020 normals. What the three probability levels mean (NCEI methodology):
//   spring (last freeze):  10% -> 1 year in 10 the last 32F night comes ON OR AFTER this date (the late, safe date)
//                          50% -> the median
//                          90% -> 9 years in 10 the last 32F night comes on or after this date (the early date)
//   fall (first freeze):   10% -> 1 year in 10 the first 32F night comes ON OR BEFORE this date (the early date)
//                          90% -> 9 years in 10 it comes on or before this date
//   growing season (days): 10% -> 1 year in 10 the freeze-free run is at least this long; 90% -> 9 in 10
// Where 32F does not happen every year, NCEI's dates are conditional: they describe the years with a freeze.

export const PERIOD = '1991–2020';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = 86400000;

export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** "04-12" -> { m: 4, d: 12 }. Returns null for anything that is not a real month-day. */
export function parseMD(mmdd) {
  const m = /^(\d\d)-(\d\d)$/.exec(mmdd || '');
  if (!m) return null;
  const mo = Number(m[1]), d = Number(m[2]);
  const dim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  if (!dim || d < 1 || d > dim) return null;
  return { m: mo, d };
}

/** A month-day in a given year, as a UTC Date. Feb 29 in a common year becomes Feb 28. */
export function dateIn(mmdd, year) {
  const p = parseMD(mmdd);
  if (!p) return null;
  const d = p.m === 2 && p.d === 29 && !isLeap(year) ? 28 : p.d;
  return new Date(Date.UTC(year, p.m - 1, d));
}

/**
 * NCEI's cold season runs Aug 1 to Jul 31. A spring last-freeze date in Aug..Dec belongs to the
 * autumn before the spring (warm places such as Tampa: median last freeze can fall in late December).
 */
export const springDate = (mmdd, springYear) => {
  const p = parseMD(mmdd);
  return p ? dateIn(mmdd, p.m >= 8 ? springYear - 1 : springYear) : null;
};
/** A fall first-freeze date in Jan..Jul belongs to the next calendar year (the same cold season). */
export const fallDate = (mmdd, fallYear) => {
  const p = parseMD(mmdd);
  return p ? dateIn(mmdd, p.m <= 7 ? fallYear + 1 : fallYear) : null;
};

export const addDays = (date, n) => new Date(date.getTime() + n * DAY);
export const daysBetween = (a, b) => Math.round((b.getTime() - a.getTime()) / DAY);
export const iso = (date) => date.toISOString().slice(0, 10);

/** "Apr 12" */
export const fmt = (date) => `${MONTHS[date.getUTCMonth()].slice(0, 3)} ${date.getUTCDate()}`;
/** "April 12" */
export const fmtLong = (date) => `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
/** "April 12, 2027" */
export const fmtYear = (date) => `${fmtLong(date)}, ${date.getUTCFullYear()}`;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** "Monday, April 12" */
export const fmtDay = (date) => `${WEEKDAYS[date.getUTCDay()]}, ${fmtLong(date)}`;
/** The first full weekend (Saturday, Sunday) that starts after a date. */
export const weekendAfter = (date) => { const sat = addDays(date, ((6 - date.getUTCDay() + 7) % 7) || 7); return [sat, addDays(sat, 1)]; };
/** "04-12" -> "April 12" (no year) */
export const mdLong = (mmdd) => { const p = parseMD(mmdd); return p ? `${MONTHS[p.m - 1]} ${p.d}` : ''; };
/** "04-12" -> "Apr 12" (no year) */
export const mdShort = (mmdd) => { const p = parseMD(mmdd); return p ? `${MONTHS[p.m - 1].slice(0, 3)} ${p.d}` : ''; };

/** The spring the calendar is for: from August on, next year's spring; before that, this year's. */
export const springYearFor = (today) => (today.getUTCMonth() >= 7 ? today.getUTCFullYear() + 1 : today.getUTCFullYear());

/**
 * What kind of answer a station gives.
 *   yearround   NCEI flag V: 32F possible in any month; no dates
 *   rare        32F in under 10% of years; NCEI gives no dates
 *   occasional  dates exist, but 32F happens in under half of years
 *   most        dates exist; 32F in at least half of years but not every year
 *   every       dates exist; 32F every year (NCEI's yearly chance rounds to 100%)
 *   none        the record is unusable (never shown)
 */
export function kind(st) {
  if (!st) return 'none';
  if (st.status === 'yearround') return 'yearround';
  if (st.status === 'rare') return Number.isFinite(st.occ32) ? 'rare' : 'none';
  if (st.status !== 'normal' || !validSeries(st.lst32) || !validSeries(st.fst32)) return 'none';
  if (!Number.isFinite(st.occ32)) return 'none';
  if (st.occ32 < 50) return 'occasional';
  if (st.occ32 < 99.5) return 'most';
  return 'every';
}
const validSeries = (s) => Array.isArray(s) && s.length === 3 && s.every((x) => parseMD(x));

/** Has frost dates at all (normal stations, including the occasional ones). */
export const hasDates = (st) => ['occasional', 'most', 'every'].includes(kind(st));

/** "about 7 in 100 years" style text for a yearly chance in percent. */
export function chanceText(pct) {
  if (!Number.isFinite(pct)) return '';
  if (pct >= 99.5) return 'every year';
  if (pct >= 95) return 'in almost every year';
  if (pct < 0.5) return 'in fewer than 1 of every 100 years';
  if (pct < 10) return `in about ${Math.round(pct)} of every 100 years`;
  return `in about ${Math.round(pct / 10)} of every 10 years`;
}

/** "Last spring frost", or "Last frost of winter" where the median falls in December to February. */
export const lastLabel = (d) => ([11, 0, 1].includes(d.getUTCMonth()) ? 'Last frost of winter' : 'Last spring frost');
/** "First fall frost", or "First frost of winter" where the median falls after December 20. */
export const firstLabel = (d) => (d.getUTCMonth() <= 1 || (d.getUTCMonth() === 11 && d.getUTCDate() > 20) ? 'First frost of winter' : 'First fall frost');

/** Mother's Day (second Sunday in May) as a UTC Date. */
export function mothersDay(year) {
  const first = new Date(Date.UTC(year, 4, 1)).getUTCDay();
  return new Date(Date.UTC(year, 4, 1 + ((7 - first) % 7) + 7));
}

/**
 * How likely a 32F night still is after `date`, as far as the three published dates allow (no interpolation):
 * 'under1' = 1 year in 10 or fewer, '1to5', '5to9', 'over9'.
 */
export function chanceAfter(st, date, springYear) {
  const fd = frostDates(st, springYear);
  if (!fd) return null;
  const t = date.getTime(), [p10, p50, p90] = fd.last.map((x) => x.getTime());
  return t >= p10 ? 'under1' : t >= p50 ? '1to5' : t >= p90 ? '5to9' : 'over9';
}

/** Spring and fall dates for one cold season, as Dates. Null if the station has no dates. */
export function frostDates(st, springYear) {
  if (!hasDates(st)) return null;
  const sp = (s) => (s ? s.map((x) => springDate(x, springYear)) : null);
  const fa = (s) => (s ? s.map((x) => fallDate(x, springYear)) : null);
  return {
    springYear,
    last: sp(st.lst32), first: fa(st.fst32),
    last28: sp(st.lst28), first28: fa(st.fst28),
    last36: sp(st.lst36), first36: fa(st.fst36),
    season: Array.isArray(st.gsl32) ? st.gsl32 : null,
  };
}

/** The frost date the calendar counts from: 'p50' (median) or 'p10' (only 1 year in 10 is later). */
export function baseDate(st, springYear, basis = 'p50') {
  const fd = frostDates(st, springYear);
  if (!fd) return null;
  return basis === 'p10' ? fd.last[0] : fd.last[1];
}

/**
 * Seed-starting calendar.
 *   crops: list from crops.js. Each crop has out: [fromWeeks, toWeeks] relative to the last frost
 *   (negative = before) and optional indoor: [minWeeks, maxWeeks] from sowing to transplant size.
 * Returns one row per crop with Date windows:
 *   indoor  [start, end]  sow indoors in this window so plants are ready by the first set-out day
 *   out     [start, end]  set out transplants (or sow outdoors) in this window
 * Crops timed by soil temperature instead of a frost date get no dates (soil: text).
 */
export function calendar(st, springYear, crops, basis = 'p50') {
  const f = baseDate(st, springYear, basis);
  if (!f) return null;
  return crops.map((c) => {
    if (!c.out) return { crop: c, indoor: null, out: null };
    const out = [addDays(f, c.out[0] * 7), addDays(f, c.out[1] * 7)];
    const indoor = c.indoor ? [addDays(out[0], -c.indoor[1] * 7), addDays(out[0], -c.indoor[0] * 7)] : null;
    return { crop: c, indoor, out };
  });
}

/** "Mar 1 – Mar 15", or a single date when both ends are the same day. */
export const span = ([a, b]) => (a.getTime() === b.getTime() ? fmt(a) : `${fmt(a)} – ${fmt(b)}`);

/** Weeks text for a crop rule: [-4,-2] -> "2–4 weeks before", [1,2] -> "1–2 weeks after", [0,0] -> "on the last frost date or after". */
export function weeksText([a, b]) {
  if (a === 0 && b === 0) return 'on or after the last frost date';
  const lo = Math.min(Math.abs(a), Math.abs(b)), hi = Math.max(Math.abs(a), Math.abs(b));
  const n = lo === hi ? `${lo}` : `${lo}–${hi}`;
  const unit = hi === 1 ? 'week' : 'weeks';
  return a < 0 ? `${n} ${unit} before the last frost` : `${n} ${unit} after the last frost`;
}

/** Days from `today` to a date (negative = past). */
export const daysUntil = (date, today) => daysBetween(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())), date);
