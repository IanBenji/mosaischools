import { details } from './details'
import { ACADEMIC_YEAR_2027, DATASETS } from './schoolData'
/* Search and sharing metadata for every public page.
 *
 * One source of truth, used in two places:
 *   - scripts/prerender.mjs writes these tags into each page's static HTML at
 *     build time, so search engines and link previews (WhatsApp, Facebook) get
 *     the right title, description and canonical URL without running any JS;
 *   - <RouteSeo /> updates the same tags in the browser as the visitor moves
 *     between pages.
 *
 * Each page has one search intent, so pages do not compete with each other for
 * the same searches. Facts (addresses, phone, classes) come from CAMPUSES in
 * lib/campus.js; nothing here should claim anything the school has not said.
 */
import { CAMPUSES } from './campus'

export const SITE_URL  = 'https://www.mosaischools.com'
export const SITE_NAME = 'MOSAI Schools'
export const OG_IMAGE  = `${SITE_URL}/og-image.jpg`
const LOGO_URL = `${SITE_URL}/apple-touch-icon.png`

/* path → { title, description, crumb }
 * Titles stay under ~60 characters and descriptions under ~160, the lengths
 * Google shows before cutting them off. `crumb` is the page's breadcrumb name. */
export const PAGES = {
  ...details,
  '/': {
    title: 'MOSAI Schools | Nursery & Primary School in Katabi, Wakiso',
    description:
      'A God fearing day and boarding school in Katabi, Wakiso, off the Kampala–Entebbe Road. Day care, nursery and primary classes at our Nalugala and Bunono campuses.',
  },
  '/about': {
    title: 'About MOSAI Schools | Nalugala & Bunono Campuses, Katabi',
    description:
      'Who we are, what we believe and how we teach. Meet MOSAI Schools and our two campuses: Nalugala on Garuga Road and Bunono in Kabaale Ward, Katabi, Wakiso.',
    crumb: 'About',
  },
  '/programs': {
    title: 'Day Care, Nursery & Primary Classes | MOSAI Schools',
    description:
      'Classes from Toddler Class (day care) through Baby, Middle and Top Class nursery to Primary, with day and boarding places for primary learners in Katabi, Wakiso.',
    crumb: 'Programs',
  },
  '/admissions': {
    title: '2027 Admissions & Enrolment | MOSAI Schools, Katabi',
    description:
      'How to enrol your child at MOSAI Schools: the steps, the admission form, the fee structure and what to bring. Visit either campus in Katabi, Wakiso to begin.',
    crumb: 'Admissions',
  },
  '/scholarships': {
    title: 'Scholarships for Able Children | MOSAI Schools',
    description:
      'MOSAI Schools supports able children whose families need help with school fees. Who can apply, how children are chosen and how the scholarship works.',
    crumb: 'Scholarships',
  },
  '/donate': {
    title: "Donate | Support a Child's Education at MOSAI Schools",
    description:
      'Your gift helps a child go to school: books, meals, uniforms and scholarship places for children in Katabi, Wakiso, Uganda who would otherwise go without.',
    crumb: 'Donate',
  },
  '/news': {
    title: 'School News & Announcements | MOSAI Schools',
    description:
      'The latest notices, reminders and updates for MOSAI Schools families at the Nalugala and Bunono campuses in Katabi, Wakiso.',
    crumb: 'News & Announcements',
  },
  '/calendar': {
    title: 'Term Dates & School Events | MOSAI Schools',
    description:
      'When each term opens and closes, holidays, visitation days and school events at MOSAI Schools, following the Ministry of Education and Sports calendar.',
    crumb: 'Term Dates & Events',
  },
  '/downloads': {
    title: 'Fee Structure, Forms & Requirements | MOSAI Schools',
    description:
      'Download the MOSAI Schools fee structure, admission form, termly requirements list, uniform list and learner medical form.',
    crumb: 'Forms & Downloads',
  },
  '/gallery': {
    title: 'Photo Gallery: School Life at MOSAI Schools',
    description:
      'Photos of school life at MOSAI Schools in Katabi, Wakiso: classrooms, performances, cultural dance, drama and graduation day.',
    crumb: 'Gallery',
  },
  '/contact': {
    title: 'Contact & Directions | MOSAI Schools, Katabi, Wakiso',
    description:
      'Call 0745 431 412, chat on WhatsApp or email the school. Directions to our Nalugala campus on Garuga Road and our Bunono campus in Kabaale Ward, Katabi.',
    crumb: 'Contact',
  },
  '/privacy': {
    title: 'Privacy Policy | MOSAI Schools',
    description: 'How MOSAI Schools collects, uses and protects the information you share through this website.',
    crumb: 'Privacy Policy',
  },
  '/terms': {
    title: 'Terms of Use | MOSAI Schools',
    description: 'The terms that apply when you use the MOSAI Schools website.',
    crumb: 'Terms of Use',
  },
}

