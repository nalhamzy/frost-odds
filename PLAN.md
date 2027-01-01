# Frost Odds: plan

Idea and scoring: `IdealIntelligenceMobileApps/research/market-scans/2026-12-15-affiliate-ideas/REPORT.md`, "New sites" → "4. Frost dates by ZIP + indoor garden (36)".

## Why
- Demand (US, Keyword Planner ranges, read 2026-12-15): "last frost date" and "first frost date" 1K–10K; "frost dates by zip code" 100–1K; zone-map searches 10K–1M ("usda zone map", "what planting zone am i in"). Bids are tiny ($0.02–0.42): low commercial intent.
- The big almanac site owns the ZIP lookup with one date per ZIP. We win on better data: NOAA's odds (10/50/90%), the station named on every page, rare-frost and year-round-frost answers, and a calendar per city.
- Season: searches peak February–April 2027. Launch in December so Google has weeks to index.

## Money (off at launch)
- Gardyn indoor garden: 16% on FlexOffers, 30-day cookie, $674–899 unit, PayPal. Not joined. Slot `indoorGarden` is ready (`PARTNER_LINKS`).
- Seed-starting kit and frost cloth: plain Amazon searches today, untagged; join Amazon Associates later if traffic comes.
- Expect little ad income; the bet is traffic plus a few indoor-garden sales.

## Launch steps (each needs the owner's yes)
1. Create GitHub repo `nalhamzy/frost-odds` and push.
2. Render static site: build `npm test && npm run build`, publish `dist`, `NODE_VERSION=22`, `SITE_URL`.
3. Search Console: verify (`GSC_TOKEN`), submit the sitemap. IndexNow ping.
4. Add the site to `ops/growth/web-analytics/README.md` and `ops/monitoring/web-sites/MONITORING.md`.

## After launch
- Weeks 1–4: watch indexing of the 1,170 city pages. If Google indexes few, put the top 300 cities in the sitemap first rather than adding pages.
- January: 2–3 guides per run from Search Console queries (e.g. "when to plant tomatoes in <state>", "frost dates <state>"), per `SEO_RUN_RULES.md`.
- Each August: rebuild so the seed calendars move to the next spring.

## Keep / stop line
Read on **day 90 after launch**: keep if the last 28 days show **at least 10,000 Google Search Console impressions and at least 200 clicks**. Otherwise stop work on it (leave it up, no more pages). Ad income will be low either way; affiliate links are switched on only once the line is met.

## Run log

### 2026-12-18: quality pass on the city pages (no new pages)
Sampled Denver, Tampa, Los Angeles, Duluth, Houston, San Jose, New York, Portland ME, Juneau, Honolulu, Butte, El Paso. What was weak and what changed:
- The two near-identical 27-row seed calendars were most of every page. Now one table with a "Safer: outdoors from" column and one sentence on the shift in days.
- New section "How frost varies around <city>": other NOAA stations within 25 miles with height, dates and days earlier or later, the local range, and the city's place in its state. All from `data/stations.json`.
- 45 cities where frost comes in under half of years (Tampa, Phoenix, Corpus Christi) were told a "typical last spring frost" and given a full calendar from it. They now say "Most years, no frost here", with the risk window and a short tender-crop table.
- Wrong or confusing, fixed: "in about 10 of every 10 years" (now "almost every year"); "First fall frost January 12" (now "First frost of winter"); Honolulu and Juneau listed "nearby" cities 1,500 to 3,900 km away (now within 300 km or the same state); Colorado's state page credited "distance from the coast"; miles now come before km; NOAA's clipped station names are spelled out.
- FAQ: the season-length repeat is gone; a Mother's Day question is added where it is a real one, and the hard-freeze gap.
- Home: the big-city table now lists the 24 largest cities with yearly frost (with state), and links every state. State pages list the 1,000+ smaller towns that share a listed city's station.
- Checked against NCEI's own station files: Denver-Stapleton, Superior (Duluth), Portland Jetport, UCLA. All matched.
- Sitemap lastmod is set by hand per page type (`UPDATED` in `src/config.mjs`).

### 2026-12-20: the "2027" searches
Search Console, first 3 days: "last frost date 2027" and its by-ZIP and my-area forms are most of what the site is shown for, at positions 5 to 7. City titles already carried the year; no page answered the question for the whole country.
- New `/last-frost-date/` (no year in the address, so it keeps its history each August).
- Home title and description carry the spring year. City pages: year in the h1 and first FAQ question, and a line with the weekdays and first weekend after the safer date. Same line in every ZIP result.
- Fixed: the ZIP result counted days to a "typical last frost" in places where most years have none (Tampa).

