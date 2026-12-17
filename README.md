# MOSAI Schools

Public website for Nalugala and Bunono in Katabi, Uganda. React 19, Router 7, Tailwind and Vite 8 build the public routes as static HTML. Cloudflare Workers serves the files and handles contact, admissions and analytics requests. The old dashboard routes are disabled.

Read the [audit and test report](docs/seo-audit.md) and [publishing and deployment instructions](docs/seo-operations.md) before changing school information or enabling integrations.

## Development

Use a recent Node 22 or 24 release. Run npm ci, then npm run dev for the browser UI. The Vite development server does not provide email or analytics APIs. Use npm run build, npm run lint, npm run check:seo and node scripts/check-worker.mjs before deployment. For local Cloudflare testing, run npx wrangler dev --local after building. Do not test with real learner information.

## Site structure

- src/App.jsx, src/loadPages.js and src/entry-server.jsx share the browser and static route definitions.
- src/lib/campus.js and src/lib/fees.js hold campus information and tuition bands. Check the current PDFs in public/documents when updating these.
- src/lib/seo.js and src/lib/details.js control metadata, schema and public guides. New standalone pages also need a route. Articles are discovered from src/content/articles.
- src/pages/Admin.jsx checks local spreadsheets and imports or exports article JSON. No server-side publishing permissions are granted by this page.
- scripts/prerender.mjs builds HTML and sitemap.xml. scripts/images.mjs creates the responsive WebP variants with Sharp.
- worker/index.js handles canonical redirects and mail via the MAIL binding. worker/metrics.js limits GA4 payloads. Set runtime secrets in Cloudflare.
- The legacy GitHub Pages targets are for earlier static previews only. They omit the production Worker, prerendering and API functionality.

## School editable content

Announcements, term dates and downloadable documents are **not** in the code.
Each is read at runtime from a Google Sheet the school publishes as CSV, so the
office can post a notice without a developer or a redeploy. This is the whole
point: a school website nobody can update goes stale within a term.

### One time setup (about 15 minutes)

For each of the three sheets:

1. Get the matching template. Easiest is the **Start from a template** panel on
   [`/admin`](#check-a-file-before-you-publish-it-admin), which offers each one
   with example rows or as headings only. The same files are committed under
   [`docs/sheet-templates/`](docs/sheet-templates). Import it into a new Google
   Sheet (*File → Import → Upload*).
2. Replace the example rows with real data. Keep the header row exactly as it is.
3. *Share → General access → **Anyone with the link → Viewer***. Publishing to
   the web is **not** needed: Google's export endpoint already sends
   `Access-Control-Allow-Origin: *`, so the site can read a link shared sheet
   directly. That removes the fiddliest step of the old instructions.
4. Take the sheet id from its address and put the export link into the matching
   `VITE_SHEET_*` variable in `.env`:
   `https://docs.google.com/spreadsheets/d/<sheet id>/export?format=csv`
   Optionally set the matching `VITE_SHEET_*_EDIT` to the normal editing address,
   which turns the save step on `/admin` into one button.
5. Run `npm run deploy` once. After that, **edits to the sheet appear on the site
   without any redeploy** (within ten minutes, which is how long responses are
   cached).

Leave a variable blank and that dataset quietly falls back to bundled defaults,
so a half finished setup never breaks the site.

### Check a file before you publish it: `/admin`

There is an unlisted staff page at **`/admin`**. Drop in the Excel file or CSV you are about to
import and it will, entirely inside your browser:

- work out which of the three sheets it is, from the column headings
- tell you if a required column is missing or a heading is misspelt
- flag dates it cannot read, including impossible ones such as 31 September, and end dates that
  fall before their start
- flag a campus value it does not recognise, since a typo there hides the entry completely
- flag links that will not open, and Google Drive links that preview rather than download
- warn about entries that have already expired or passed, so their absence is not a surprise
- **preview every entry exactly as parents will see it**, with a switch between the two campuses
- offer a tidied copy of the file, with the columns in the expected order
- hand out a blank or worked template to start from, for any of the three sheets,
  as a real **Excel workbook** or as CSV

Templates are **generated from the same `SCHEMAS` the validator checks against**
(`src/lib/validateSheet.js`), so a template can never drift out of step with what
the site reads. The copies in `docs/sheet-templates/` are generated from that same
source; edit the schema, not the CSV files.

The Excel workbooks come with the heading row frozen and the columns sized. One
thing in there is deliberate and worth not "fixing": **date columns are written as
text, not as Excel date cells** (`src/lib/templateFile.js`). A real Excel date is
displayed in the machine's locale, so a workbook edited on a US configured laptop
returns `9/7/2026`, which our day first parser would read as 9 July rather than
7 September. Excel dates are also stored as timezone free serial numbers that
shift by the reader's offset when converted back. Text has neither problem. The
only cost is that Excel will not offer a date picker on those columns.

It also carries the office's recurring routine, so nobody has to remember it:

- an **Open the {sheet} sheet** button, so the office never hunts for the right
  spreadsheet. Set the three links in `.env` as `VITE_SHEET_ANNOUNCEMENTS_EDIT`,
  `VITE_SHEET_EVENTS_EDIT` and `VITE_SHEET_DOCUMENTS_EDIT`, or let staff paste a
  link once from the page itself, which is remembered in that browser
- a **Print these steps** button producing a one page guide for the office wall,
  written for someone who does not use computers much. It is the only thing that
  appears when the page is printed

It writes nothing and uploads nothing. It is a second pair of eyes before the import, not a
publishing tool. The save step is the Google Sheets import, and the page now says so plainly rather
than leaving people hunting for a Save button. The page is not linked from the site, is disallowed in `robots.txt`, sets a
`noindex` tag, and is code split so no visitor ever downloads it. Anyone who knows the address can
open it, but since it only reads a file you give it, there is nothing there to misuse.

### The sheets

| Sheet | Feeds | Key columns |
| ----- | ----- | ----------- |
| Announcements | `/news`, the home page strip, the scrolling ticker | `date`, `title`, `body`, `category`, `ticker`, `campus`, `pinned`, `expires`, `link` |
| Events        | `/calendar`, plus "Coming up" on `/news`           | `start`, `end`, `time`, `endtime`, `title`, `details`, `location`, `type`, `campus` |
| Documents     | `/downloads`                                       | `title`, `description`, `category`, `url`, `filetype`, `size`, `updated`, `campus` |

Conventions that apply to all three:

- **`campus`** — `nalugala`, `bunono`, or blank/`all` for both. Blank is the
  forgiving default, because the office will leave it empty most of the time.
- **Dates** — `2026-09-07`, `07/09/2026` and `7 September 2026` all work. Dates
  are read as local time, so an event never slips to the previous day.
- **Times** — optional. `09:00`, `9:00` and `2:30 pm` all work. Uganda is UTC+3
  year round with no daylight saving, which is what keeps the `.ics` export
  simple and correct.
- **`expires`** — an announcement disappears by itself after this date. Use it
  and old notices stop piling up.
- Column headings are matched loosely: `Start Date`, `start_date` and `startdate`
  are the same column, and several names are accepted for the same field.

### Why `/calendar` and `/downloads` start empty

Announcements ship with a fallback because those three notices were already
published on the site. Term dates and document links deliberately do **not**:
inventing plausible looking dates would put information in front of parents that
the school never approved, and parents act on term dates. Both pages render a
proper empty state, pointing at the phone number, until the school fills its
sheet.

---

## ⚠️ Portal is disabled (requires a backend)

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