/* Pages that exist but must stay out of search results. */
const NOT_FOUND = {
  title: 'Page not found | MOSAI Schools',
  description: 'This page could not be found. Visit the MOSAI Schools home page to find what you were looking for.',
  noindex: true,
}
const STAFF = {
  title: 'Content check | MOSAI Schools staff',
  description: 'Staff tool.',
  noindex: true,
}

export const PUBLIC_PATHS = Object.keys(PAGES)

export function pageMeta(path) {
  if (path === '/admin' || path.startsWith('/admin/')) return { ...STAFF, path }
  const page = Object.hasOwn(PAGES, path) && PAGES[path]
  if (!page) return { ...NOT_FOUND, path }
  return { ...page, path, canonical: SITE_URL + (path === '/' ? '/' : path) }
}

/* ── Structured data (schema.org JSON-LD) ──────────────────────────────────── */

const ORG_ID = `${SITE_URL}/#organization`

function campusSchool(slug) {
  const c = CAMPUSES[slug]
  const p = c.profile
  return {
    '@type': ['School', 'ElementarySchool', 'Preschool'],
    '@id': `${SITE_URL}/#campus-${slug}`,
    name: `${SITE_NAME}, ${c.name} Campus`,
    description: c.blurb,
    url: SITE_URL + '/campuses/' + slug,
    ...(c.geo && { geo: { '@type': 'GeoCoordinates', ...c.geo } }),
    telephone: toE164(c.phone),
    email: c.email,
    image: imageUrl(details['/campuses/' + slug]),
    parentOrganization: { '@id': ORG_ID },
    address: {
      '@type': 'PostalAddress',
      streetAddress: p.address,
      addressLocality: 'Katabi',
      addressRegion: 'Wakiso District',
      addressCountry: 'UG',
    },
    areaServed: ['Katabi', 'Entebbe', 'Wakiso District'],
  }
}

function toE164(local) {
  const digits = String(local).replace(/\D/g, '')
  return digits.startsWith('0') ? `+256${digits.slice(1)}` : `+${digits}`
}

function organization() {
  const flagship = CAMPUSES.nalugala
  return {
    '@type': 'EducationalOrganization',
    '@id': ORG_ID,
    name: SITE_NAME,
    // "MOSAI Schools-Entebbe, Nursery & Primary School" is the name on the
    // school's own banners (see the graduation photo in og-image.jpg).
    alternateName: ['MOSAI', 'MOSAI Schools Entebbe', 'MOSAI Nursery and Primary School'],
    url: `${SITE_URL}/`,
    logo: LOGO_URL,
    image: OG_IMAGE,
    slogan: 'Where Every Child Shines!',
    email: flagship.email,
    telephone: toE164(flagship.phone),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Katabi',
      addressRegion: 'Wakiso District',
      addressCountry: 'UG',
    },
    contactPoint: [{
      '@type': 'ContactPoint',
      contactType: 'admissions',
      telephone: toE164(flagship.phone),
      email: flagship.email,
      areaServed: 'UG',
      availableLanguage: ['English'],
    }],
    subOrganization: Object.keys(CAMPUSES).map((slug) => ({ '@id': `${SITE_URL}/#campus-${slug}` })),
  }
}