### 2026-12-21: one main page for "last frost date 2027", frost-night guides refreshed
Search Console, 28 days to 12-19: 2 clicks, 280 impressions, average position 12.7. "last frost date 2027" 17 impressions at 5.9, "... by zip code 2027" 8 at 5.4; "is 36 degrees freezing" 2 at 8.0; "when to cover plants for frost" 2 at 72.5. `/last-frost-date/` still unknown to Google.
- Cannibalization: `/guides/last-frost-date/` had its own ZIP box and a "by ZIP code" FAQ, so it competed with `/last-frost-date/` for the same search. It is now the explainer ("Last Frost Date Meaning: How It Is Worked Out": how NOAA builds the date, why charts disagree) with a box at the top sending date-seekers to `/last-frost-date/`. No canonical change; both stay indexable with different jobs.
- `/last-frost-date/` title now "Last Frost Date 2027 by ZIP Code, City and State + Map"; description starts "Last frost date 2027 by ZIP code". Already in the top menu of every page and on state pages; now also in each city page's spring 2027 line, the guides hub, and the related links of the seed-starting and planting-zone guides.
- `/guides/frost-vs-freeze/` refreshed for "is 36 degrees freezing": why frost forms at 36°F (NWS La Crosse: ground up to 10°F colder than at 4–5 ft), WRCC freeze categories, NWS advisory criteria by office, SDSU crop groups. Title "Is 36 Degrees Freezing? Frost vs Freeze vs Hard Freeze".
- `/guides/how-to-protect-plants-from-frost/` refreshed for "when to cover plants for frost": what to do at each forecast low, which plants need a cover, how to cover (CSU, UF/IFAS, Iowa State), when to take it off, and a city table with "keep covers handy until" (the 1-in-10 last 36°F date). Replaced a UF link that now redirects to a generic page. Title "When to Cover Plants for Frost (and How to Do It)".
- Volumes: not measured this run (Keyword Planner stays with the main session).

### 2026-12-22: tomato pages
"When to plant tomatoes in <state>" is searched each spring, and the results are Extension pages plus thin content sites. Volumes not measured (Keyword Planner needs Chrome).
- New `/when-to-plant-tomatoes/` (no year in the address): lookup, table of every state, what waiting for the safer date buys, and where the frost rule fails (Houston).
- New `/when-to-plant-tomatoes/ohio/` and `/texas/`. Not 50 pages: a page that only swaps the state name is a doorway page. A state is added only when it has published local dates to check against NOAA. Decide on more after these two have been in Google for about 6 weeks.
- Ohio: OSU says both mid-May and May 20; NOAA has 99 of 121 stations at 1-in-10 odds or less by May 15 and 117 by May 20. North and central Ohio share a median date; the lake shore is the real difference.
- Texas: Houston's county chart is a month later than the frost rule, Lubbock's agrees with it. Lubbock's calendar gives two different times for the second crop (July 9-24 on the card, August on the chart); the page says so.
- Links to the tomato pages from home, `/last-frost-date/`, state pages, city pages and two guides.
- Sources were read as PDFs/pages on 2026-12-22; the URLs are in `SRC` in `src/tomatoes.mjs`.

### 2026-12-25: seed-starting chart by date (published 2026-12-25 on the owner's yes in TECH main)
People type "when to start seeds indoors chart", "seeds to start in january zone 7", "seed starting calendar zone 6" (Google suggestions, US). The guide only gave weeks, and dates for one city. Google Trends (US web): this search peaks in February and doubled from November to December.
- `/guides/when-to-start-seeds-indoors/` now has a 2027 chart: 21 crops by six last-frost dates (March 15 to June 1), what to start from December to April, and why the chart uses frost dates and not zones. Same address, new title.
- No page per zone: we have no zone data, and a zone does not set a frost date.
- Growth plan and video briefs: `IdealIntelligenceMobileApps/ops/growth/web-sites/2026-12-25-frost-odds.md`.

### 2027-01-01: the date in the search result, and two January pages
Search Console, 28 days: "last frost date 2027" and its forms about 190 impressions at positions 4 to 7, 1 click. Google shows the home page and city pages; `/last-frost-date/` is still unknown to it.
- Why no clicks (our reading, not proven): no title or home snippet showed a date, and the home title said "Frost Dates 2027", not "Last Frost Date 2027".
- Two jobs for two pages now. Home owns "last frost date 2027 by ZIP code" (Google already shows it); `/last-frost-date/` owns "by state", the map and the city lookup. This replaces the 2026-12-21 choice to make `/last-frost-date/` the ZIP page too.
- City titles carry the date ("Typically May 4"). State pages open with the state's typical date, safer date and first frost, and link to their own row on `/last-frost-date/` (`#ohio`). City lists show the safer date under the typical one; the big-city table on the home page moved up under the ZIP box.
- New `/guides/what-to-plant-in-january-and-february/` (1K–10K for each month, worldwide) and `/guides/when-to-start-tomato-seeds-indoors/` (1K–10K; also peppers, 100–1K). The seed chart stays the page for "when to start seeds indoors"; it has no outdoor jobs and no dates by state, which is what these two add.
- Outdoor jobs in the January and February page list hardy crops only: the frost rule alone would put tomatoes out in February in the South, a month before the county chart says (see Houston, 2026-12-22).
- Sources read 2027-01-01: UNH, Oregon State, New Mexico State, UC Master Gardeners of Santa Clara County, UF/IFAS, University of Illinois Extension.
