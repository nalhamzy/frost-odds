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
