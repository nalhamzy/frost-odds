import { GA_SNIPPET } from './analytics.mjs';
import { MONEY, SISTER, SITE, SLOTS, SPRING_YEAR } from './config.mjs';
import { esc } from './shared/render.js';

export { esc };

export const CSS = `
:root{--bg:#f5f8f7;--fg:#14231d;--mut:#52645c;--line:#d3dfda;--card:#fff;--acc:#2a6b4c;--ice:#2f6f9f;--warn:#fbefd6;--warnfg:#7a4b00;--soft:#e8f1ee}
@media (prefers-color-scheme:dark){:root{--bg:#0f1815;--fg:#e6f0ec;--mut:#9db3aa;--line:#2b3c35;--card:#16231e;--acc:#7fd1a6;--ice:#8cc4ee;--warn:#3a2e14;--warnfg:#f3cf86;--soft:#1b2c25}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--ice);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px;z-index:9}
header.top{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between;max-width:840px;margin:0 auto;padding:12px 16px}
.brand{font-weight:800;font-size:20px;color:var(--fg);text-decoration:none;display:flex;gap:8px;align-items:center}
.brand svg{width:28px;height:28px}
nav{display:flex;overflow-x:auto;white-space:nowrap;scrollbar-width:none;max-width:100%}nav a{margin-right:16px;font-size:15px;color:var(--mut);text-decoration:none;padding:6px 0}nav a[aria-current]{color:var(--fg);font-weight:600}
main{max-width:840px;margin:0 auto;padding:0 16px 28px}
h1{font-size:29px;line-height:1.2;margin:10px 0 8px}h2{font-size:22px;line-height:1.25;margin:32px 0 8px}h3{font-size:18px;margin:22px 0 6px}
.lead{color:var(--mut);margin:4px 0 16px;font-size:18px}
.tool{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0}
.tool form{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.tool label{display:block;font-size:14px;color:var(--mut);margin-bottom:3px}
.tool input{font:inherit;font-size:20px;letter-spacing:.06em;width:9.5em;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);min-height:48px}
.btn{appearance:none;border:1px solid var(--acc);background:var(--acc);color:#fff;border-radius:10px;padding:10px 18px;font:inherit;font-weight:600;cursor:pointer;min-height:48px}
@media (prefers-color-scheme:dark){.btn{color:#0f1815}}
#out:empty{display:none}#out{margin-top:14px;border-top:1px solid var(--line);padding-top:8px}
.answer{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--ice);border-radius:12px;padding:12px 14px;margin:14px 0}
.big{font-size:24px;font-weight:800;line-height:1.25;margin:0}
.sub{color:var(--mut);margin:6px 0 0;font-size:15px}
.kv{list-style:none;padding:0;margin:0}
.kv li{display:flex;flex-wrap:wrap;gap:0 10px;align-items:baseline;padding:8px 0;border-bottom:1px solid var(--line)}.kv li:last-child{border-bottom:0}
.kv span{flex:0 0 150px;color:var(--mut);font-size:15px}.kv b{font-size:24px;line-height:1.2}
.kv small{flex-basis:100%;color:var(--mut);font-size:14px}
.note{font-size:15px;color:var(--mut);margin:8px 0 0}
.warn{background:var(--warn);color:var(--warnfg);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.yr{border-left:3px solid var(--line);padding-left:12px;margin:14px 0}
.map{display:block;width:100%;height:auto;margin:10px 0}
.src{font-size:14px;color:var(--mut)}
code{word-break:break-all;font-size:.9em}
.picks{list-style:none;padding:0;margin:8px 0}.picks li{padding:6px 0;border-bottom:1px solid var(--line)}.picks small{color:var(--mut);display:block}
.pick{appearance:none;border:1px solid var(--acc);background:var(--card);color:var(--acc);border-radius:10px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer;min-height:44px;text-align:left}.pick[aria-pressed=true]{background:var(--acc);color:#fff}
.tw{overflow-x:auto;margin:10px 0;-webkit-overflow-scrolling:touch}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}
thead th{font-size:13px;color:var(--mut);font-weight:600;vertical-align:bottom}
td{white-space:nowrap}table.cal td{white-space:normal;min-width:5.2em}table.near th[scope=row]{min-width:8.5em}table.txt td{white-space:normal}table.stick th:first-child{position:sticky;left:0;background:var(--bg);box-shadow:-10px 0 0 var(--bg);max-width:7em}
td small,th small{color:var(--mut);font-weight:400}
.cap{font-size:13px;color:var(--mut);margin:-2px 0 12px}
.list{padding-left:20px}.list li{margin:5px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:0;list-style:none}
.grid a{display:block;height:100%;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card);text-decoration:none;color:var(--fg)}
.grid a b{color:var(--acc);display:block}.grid a span{font-size:14px;color:var(--mut)}
.cols{columns:2 220px;padding-left:20px}.cols li{margin:3px 0;break-inside:avoid}
.muted{color:var(--mut)}.small{font-size:14px}
.buy{font-size:15px;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:12px 0}
.disc{font-size:13px;color:var(--mut);margin:4px 0 12px}
footer{max-width:840px;margin:0 auto;padding:20px 16px 40px;border-top:1px solid var(--line);color:var(--mut);font-size:14px}
footer a{color:var(--mut)}
@media (max-width:420px){.kv span{flex-basis:100%}h1{font-size:26px}}
@media print{header.top,footer,nav,.buy,.disc,.tool form{display:none!important}body{background:#fff;color:#000}.tw{overflow:visible}.tw table{font-size:8pt}.tw td,.tw th{padding:2px 4px}}
`;

