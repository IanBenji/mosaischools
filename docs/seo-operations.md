# Search, admissions and publishing handoff

## Release checklist

- [ ] Review the 2027 campus, fee, application and boarding copy against the signed office schedule. Review both news pieces, publication dates and bylines. Confirm rights and parent permissions for existing photos, including social previews. Replace or withdraw an image if permission has changed.
- [ ] Use a supported recent Node release with npm ci. Run npm run build, npm run lint, npm run check:seo and node scripts/check-worker.mjs. The last command needs Node 22.15 or later. Keep the generated HTML and its assets together. The build uses Sharp and the source dimensions. Nunito and Open Sans Latin variable files from Fontsource have their licences in public/fonts.
- [ ] Review a private local build with npx wrangler dev --local. Check desktop, mobile, keyboard navigation, low bandwidth, reduced motion and both campus themes. For staging use a restricted host. Never upload a learner list into a public Google Sheet or a public directory.
- [ ] Use the existing Cloudflare Workers build with npm run build and wrangler.jsonc. The repository's legacy Pages script is unsuitable for production. The Worker now runs before assets for canonicalisation. Review request allowance and cost, DNS, both custom domains, HTTPS and any existing redirect rules. Avoid an opposing www-to-apex rule. Redirect public alternate preview hostnames at the edge or disable them. Preserve /api/* POST semantics. [Cloudflare routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)
- [ ] Verify Cloudflare Email Routing for website@mosaischools.com, the MAIL binding and the verified MAIL_TO recipient. Set MAIL_FALLBACK only for a second authorised recipient. Confirm access controls, retention, spam and rate limits for /api/contact with the school before accepting application data. Limit logs and never log request bodies. Browser arithmetic and rate limits are basic friction, not server-side abuse protection.
- [ ] Send one authorised synthetic staging submission through each form, verify inbox receipt and reply behaviour, then remove test messages. No real emails were sent during local tests. The Worker confirms handoff to Email Routing. A successful handoff is distinct from inbox delivery, admission or enrolment.
- [ ] Publish via the school's normal reviewed workflow. Preserve the previous deployment and the prior environment configuration. If a form, asset or canonical breaks, roll back HTML, Worker and assets together, restore changed edge settings and recheck /admissions. Do not silently resend an application.
- [ ] Confirm HTTP and apex aliases reach https://www.mosaischools.com with path and query intact. Check /about.html, /about/, /admin, a missing path, both campus paths, a published story, all PDF downloads and sitemap.xml. Check map links at both gates, visitor calls and WhatsApp using a school device.
- [ ] Inspect the public HTML in Search Console, test structured data and social previews on actual deployed URLs. [Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org validator](https://validator.schema.org/) serve different purposes. The school calendar is provisional. Term openings are marked as dated activities, with no promise of event search features. Remove or revise provisional dates and 2027 copy when the school confirms changes.

## Accounts and measurement

The Vite variables below are public at build time. Use Cloudflare runtime secrets for private values. Never put a Measurement Protocol secret, mailbox password or private key in a VITE variable.

| Setting | Where | Action |
|---|---|---|
| VITE_GOOGLE_SITE_VERIFICATION | build | Optional token only for the www URL-prefix property. Leave blank for DNS-only verification. |
| VITE_NALUGALA_GEO and VITE_BUNONO_GEO | build | Optional decimal latitude,longitude of each confirmed school entrance. Leave blank until checked. Names and addresses are used otherwise. |
| VITE_GA_MEASUREMENT_ID | build | Enable public events after privacy review. Use the G- identifier of the school web stream. |
| GA_MEASUREMENT_ID | Worker runtime | Use that same web stream identifier. |
| GA_API_SECRET | Worker secret | Create a Measurement Protocol secret for that stream and rotate as needed. |
| MAIL_TO and MAIL_FALLBACK | Worker secrets | Use verified recipients under school control. |
| VITE_SHEET_* and VITE_SHEET_*_EDIT | build | See .env.example. All tab URLs are public. Restrict write access in Google Workspace. |

1. Verify the domain property for mosaischools.com through DNS if possible. Alternatively use HTML-token verification on the exact URL-prefix property. Keep the record or tag after verification. [Search Console ownership](https://support.google.com/webmasters/answer/9008080)
2. Submit [the production sitemap](https://www.mosaischools.com/sitemap.xml) and inspect the two campus paths, fees, admissions and one article. Check user-selected and Google-selected canonical URLs, the rendered page, crawl errors and excluded pages. [Sitemaps report](https://support.google.com/webmasters/answer/7451001)
3. Keep analytics disabled until the school has approved the data handling and any consent requirements. Confirm page visibility before enabling measurement. The client sends only known public path, fixed action, optional campus, temporary random ID and start time to /api/metrics. The Worker checks the sitemap and rebuilds an allowlisted payload. No client GA auto-collection, form capture, ad tags, full URLs, cross-site identifiers or child details. Browser GPC and DNT opt out. The temporary ID resets on reload. This limits returning-user, geography, engagement and attribution analysis.
4. Validate a synthetic payload against Google's [validation endpoint](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events) using a private test stream. Verify events in reports before relying on counts. A 204 from /api/metrics alone cannot establish receipt. [Measurement Protocol reference](https://developers.google.com/analytics/devguides/collection/protocol/ga4/reference)
5. Register campus as an event-scoped custom dimension. Mark application_submit and visit_request as key events. Report phone_click, whatsapp_click, directions_click and application_start separately. These are expressions of intent. A visit request does not prove attendance, and a phone link does not prove a completed call. Use aggregate office totals for confirmed visits and admissions. Keep learner-level records outside analytics.
6. Compare 28-day trends for relevant organic queries, indexed canonical pages, campus impressions, clicks and confirmed application handoffs. Use Search Console and field Core Web Vitals when available. Check the term calendar when comparing demand. Account for seasonal changes and avoid attributing rankings to a single release.

## Publishing

Existing announcements, calendar and downloads still use the spreadsheet workflow. Keep short notices there. Use /news/article-slug links for full stories. A sheet edit alone does not create or deploy an article.

1. Go to /admin and open **School articles and search previews**. Load an existing article or import a JSON draft from docs/drafts. Check dates, image permissions, spelling, byline, headline, category and the search preview. Use two or more useful sections where appropriate. Use existing internal paths for related links.
2. Choose a stable lowercase hyphenated slug. Set the actual publication date. Export the JSON. Saving is local to the device. The checker has no server write capability. Use a restricted staff device and consider Cloudflare Access on /admin. Robots directives do not provide access control.
3. Have the authorised maintainer review the file and place it under src/content/articles using the exported filename. Only publication-ready stories belong there. The build publishes every valid file there, including future-dated files. Keep drafts in docs/drafts. Article photos are mapped in src/lib/articles.js.
4. Rebuild and run the checks. The article registry updates the news lists, related links, route, canonical, Article schema, preview and XML sitemap in the same release. Retain previous slugs or implement a permanent redirect for changed URLs. Retire outdated content without redirecting unrelated pages to the homepage.

## Local profile and citation checklist

- [ ] Search for existing pins and duplicates before claiming profiles. Follow [Google's profile guidelines](https://support.google.com/business/answer/3038177). Use one profile per independently eligible, staffed, signposted location. Verify ownership with the school, using the real-world names on the signs.
- [ ] Confirm Nalugala on Garuga Road off Kampala–Entebbe Road and Bunono Village, Kabaale Ward, Katabi Town Council. Verify map entrance pins in person. Confirm shared office contacts 0745 431 412, 0783 926 840 and mosaischools@gmail.com against current school records.
- [ ] Set accurate school categories, office and holiday hours, services, directions and the correct /campuses/nalugala or /campuses/bunono link. Avoid adding search terms to official names.
- [ ] Add approved signage, classroom and grounds photos without sensitive learner details. Obtain permission for identifiable learners. Request genuine feedback without incentives or review filtering. Respond without discussing any learner publicly.
- [ ] Correct the [unverified SchoolsArena listing](https://schoolsarena.com/sch/mosai-schools-entebbe). Review [eSchool Uganda](https://eschool.ug/), SchoolNest and relevant Katabi or Wakiso education directories for legitimate listings and duplicates. Record listing owner, URL and verification date. Never infer accreditation from a listing.
- [ ] Review addresses, phone numbers, admissions dates, tuition, transport coverage and current year information each term. Keep route and fare claims out of published text until verified. Add social links only when the school supplies confirmed public handles.