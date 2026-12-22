# Frost Odds

US frost dates by ZIP code and city, with the odds (10%, 50% and 90% dates) from NOAA's 1991–2020 climate normals, plus a seed-starting calendar for each place. "Frost Odds" is a working name; no domain is bought.

The structure copies `dip-and-dose` and `tide-and-bite`: plain Node 20+ ES modules, template strings, no framework, no npm dependencies. Nothing is fetched at build time; the data lives in `data/`.

## Build

```
npm test                 # node --test: date maths, data checks, full build into a temp folder
npm run build            # writes dist/ (about 10 s)
npm run serve            # http://localhost:8793
```

`SPRING_YEAR=2028 npm run build` builds the calendars for another spring. Without it the build uses next spring from August on, this spring before that, so **rebuild once each August** (or any time after) to roll the calendars forward.

The build refuses to finish if a title is over 60 characters, a description over 155 or under 70, two titles match, a page lacks exactly one h1, a page shows `undefined`/`NaN`/`null`, a banned brand or "best" claim appears, an internal link goes nowhere, or the inline CSS passes 15 KB.

## Pages (1,236 + 404)

| Path | What it is |
|---|---|
| `/` | ZIP lookup (in the browser), why odds matter, big cities, guides, FAQ |
| `/last-frost-date/` | "Last frost date <spring year>": ZIP **or city** lookup, map of the lower 48, share of stations past their dates by the 1st and 15th, table of every state, what can be known about the coming spring with NOAA's seasonal outlook, FAQ. Code in `src/last-frost.mjs`. The address has no year on purpose: the page rolls to the next spring with the August build |
| `/frost-dates/` | States hub with the ZIP lookup |
| `/frost-dates/<state>/` | 51 state pages (50 + DC): every city with its typical last and first frost and season length, the state's earliest and latest station |
| `/frost-dates/<state>/<city>/` | 1,170 city pages: answer box, station + ID + distance + years used, odds table (36/32/28°F), how frost varies around the city (other NOAA stations within 25 miles, with height and the difference in days; the city's place in its state), one seed calendar from the median date with the safer 10% date in its last column, a shorter "planting around frost" table where frost comes in under half of years, FAQ with the page's own numbers, nearby cities. JSON-LD: Dataset, FAQPage, BreadcrumbList |
| `/when-to-plant-tomatoes/`, `.../ohio/`, `.../texas/` | Tomato dates: ZIP or city lookup that answers for tomatoes first, a table of every state, and a page for a state ONLY where it has its own published planting advice to compare with the frost records. Code in `src/tomatoes.mjs`; add a state in `STATE_PAGES` |
| `/guides/<slug>/` | 8 guides (`src/guides/*.mjs`), tables built from the station data |
| `/how-we-get-the-dates/` | Source, rules, limits; Dataset JSON-LD |
| `/about/`, `/privacy/` | Hand-written |

The ZIP lookup loads `/data/zip/<first 3 digits>.json` (891 files) and renders with the same modules the build uses (`src/shared/frost.js`, `crops.js`, `render.js`, copied to `/assets/shared/`). The full ZIP stays in the browser, after `#` in the address.

The city search (only on `/last-frost-date/`) loads `/data/places/<first letter>.json`: the 1,170 cities plus the 1,051 towns that share a city's station, searched by `src/shared/places.js`.

**NOAA outlook:** `OUTLOOK` in `src/last-frost.mjs` is read by hand from the Climate Prediction Center discussion (issued 2026-12-17; next 2027-01-21). It shows only while `SPRING_YEAR` matches its key. Re-read the page and update it monthly until April, or delete the entry; never leave an old issue date under new words.

## Data

Sources (all public domain US government data), downloaded 2026-12-17:
- **NOAA NCEI U.S. Climate Normals 1991–2020, annual/seasonal, by station** — https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz (54 MB, 15,616 station CSVs). Fields used: `ANN-TMIN-PRBLST-T{28,32,36}FP{10,50,90}`, `ANN-TMIN-PRBFST-T{28,32,36}FP{10,50,90}`, `ANN-TMIN-PRBGSL-T32FP{10,50,90}`, `ANN-TMIN-PRBOCC-LSTH032/028`, each with its measurement flag, completeness flag and years. Meaning checked in NCEI's `Normals_ANN_Documentation_1991-2020.pdf`, `Readme_By-Variable_By-Station_Normals_Files.txt` and `Normals_Calculation_Methodology_2020.pdf` (spring dates = chance the last freeze is on or after the date; fall dates = chance the first freeze is on or before; flag V = year-round risk; flag Y = too few freezes).
- **Census 2024 Gazetteer** `2024_Gaz_zcta_national.txt` and `2024_Gaz_place_national.txt` — https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/
- **Census 2020 ZCTA-to-place relationship file** `tab20_zcta520_place20_natl.txt` — https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/
- **Census Vintage 2024 city and town population estimates** `sub-est2024.csv` — https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/

Coverage today: 6,814 usable stations (6,536 with dates, 113 "frost is rare", 165 "frost any month"), 33,642 ZIPs (1,832 big (over 300 sq mi) or far (center over 40 km from a station) ZIPs get a pick-your-town list from the Census 2020 ZIP-to-place relationship file instead of one answer; 74, mostly remote Alaska, have no station within 100 km and get no dates), 1,170 city pages from incorporated places of 15,000+ people (68 such places had no station within 25 km and 4 sit next to a "frost any month" station, so they have no page; places sharing a station are listed on the bigger one's page).

Rules (also on `/how-we-get-the-dates/`): 50 states + DC only; completeness S or R only (E and P dropped); a ZIP or city gets its nearest station, or one ≤10 km farther and within 150 m of height with a longer record; city pages only within 25 km; one page per station (the bigger city wins, the others are listed); ZIPs over 300 sq mi, or whose center is over 40 km from a station, list the towns inside or touching them (each with its own station) and nearby city pages, and the user picks.

### Refresh

The 1991–2020 normals do not change until NOAA publishes 2001–2030 (expected about 2031). To rebuild the data anyway (new Census vintage, changed rules):

```
mkdir ncei census
curl -O https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz
tar -xzf us-climate-normals_*.tar.gz -C ncei
# into census/: unzip 2024_Gaz_zcta_national.zip and 2024_Gaz_place_national.zip, and sub-est2024.csv
DOWNLOADED=YYYY-MM-DD node tools/import-data.mjs ncei census
npm test
```

`test/data.test.mjs` pins a few values read by hand from NCEI's files (Central Park, Salt Lake City, Tampa, Miami); update them only after reading the files again.

## Seed calendar

`src/shared/crops.js`: 31 crops from the University of New Hampshire Cooperative Extension fact sheet "Growing Vegetables: When to Plant your Vegetable Garden" (Downing and Saunders, April 2016), https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet, read 2026-12-17. Indoor start window = first planting-out day minus the chart's seed-to-transplant weeks. Crops the chart times by soil temperature get no date. All date maths is in `src/shared/frost.js` and tested in `test/frost.test.mjs` (leap years, Feb 29, cold seasons that cross New Year, rare and year-round frost, missing data).

## Sitemap dates

`UPDATED` in `src/config.mjs` holds the lastmod for the home, state and city pages; guides use `updated` or `published`; the rest use `CHECKED`. Change a date by hand only when those pages' words or data change. It is never the build date.

## Settings (environment variables on the host)

| Variable | Use |
|---|---|
| `SITE_URL` | Canonical URL. Default `https://frost-odds.onrender.com` (also in `src/config.mjs`, one line) |
| `GSC_TOKEN` | Google Search Console meta-tag token (home page only) |
| `SPRING_YEAR` | Force the calendar year |
| `PARTNER_LINKS` | JSON, e.g. `{"indoorGarden":{"name":"Gardyn","url":"https://..."}}`. Keys: `indoorGarden`, `seedKit`, `frostCloth`. A set key turns that slot into a `rel="sponsored"` link and the disclosure line into the commission wording |

Money is off today: every slot is a plain Amazon search with no tag, and the line under it says it earns nothing. No ads. Google Analytics G-LGG5NC67BR is in `src/analytics.mjs` (the studio snippet, same as dip-and-dose); the privacy page describes it.

## Publish (not done; needs the owner's yes)

Render static site: new GitHub repo `nalhamzy/frost-odds` → Render "Static Site", build command `npm test && npm run build`, publish directory `dist`, env `NODE_VERSION=22` and `SITE_URL`. Or GitHub Pages: run the build in an Action and publish `dist/` (set `SITE_URL` to the Pages URL; the site uses root-relative links, so it needs its own domain or a user/org root, not a `/frost-odds/` sub-path). After it is live: add to Search Console, submit `sitemap.xml`, run `MSYS_NO_PATHCONV=1 node tools/indexnow.mjs --all`, add the row to `ops/growth/web-analytics/README.md`.

## Images

`python tools/make-images.py` (Pillow) writes `assets/icon.svg`, `assets/icon-180.png` and `assets/og.png`. They are committed.