/* The JSON-LD graph for a page: the school and its campuses on the home,
 * about and contact pages; a breadcrumb trail on every inner page. */
export function structuredData(path) {
  const meta = pageMeta(path)
  if (meta.noindex) return null
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      publisher: { '@id': ORG_ID },
      inLanguage: 'en-UG',
    },
  ]
  if (path.startsWith('/campuses/') || path === '/' || path === '/about' || path === '/contact') {
    graph.push(organization(), ...Object.keys(CAMPUSES).map(campusSchool))
  }
  const article = meta.date
  if (article) graph.push({
    '@type': 'Article', headline: meta.headline, description: meta.description,
    image: imageUrl(meta), datePublished: article, mainEntityOfPage: meta.canonical,
    author: { '@type': meta.author === SITE_NAME ? 'Organization' : 'Person', name: meta.author },
    publisher: organization(), articleSection: meta.category,
  })
  if (path === '/calendar' && !DATASETS.events.url) {
    for (const term of ACADEMIC_YEAR_2027.terms) {
      graph.push({
        '@type': 'Event', name: 'Term ' + term.term + ' 2027 opens (provisional)',
        startDate: term.from, url: meta.canonical,
        location: Object.keys(CAMPUSES).map(campusSchool),
        organizer: organization(),
      })
    }
  }
  if (path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        ...(article ? [{ '@type': 'ListItem', position: 2, name: 'School news', item: SITE_URL + '/news' }] : []),
        { '@type': 'ListItem', position: article ? 3 : 2, name: PAGES[path].crumb, item: meta.canonical },
      ],
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

/* ── Tags ──────────────────────────────────────────────────────────────────
 * Everything below is marked data-seo so the browser side can find and update
 * exactly these tags and nothing else. */

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* The head tags for a page as an HTML string (used at build time). */
function imageUrl(meta) {
  return meta.photo ? new URL(meta.photo.img, SITE_URL).href : OG_IMAGE
}

export function headHtml(path) {
  const m = pageMeta(path)
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta data-seo name="description" content="${esc(m.description)}" />`,
    `<meta data-seo name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
  ]
  if (!m.noindex) {
    tags.push(
      `<link data-seo rel="canonical" href="${m.canonical}" />`,
      `<meta data-seo property="og:type" content="${m.date ? "article" : "website"}" />`,
      `<meta data-seo property="og:site_name" content="${SITE_NAME}" />`,
      `<meta data-seo property="og:locale" content="en_UG" />`,
      `<meta data-seo property="og:url" content="${m.canonical}" />`,
      `<meta data-seo property="og:title" content="${esc(m.title)}" />`,
      `<meta data-seo property="og:description" content="${esc(m.description)}" />`,
      `<meta data-seo property="og:image" content="${esc(imageUrl(m))}" />`,
      ...(m.photo ? [] : [`<meta data-seo property="og:image:width" content="1200" />`,
      `<meta data-seo property="og:image:height" content="630" />`]),
      `<meta data-seo property="og:image:alt" content="${esc(m.photo?.alt || "MOSAI Schools Top Class learners in caps and gowns on graduation day")}" />`,
      `<meta data-seo name="twitter:card" content="summary_large_image" />`,
      `<meta data-seo name="twitter:title" content="${esc(m.title)}" />`,
      `<meta data-seo name="twitter:description" content="${esc(m.description)}" />`,
      `<meta data-seo name="twitter:image" content="${esc(imageUrl(m))}" />`,
    )
    const ld = structuredData(path)
    // "<" is escaped so no value can close the script element early.
    if (ld) tags.push(`<script data-seo type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)
  }
  const token = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION
  if (path === '/' && token) tags.push('<meta data-seo name="google-site-verification" content="' + esc(token) + '" />')
  return tags.join('\n    ')
}
