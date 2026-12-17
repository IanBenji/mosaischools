# MOSAI Schools search audit • 17 December 2026

## Phase 1 baseline • e6a58f8

The live www sitemap, raw responses, Chrome without scripts and Chrome with both saved campus selections were checked. All 13 routes returned 200 with one H1, unique titles and descriptions and matching canonical URLs. OG and Twitter share one image. JSON-LD already describes the organisation, campus subtypes, addresses, site and inner breadcrumbs. All 97 sampled same-origin resources from the browser crawl returned 200. The five school PDFs match the repository. No broken internal fragment targets detected. Four footer social links point to #. No rendered horizontal overflow detected at 360 and 1366 px. Several pages overflowed before scripts ran, especially contact. No authenticated services or real form submissions were exercised.

Existing routes are /, /about, /programs, /admissions, /scholarships, /donate, /news, /calendar, /downloads, /gallery, /contact, /privacy and /terms. Both HTTPS hosts return 200 for / and /about despite www canonicals. HTTP redirects to HTTPS. /about/ and /about.html redirect temporarily. All nine requested destinations and a missing-page probe returned genuine 404s. /admin returns a noindex shell but robots blocks crawling it. /login, /teacher and /parent returned 404. The live search tool produced no site: results. Only Search Console can establish indexing coverage.

### Architecture and priorities in implementation order

1. Keep Vite 8, React 19, Router 7, Tailwind, StaticRouter and renderToString. npm ci, build and lint passed on an isolated archive. scripts/prerender.mjs creates clean HTML, sitemap, 404 and admin. src/main.jsx replaces the DOM to respect campus state. src/App.jsx eagerly imports public pages. Use the existing src/lib/seo.js and RouteSeo, avoid a framework migration. Cloudflare Worker assets use 404-page and API-first routing. Update wrangler.jsonc, worker/index.js, public/robots.txt and cache headers for canonical host redirects and index control. Legacy Vercel fallback and GitHub Pages script must not replace the production build.
2. Move CampusProvider inside both routers. Explicit campus paths override storage on first paint and history navigation. Preserve the picker, navbar, timed transition, saved choice and shared routes. Currently Bunono survives reload but shares / and the default HTML is Nalugala. Add both campuses and seven service pages through shared PageHeader, campus.js, fees.js, Footer, Programs and new content modules. Use the approved photos and school PDFs. No verified GPS pins, stops, fares, reviews or accreditation claims. The current Bunono query covers the entire town.
3. Restore content in the initial /news HTML (zero articles versus three rendered). Keep useSheetData, Google Sheets CSV announcements, session cache and bundled event and document fallbacks. src/pages/Admin.jsx is an Excel/CSV checker, not a database-backed publisher. Disabled dashboards rely on mocks and local storage. Keep them disabled. Add separate reviewed articles, previews and automatic build discovery with draft exclusion. Ensure event data describes actual dated activities.
4. Replace generic links in src/sections/Programs.jsx and both News pages. Improve src/sections/Hero.jsx, PageHeader, images, fonts and route loading. Existing images lack srcset and dimensions, hashed assets revalidate. Preserve responsive layouts and effects. Recheck under a throttled mobile profile.
5. Contact and giving use /api/contact and Cloudflare Email Routing. The README still describes EmailJS. Admissions prepares a Gmail URL containing child details. No receipt is observable. Change to same-origin delivery with an explicit success check and retain manual alternatives. Avoid automatic GA link/form collection, full URLs, query strings and user data. Update analytics.js, RouteAnalytics, application/contact components, environment examples and handoff notes. No GA tag or Search Console HTML token observed on home. DNS verification is unknown.
6. Verify clean builds, metadata, published routes, URL aliases, bad paths, links, schema, image resources, switch history, mobile widths and analytics with synthetic data. Separate local results from deployed evidence.

### Live Lighthouse 13.9.0

Single lab runs with simulated throttling. No field INP data. Concurrent local activity can affect timings.

| Page | Performance | SEO | LCP | TBT | CLS | Transfer KiB |
|---|---:|---:|---:|---:|---:|---:|
| Home mobile | 55 | 92 | 6.4 s | 570 ms | 0 | 2896 |
| Admissions mobile | 44 | 100 | 5.4 s | 3110 ms | 0 | 2078 |
| News mobile | 68 | 92 | 4.2 s | 430 ms | .003 | 822 |
| Home desktop | 82 | 92 | 2.3 s | 60 ms | 0 | 4330 |

Generic Learn More and Read more anchors cost SEO points. Estimated mobile image savings on home were 1965 KiB. Performance and search rankings need separate measurement.

### Search intent and school evidence