export const BRAND_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#2a6b4c"/><g stroke="#dff1fb" stroke-width="2.2" stroke-linecap="round"><path d="M16 4v13M10.4 7.2l11.2 6.5M21.6 7.2 10.4 13.7"/></g><path d="M16 28c0-5 0-7 0-9" stroke="#b9e59a" stroke-width="2.4" stroke-linecap="round"/><path d="M16 22c-4 0-6-2-6.5-5 3.5 0 6 1.5 6.5 5zM16 21c3.5 0 5.6-1.8 6-4.6-3.2 0-5.5 1.4-6 4.6z" fill="#b9e59a"/></svg>';

const NAV = [['/', 'ZIP lookup'], ['/last-frost-date/', `Last frost ${SPRING_YEAR}`], ['/frost-dates/', 'By state'], ['/guides/when-to-start-seeds-indoors/', 'Seed calendar'], ['/guides/', 'Guides'], ['/how-we-get-the-dates/', 'Our data']];

/** Plain Amazon search for a generic product (never a brand). No affiliate tag. */
export const amazonSearch = (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query).replace(/%20/g, '+')}`;

/**
 * Product-link slots from config SLOTS, with one disclosure line under the group. Untagged Amazon
 * searches today; a slot becomes a sponsored partner link when the owner sets PARTNER_LINKS. The
 * disclosure always tells the truth about which kind of link is on the page.
 */
export function slots(keys) {
  const items = (keys || []).filter((k) => SLOTS[k]);
  if (!items.length) return '';
  let paid = false;
  const lines = items.map((key) => {
    const s = SLOTS[key], p = MONEY.partners[key];
    if (p && /^https:\/\//.test(p.url || '')) {
      paid = true;
      return `<p class="buy" data-slot="${key}">${esc(s.lead)} <a href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank" data-partner="${esc(key)}">${esc(p.name)}</a>.</p>`;
    }
    return `<p class="buy" data-slot="${key}">${esc(s.lead)} <a href="${esc(amazonSearch(s.query))}" rel="nofollow noopener" target="_blank">search ${esc(s.label)}</a> <span class="muted small">(Amazon search)</span>.</p>`;
  }).join('');
  const disc = paid
    ? 'We may earn a commission if you buy through a sponsored link above. It never changes the frost dates.'
    : `Product link${items.length > 1 ? 's' : ''} on this site may earn us a commission in future. Today ${items.length > 1 ? 'these are plain search links' : 'this is a plain search link'} and earn${items.length > 1 ? '' : 's'} nothing.`;
  return `${lines}<p class="disc">${disc}</p>`;
}
export const slot = (key) => slots([key]);

export const crumbs = (trail) => `<p class="small muted" style="margin:0">${trail.map(([href, label]) => (href ? `<a href="${href}">${esc(label)}</a>` : esc(label))).join(' › ')}</p>`;
export const cards = (links) => `<ul class="grid">${links.map(([href, title, sub]) => `<li><a href="${href}"><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`).join('')}</ul>`;
export const faqHtml = (items, h = 'Questions people ask') => (items.length ? `<h2>${h}</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}` : '');
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
export const faqLd = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
export const crumbLd = (trail) => ({ '@type': 'BreadcrumbList', itemListElement: trail.filter(([href]) => href).map(([href, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: SITE.url + href })) });

/**
 * Full HTML page. o: path, title, description, body, nav, tool (load the ZIP lookup script), noindex, jsonld (array of nodes).
 */
export function page(o) {
  const url = SITE.url + o.path;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${o.nav === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const ld = o.jsonld && o.jsonld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': o.jsonld }).replace(/</g, '\\u003c')}</script>\n` : '';
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${GA_SNIPPET}<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
${SITE.gscToken && o.path === '/' ? `<meta name="google-site-verification" content="${esc(SITE.gscToken)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a6b4c">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<style>${CSS}</style>
${o.tool ? '<script type="module" src="/assets/app.js"></script>\n' : ''}${ld}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="/">${BRAND_SVG}${esc(SITE.name)}</a><nav aria-label="Main">${navHtml}</nav></header>
<main id="main">
${o.body}
</main>
<footer>
<p>${esc(SITE.name)} shows frost dates from NOAA's U.S. Climate Normals for 1991–2020: the odds from 30 years of records, not a forecast. Check your local forecast before planting out. <a href="/how-we-get-the-dates/">How we get the dates</a>.</p>
<p>From the makers of <a href="${SISTER.url}" rel="noopener">${esc(SISTER.name)}</a>, ${esc(SISTER.what)}.</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/frost-dates/">Frost dates by state</a> · <a href="/guides/">Guides</a> · © ${esc(SITE.owner)}</p>
</footer>
</body>
</html>
`;
}
