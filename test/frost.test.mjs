import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../src/shared/frost.js';
import { CROPS } from '../src/shared/crops.js';

// A cold-climate station shaped like the real data (values from NOAA's Central Park record, USW00094728).
const NYC = {
  id: 'USW00094728', name: 'New York Cntrl Pk Twr', st: 'NY', status: 'normal', occ32: 100, years: 30,
  lst32: ['04-09', '03-30', '03-14'], fst32: ['11-06', '11-20', '12-06'], gsl32: [257, 236, 217],
};
// Warm station where 32F happens in about a third of years and the median last freeze crosses New Year.
const WARM = { id: 'X1', name: 'Warm', st: 'FL', status: 'normal', occ32: 34.5, years: 28, lst32: ['02-10', '01-20', '12-27'], fst32: ['12-23', '01-12', '02-05'], gsl32: [365, 365, 335] };
const RARE = { id: 'X2', name: 'Rare', st: 'CA', status: 'rare', occ32: 6.7, years: 21 };
const YEARROUND = { id: 'X3', name: 'Peak', st: 'CO', status: 'yearround', occ32: 100, years: 25 };

test('leap years', () => {
  assert.equal(F.isLeap(2024), true);
  assert.equal(F.isLeap(2027), false);
  assert.equal(F.isLeap(2028), true);
  assert.equal(F.isLeap(1900), false);
  assert.equal(F.isLeap(2000), true);
});

test('month-day parsing rejects junk and impossible dates', () => {
  assert.deepEqual(F.parseMD('04-09'), { m: 4, d: 9 });
  assert.equal(F.parseMD('02-30'), null);
  assert.equal(F.parseMD('13-01'), null);
  assert.equal(F.parseMD('4/9'), null);
  assert.equal(F.parseMD(null), null);
  assert.equal(F.parseMD('-9999.0'), null);
  assert.deepEqual(F.parseMD('02-29'), { m: 2, d: 29 });
});

test('Feb 29 becomes Feb 28 in a common year and stays in a leap year', () => {
  assert.equal(F.iso(F.dateIn('02-29', 2027)), '2027-02-28');
  assert.equal(F.iso(F.dateIn('02-29', 2028)), '2028-02-29');
  assert.equal(F.dateIn('xx', 2027), null);
});

test('counting weeks back across Feb in leap and common years', () => {
  // Mar 15 minus 4 weeks: Feb 15 in a common year, Feb 16 in a leap year (Feb has 29 days).
  assert.equal(F.iso(F.addDays(F.dateIn('03-15', 2027), -28)), '2027-02-15');
  assert.equal(F.iso(F.addDays(F.dateIn('03-15', 2028), -28)), '2028-02-16');
});

test('cold-season years: spring dates in Aug-Dec belong to the autumn before', () => {
  assert.equal(F.iso(F.springDate('12-27', 2027)), '2026-12-27');
  assert.equal(F.iso(F.springDate('01-20', 2027)), '2027-01-20');
  assert.equal(F.iso(F.fallDate('01-12', 2027)), '2028-01-12');
  assert.equal(F.iso(F.fallDate('11-20', 2027)), '2027-11-20');
});

test('spring year switches in August', () => {
  assert.equal(F.springYearFor(new Date(Date.UTC(2026, 11, 17))), 2027);
  assert.equal(F.springYearFor(new Date(Date.UTC(2027, 2, 1))), 2027);
  assert.equal(F.springYearFor(new Date(Date.UTC(2027, 6, 31))), 2027);
  assert.equal(F.springYearFor(new Date(Date.UTC(2027, 7, 1))), 2028);
});

test('kinds: every year, most years, occasional, rare, year-round, unusable', () => {
  assert.equal(F.kind(NYC), 'every');
  assert.equal(F.kind({ ...NYC, occ32: 90.2 }), 'most');
  assert.equal(F.kind(WARM), 'occasional');
  assert.equal(F.kind(RARE), 'rare');
  assert.equal(F.kind(YEARROUND), 'yearround');
  assert.equal(F.kind(null), 'none');
  assert.equal(F.kind({ ...NYC, lst32: ['04-09', null, '03-14'] }), 'none');
  assert.equal(F.kind({ ...NYC, fst32: ['11-06', '11-20'] }), 'none');
  assert.equal(F.kind({ ...NYC, occ32: undefined }), 'none');
  assert.equal(F.kind({ ...RARE, occ32: NaN }), 'none');
  assert.equal(F.kind({ ...NYC, status: 'weird' }), 'none');
  assert.equal(F.hasDates(RARE), false);
  assert.equal(F.hasDates(YEARROUND), false);
  assert.equal(F.hasDates(WARM), true);
});

test('missing data gives null, never a made-up date', () => {
  assert.equal(F.frostDates(RARE, 2027), null);
  assert.equal(F.frostDates(YEARROUND, 2027), null);
  assert.equal(F.baseDate(RARE, 2027), null);
  assert.equal(F.calendar(RARE, 2027, CROPS), null);
  assert.equal(F.calendar(YEARROUND, 2027, CROPS), null);
  const noSeason = F.frostDates({ ...NYC, gsl32: null }, 2027);
  assert.equal(noSeason.season, null);
  assert.equal(noSeason.last28, null);
});

