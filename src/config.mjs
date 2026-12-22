// Site settings. Environment variables (set on the host) override the defaults.

export const SITE = {
  name: 'Frost Odds',
  tagline: 'Frost dates by ZIP, with the odds',
  // One line to change when the site gets its real address.
  url: (process.env.SITE_URL || 'https://frost-odds.onrender.com').replace(/\/$/, ''),
  gscToken: process.env.GSC_TOKEN || '', // Google Search Console meta-tag verification
  owner: 'Ideal Intelligence',
  contact: 'support@idealailabs.com',
};

/** Date the pages' text and the crop table were last checked against their sources. */
export const CHECKED = '2026-12-17';

/**
 * Sitemap lastmod per page type: the day the words or data on those pages last really changed. Change by hand,
 * never from the build date. Pages not listed use CHECKED; guides use their own `updated` or `published`.
 */
export const UPDATED = { home: '2026-12-20', lastFrost: '2026-12-21', states: '2026-12-20', cities: '2026-12-21', tomatoes: '2026-12-22' };

export const INDEXNOW_KEY = 'a4d27e0c9b5f4e81b3c6d8f2e1a7c905';

/**
 * The spring the seed calendars are for. From August on, the build uses next year's spring.
 * Override with SPRING_YEAR (tests use it). Rebuild once a year, in August or later.
 */
export const SPRING_YEAR = Number(process.env.SPRING_YEAR) || (() => {
  const t = new Date();
  return t.getUTCMonth() >= 7 ? t.getUTCFullYear() + 1 : t.getUTCFullYear();
})();

/**
 * Product link slots. Today every slot is a plain Amazon search with NO affiliate tag, and it earns nothing.
 * When the owner joins a program (Gardyn on FlexOffers for the indoor garden; Amazon Associates; a frost
 * cloth seller), set PARTNER_LINKS on the host, e.g.
 *   {"indoorGarden":{"name":"Gardyn","url":"https://track.flexlinkspro.com/..."}}
 * A slot with a partner URL becomes rel="sponsored" and the disclosure line switches to the commission wording.
 * No rankings, no "best" claims: one plain link per need.
 */
export const SLOTS = {
  indoorGarden: { lead: 'Too cold to plant outside yet? An indoor garden with a grow light lets you grow herbs and greens now:', label: 'indoor garden kits', query: 'indoor herb garden grow light' },
  seedKit: { lead: 'Starting seeds indoors? You need trays, a humidity dome and a light:', label: 'seed-starting kits', query: 'seed starting kit grow light tray dome' },
  frostCloth: { lead: 'Frost forecast after you plant? A frost cloth covers beds overnight:', label: 'frost cloth plant covers', query: 'frost cloth plant cover' },
};

export const MONEY = {
  partners: (() => { try { return JSON.parse(process.env.PARTNER_LINKS || '{}'); } catch { return {}; } })(),
};

/** The studio's weather app, for one honest "from the makers of" line in the footer. */
export const SISTER = { name: 'Baroline', what: 'a barometric pressure app', url: 'https://nalhamzy.github.io/baroline/' };
