import { schoolDay } from '../src/lib/publication.js'
import { variants } from './images.mjs'
/* Writes a real HTML file for every public page, after `vite build`.
 *
 *   dist/index.html, dist/about.html, dist/programs.html, ...  one per page
 *   dist/404.html     the "page not found" page, served with a 404 status
 *   dist/admin.html   the staff tool's empty shell (noindex)
 *
 * Each file carries that page's own title, description, canonical URL, sharing
 * tags and structured data (from src/lib/seo.js) and the page's content as
 * HTML, rendered with the default campus by src/entry-server.jsx. Search
 * engines and link previews read it without running JavaScript; in a browser
 * the app then takes over (see src/main.jsx).
 *
 * Cloudflare serves /about from about.html with no redirect, and anything with
 * no file gets 404.html (wrangler.jsonc: not_found_handling "404-page").
 *
 * Run by `npm run build`; needs the server bundle from
 * `vite build --ssr src/entry-server.jsx --outDir dist-ssr`, which it deletes
 * when done. Fails the build if a page renders badly, rather than publish it. */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root   = path.resolve(import.meta.dirname, '..')
const dist   = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.m?js$/.test(f))
if (!entry) throw new Error('prerender: dist-ssr/entry-server.js is missing; run the SSR build first')
const { render, headHtml, PUBLIC_PATHS } = await import(pathToFileURL(path.join(ssrDir, entry)).href)

await variants(dist)
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/
const APP_SLOT  = '<div id="root"><!--app--></div>'
if (!SEO_BLOCK.test(template) || !template.includes(APP_SLOT)) {
  throw new Error('prerender: dist/index.html is missing the <!--seo:start--> block or the <!--app--> slot')
}

function page(headFor, body) {
  return template
    .replace(SEO_BLOCK, () => headHtml(headFor))
    .replace(APP_SLOT, () => (body === null ? '<div id="root"></div>' : `<div id="root" data-prerendered data-school-day="${schoolDay()}">${body}</div>`))
}

const fileFor = (p) => (p === '/' ? 'index.html' : `${p.slice(1)}.html`)
const problems = []
const report = []

function check(p, body) {
  const h1s = (body.match(/<h1[\s>]/g) || []).length
  const noAlt = (body.match(/<img(?![^>]*\balt=)[^>]*>/g) || []).length
  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  if (h1s !== 1) problems.push(`${p}: ${h1s} <h1> elements (want exactly 1)`)
  if (noAlt)     problems.push(`${p}: ${noAlt} image(s) with no alt attribute`)
  if (words < 80) problems.push(`${p}: only ${words} words of content`)
  report.push(`${p.padEnd(14)} ${String(words).padStart(5)} words  h1:${h1s}`)
}

for (const p of PUBLIC_PATHS) {
  const body = render(p)
  check(p, body)
  fs.mkdirSync(path.dirname(path.join(dist, fileFor(p))), { recursive: true })
  fs.writeFileSync(path.join(dist, fileFor(p)), page(p, body))
}

// "Page not found", served by Cloudflare with a 404 status for unknown paths.
const notFound = render('/404')
fs.writeFileSync(path.join(dist, '404.html'), page('/404', notFound))

// The staff tool renders only in the browser; its file is an empty shell.
// The office uses self-hosted scripts only. It has no campus preference to restore.
fs.writeFileSync(path.join(dist, 'admin.html'), page('/admin', null).replace(/<script>[\s\S]*?<\/script>/g, ''))

/* The sitemap lists exactly the pages written above, so a page added to
 * src/lib/seo.js is listed automatically and a removed one drops out. No
 * lastmod, changefreq or priority: Google ignores the last two, and a lastmod
 * stamped with the build date on every page would be wrong. */
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PUBLIC_PATHS.map((p) => `  <url><loc>https://www.mosaischools.com${p}</loc></url>`),
  '</urlset>',
  '',
].join('\n')
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)

fs.rmSync(ssrDir, { recursive: true, force: true })

console.log(`prerender: wrote ${PUBLIC_PATHS.length} pages, 404.html and admin.html`)
console.log(report.map((l) => '  ' + l).join('\n'))
if (problems.length) {
  console.error('prerender: problems found:\n  ' + problems.join('\n  '))
  process.exitCode = 1
}