test('frost dates: median, late and early in the right order', () => {
  const fd = F.frostDates(NYC, 2027);
  assert.deepEqual(fd.last.map(F.iso), ['2027-04-09', '2027-03-30', '2027-03-14']);
  assert.deepEqual(fd.first.map(F.iso), ['2027-11-06', '2027-11-20', '2027-12-06']);
  assert.equal(F.iso(F.baseDate(NYC, 2027, 'p50')), '2027-03-30');
  assert.equal(F.iso(F.baseDate(NYC, 2027, 'p10')), '2027-04-09');
  assert.equal(fd.season[1], 236);
});

test('seed calendar: tomato from the UNH timing (6-8 weeks indoors, out 1-2 weeks after)', () => {
  const [row] = F.calendar(NYC, 2027, CROPS.filter((c) => c.name === 'Tomato'));
  assert.deepEqual(row.out.map(F.iso), ['2027-04-06', '2027-04-13']); // Mar 30 + 7 and + 14 days
  assert.deepEqual(row.indoor.map(F.iso), ['2027-02-09', '2027-02-23']); // Apr 6 - 8 weeks, - 6 weeks
});

test('seed calendar: cool crops go out before the frost date, direct sowing has no indoor window', () => {
  const cal = F.calendar(NYC, 2027, CROPS);
  const by = Object.fromEntries(cal.map((r) => [r.crop.name, r]));
  assert.deepEqual(by.Cabbage.out.map(F.iso), ['2027-03-02', '2027-03-02']);
  assert.deepEqual(by.Spinach.out.map(F.iso), ['2027-02-16', '2027-03-09']);
  assert.equal(by.Radish.indoor, null);
  assert.equal(by.Bean.out[0].getTime(), F.baseDate(NYC, 2027).getTime());
  assert.equal(by.Pea.out, null, 'soil-timed crops get no date');
  for (const r of cal) if (r.indoor) assert.ok(r.indoor[0] <= r.indoor[1] && r.indoor[1] <= r.out[0], r.crop.name);
});

test('seed calendar in a leap year counts real days', () => {
  const [row] = F.calendar(NYC, 2028, CROPS.filter((c) => c.name === 'Pepper'));
  // Out = Mar 30 + 14 = Apr 13, 2028. Indoors 8-10 weeks before: Feb 3 and Feb 17 (Feb 2028 has 29 days).
  assert.equal(F.iso(row.out[0]), '2028-04-13');
  assert.deepEqual(row.indoor.map(F.iso), ['2028-02-03', '2028-02-17']);
});

test('warm stations: calendar can start in the previous autumn', () => {
  const [row] = F.calendar(WARM, 2027, CROPS.filter((c) => c.name === 'Pepper'));
  assert.equal(F.iso(row.out[0]), '2027-02-03');
  assert.equal(F.iso(row.indoor[0]), '2026-11-25');
});

test('text helpers', () => {
  assert.equal(F.weeksText([-4, -2]), '2–4 weeks before the last frost');
  assert.equal(F.weeksText([1, 2]), '1–2 weeks after the last frost');
  assert.equal(F.weeksText([2, 2]), '2 weeks after the last frost');
  assert.equal(F.weeksText([-2, -1]), '1–2 weeks before the last frost');
  assert.equal(F.weeksText([0, 0]), 'on or after the last frost date');
  assert.equal(F.chanceText(100), 'every year');
  assert.equal(F.chanceText(34.5), 'in about 3 of every 10 years');
  assert.equal(F.chanceText(6.7), 'in about 7 of every 100 years');
  assert.equal(F.chanceText(0), 'in fewer than 1 of every 100 years');
  assert.equal(F.chanceText(undefined), '');
  assert.equal(F.mdLong('04-09'), 'April 9');
  assert.equal(F.mdShort('11-20'), 'Nov 20');
  assert.equal(F.mdLong('bad'), '');
  assert.equal(F.span([F.dateIn('03-01', 2027), F.dateIn('03-01', 2027)]), 'Mar 1');
  assert.equal(F.span([F.dateIn('03-01', 2027), F.dateIn('03-15', 2027)]), 'Mar 1 – Mar 15');
  assert.equal(F.daysUntil(F.dateIn('03-30', 2027), new Date(Date.UTC(2027, 2, 1, 23, 59))), 29);
});

test('crop table is well formed', () => {
  const names = new Set();
  for (const c of CROPS) {
    assert.ok(!names.has(c.name), `duplicate ${c.name}`); names.add(c.name);
    assert.ok(c.out || c.soilText, c.name);
    if (c.out) assert.ok(c.out[0] <= c.out[1] && Number.isInteger(c.out[0]) && Number.isInteger(c.out[1]), c.name);
    if (c.indoor) assert.ok(c.indoor[0] <= c.indoor[1] && c.indoor[0] > 0, c.name);
    if (c.cool && c.out) assert.ok(c.out[1] <= 0, `${c.name} is cool-season but goes out after the frost`);
    if (c.how === 'either') assert.ok(c.soil > 0, c.name);
  }
});

test("Mother's Day is the second Sunday in May", () => {
  assert.equal(F.iso(F.mothersDay(2027)), '2027-05-09');
  assert.equal(F.iso(F.mothersDay(2022)), '2022-05-08');
  assert.equal(F.iso(F.mothersDay(2026)), '2026-05-10');
});

test('chanceAfter places a date between the published odds without interpolating', () => {
  const st = { status: 'normal', occ32: 100, lst32: ['05-16', '05-04', '04-20'], fst32: ['09-25', '10-08', '10-20'] };
  const at = (m, d) => F.chanceAfter(st, new Date(Date.UTC(2027, m - 1, d)), 2027);
  assert.deepEqual([at(5, 16), at(5, 9), at(4, 25), at(4, 1)], ['under1', '1to5', '5to9', 'over9']);
});
