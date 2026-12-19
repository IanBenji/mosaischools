# MOSAI Schools

Public website for Nalugala and Bunono in Katabi, Uganda. React 19, Router 7, Tailwind and Vite 8 build the public routes as static HTML. Cloudflare Workers serves the files and handles contact, admissions and analytics requests. The old dashboard routes are disabled.

Read the [audit and test report](docs/seo-audit.md) and [publishing and deployment instructions](docs/seo-operations.md) before changing school information or enabling integrations.

## Development

Use Node 22.15 or newer. Run `npm ci` and follow the [local office setup](docs/school-office.md#local-testing). Run `npm run dev:admin` to serve the complete site on localhost port 8788. For hot reload, also run `npm run dev`. Vite proxies the office and school content APIs to the local Worker. Use synthetic data for testing.

## Site structure

- src/App.jsx, src/loadPages.js and src/entry-server.jsx share the browser and static route definitions.
- src/lib/campus.js and src/lib/fees.js hold campus information and tuition bands. Check the current PDFs in public/documents when updating these.
- src/lib/seo.js and src/lib/details.js control metadata, schema and public guides. New standalone pages also need a route. Published stories get permanent links under /news/.
- src/pages/Admin.jsx handles staff sign-in for the school office. Direct updates are available to authorized staff through the [school office](docs/school-office.md).
- scripts/prerender.mjs builds HTML and sitemap.xml. scripts/images.mjs creates the responsive WebP variants with Sharp.
- worker/index.js handles canonical redirects and mail via the MAIL binding. worker/metrics.js limits GA4 payloads. Set runtime secrets in Cloudflare.
- The legacy GitHub Pages targets are for earlier static previews only. They omit the production Worker, prerendering and API functionality.

## School content

Use [the school office](docs/school-office.md) at `/admin` to manage notices, term dates, events, documents, scholarships, stories and scrolling headlines. Staff accounts are provisioned offline. Enter your username and type your complete password in the PIN code field. Publishing updates the public pages directly. Dates use Uganda time.

The Worker stores records and files in a SQLite Durable Object. It imports `src/content/officeSeed.json` once for a new database. Future builds preserve staff edits. For a first deployment, configure the **ADMIN_ACCESS** secret and the Worker binding in the [setup instructions](docs/school-office.md). The old workbook is disconnected.

## Legacy portal is disabled

The old portal below is separate from the active [school office](docs/school-office.md).

The **login** page and the **parent / teacher / admin dashboards** are built
but currently run on **mock / `localStorage` data only** — there is no real
authentication or database. They are commented out until a backend is added:

- Routes — see the commented block in [`src/App.jsx`](src/App.jsx)
- "Portal Login" UI — see the commented block in [`src/components/Navbar.jsx`](src/components/Navbar.jsx)

The scaffolded dashboards include:

- **Admin** — students, teachers, admissions, payments, reports,
  announcements, settings
- **Teacher** — my students, mark attendance, upload results, messages,
  post announcements
- **Parent** — child profile, attendance, reports, messages, payments,
  announcements

To re-enable once a backend exists, restore those commented sections and wire
`AuthContext` / `ProtectedRoute` to your real auth API.

The newsletter signup in the footer is likewise disabled (it needs a mailing-list
service); it currently links to an email instead.

---

## Contributing

```bash
# work on a branch, then
git add -A
git commit -m "describe your change"
git push
```

Run `npm run lint` before committing. Keep secrets out of the repo — use `.env`
locally and document new variables in `.env.example`.