[St Agnes](https://www.stagnesprimaryschool.com/admissions/fees) connects costs, visits and applications. [Firm Found](https://www.firmfoundltd.com/) surfaces Katabi campus information. [Kissyfur](https://kissyfuruganda.com/daycare-centre/) provides practical daycare information. [SchoolsArena](https://schoolsarena.com/sch/mosai-schools-entebbe) has an unverified day listing. The [school fee sheet](https://www.mosaischools.com/documents/mosai-fee-structure-2027.pdf) confirms day and Primary boarding bands for both campuses from Term I 2027. School documents take priority.

Target Nalugala and Bunono for directions, Katabi for nursery, Entebbe for daycare and primary, Wakiso for boarding, Entebbe Road for transport enquiries and 2027 admissions for applications. Let fees explain actual costs and inclusions. These are intent hypotheses, with no measured local keyword volumes. Compare campus and service queries, clicks, visits and successful enquiries in 28-day windows after launch.

## Implementation and verification • 17 December 2026

The working tree now builds 24 public pages. [Route inventory](seo-routes.csv) covers the metadata, structured data types and viewport results. See [release and account checklist](seo-operations.md) for external work. No live deployment or account changes were performed.

| Area | Production baseline | Candidate |
|---|---|---|
| Campus selection | Stored browser preference, default campus in static output | Both /campuses/nalugala and /campuses/bunono work directly. Explicit path takes priority, other pages remember the selection. |
| Services | Information spread over existing pages | Seven standalone guides, linked fees and requirements, visits and admissions |
| Public links | Four placeholder social links and generic labels | Removed unverified handles and added descriptive destinations |
| News | Notices and links to generic destinations | Retained notices plus two independently addressable articles, related reading, category, dated byline, editorial preview, image and seven offline drafts |
| Rendering | 13 static pages and a full client-side render | 24 static pages, route splitting, responsive WebP variants, local variable fonts and deferred layout for long pages |
| Index controls | Duplicate HTTPS hosts, noindex on crawler-blocked staff tool | Worker 301 logic and crawlable noindex, disabled portals still unavailable |
| Analytics | Client GA code could transmit full URLs if enabled | Optional Worker relay with strict path and event checks, no free text or automatic form listeners |
| Application | Gmail compose handoff placed application fields in a URL | Same-origin form with Worker email acknowledgement, printable fallback and failure messaging |

### Candidate Lighthouse 13.9.0

Single runs against a local gzip-compressed static preview of the production output. Lighthouse scores measure specific pages, with no ranking guarantee. A later cleanup restored the configurable base path and adjusted an article breadcrumb, admin import guard and expression formatting. These scores precede that cleanup. The final build was tested separately.

| Page | Performance | SEO | FCP | LCP | TBT | CLS | Transfer KiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Home mobile | 53 | 100 | 1.0 s | 4.8 s | 2890 ms | 0 | 716 |
| Admissions mobile | 63 | 100 | 1.4 s | 2.9 s | 3610 ms | 0 | 410 |
| News mobile | 73 | 100 | 0.9 s | 2.8 s | 1090 ms | .002 | 464 |
| Home desktop | 69 | 100 | 0.6 s | 1.2 s | 540 ms | .010 | 1339 |
| Bunono campus mobile | 65 | 100 | 2.0 s | 2.0 s | 4320 ms | 0 | 405 |
| Fees mobile | 66 | 100 | 1.9 s | 2.0 s | 4590 ms | 0 | 351 |

All six SEO checks scored 100. Mobile transfer fell approximately 75% on home, 80% on admissions and 44% on news. Performance did not reach 90. Home mobile fell two points and desktop fell thirteen points. The homepage CPU benchmark index changed from 1147.5 live to 430.5 in the later mobile test. Origin, CPU load, caching and third-party scripts differed. This comparison cannot establish the effect on real users.

The main remaining issue is long main-thread work. Traces showed substantial layout and style cost. The existing client still redraws the page to reflect the saved campus. A deeper hydration change would require deterministic initial state across dates, captcha, sheet data and campus selection. Test that separately before replacing the current renderer. Repeat at least three runs per representative URL on the same idle device after deployment. Establish 75th-percentile LCP, INP and CLS when sufficient real-user data becomes available.

### Tests and boundaries

- Production build, ESLint, static SEO checks and isolated Worker tests passed. Static checks covered 24 pages and 146 assets, including image variants, social previews, linked PDFs, canonical and fragment targets, JSON-LD parsing and incoming links. Browser viewport tests are separate from the static checks.
- Chrome exercised each URL without JavaScript and with each saved campus at 360 and 1366 CSS pixels. All 72 cases passed. Mobile screenshots reviewed for homepage, fees, campus and story templates. Both campus switching directions, browser history, refresh and preserving campus into the application form passed.
- Local Cloudflare testing returned 301 for a duplicate hostname and preserved a sample query, 404 for an unknown page, 200 on the Bunono page and noindex on /admin. Unit fixtures verify the intended absolute HTTPS targets. Verify Cloudflare rules on the real domains after release.
- The staff editor loaded a published article, imported all seven draft files and exported JSON. No articles were sent to an external publisher. Office staff still use their existing workbook for short announcements.
- A separate test bundle with dummy public IDs demonstrated one start, no conversion on failure, one submission on successful retry, one visit request, phone and WhatsApp clicks and the Search Console meta tag. Captured analytics payloads excluded the synthetic private fields and query string. Worker fixtures captured only an allowed GA event. No external mail or Google account was used for submission tests.
- No authenticated backend, Google ownership, profile access, genuine route fares or map coordinates were assumed. Real email delivery, search indexing, rich results, traffic, enquiry growth and admission outcomes remain unverified.
