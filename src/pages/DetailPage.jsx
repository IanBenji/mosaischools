import { ArrowRight, ArrowUpRight, ChevronDown, Download, MapPin, Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import CampusLink from '../components/CampusLink'
import PageHeader from '../components/PageHeader'
import Photo from '../components/Photo'
import { articlePage } from '../lib/articles'
import useContent from '../hooks/useContent'
import NotFound from './NotFound'
import { details } from '../lib/details'
import { useCampus } from '../context/CampusContext'

const labels = {
  '/programs': 'All classes', '/gallery': 'School gallery', '/contact': 'Contact the office',
  '/calendar': 'School calendar', '/downloads': 'Forms and downloads', '/admissions': 'Admissions',
}
const date = value => new Date(value).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const heading = 'font-heading font-extrabold text-2xl sm:text-3xl tracking-tight text-gray-900'

export function ArticleCards({ except }) {
  const items = useContent('articles').rows.map(row => ['/news/' + row.slug, articlePage(row)]).filter(([path]) => path !== except)
    .sort(([, a], [, b]) => b.date.localeCompare(a.date)).slice(0, except ? 3 : undefined)
  if (!items.length) return null
  return (
    <section data-school-section="" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
      <h2 className={heading}>{except ? 'More from MOSAI' : 'From our campuses'}</h2>
      <div className={`mt-6 grid gap-6 ${items.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {items.map(([url, article]) => (
          <Link key={url} to={url} className={`group grid overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-shadow hover:shadow-md ${items.length === 1 ? 'sm:grid-cols-[.75fr_1.25fr]' : ''}`}>
            <div className="relative min-h-48 overflow-hidden sm:min-h-56">
              <Photo src={article.photo.img} alt={article.photo.alt}
                className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div className="flex flex-col p-6 sm:p-7">
              <p className="text-sm font-semibold text-gray-600">
                <span className="font-bold text-mosai-red">{article.category}</span> · <time dateTime={article.date}>{date(article.date)}</time>
              </p>
              <h3 className="mb-2 mt-3 font-heading text-xl font-extrabold leading-tight text-gray-900 group-hover:underline sm:text-2xl">{article.headline}</h3>
              <p className="mb-5 leading-relaxed text-gray-600">{article.description}</p>
              <span className="mt-auto inline-flex items-center gap-2 font-heading font-extrabold text-mosai-red">Read story <ArrowRight size={17} /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function RelatedLinks({ links, documents }) {
  if (!links.length) return null
  return (
    <nav data-school-section="" className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-7" aria-label="Useful information">
      <h2 className="mb-3 font-heading text-xl font-extrabold text-gray-900">Useful links</h2>
      <ul className="divide-y divide-gray-100">
        {links.map(url => {
          const file = documents.find(d => d.url === url)
          const isCampus = url.startsWith('/campuses/')
          const Item = isCampus ? CampusLink : file ? 'a' : Link
          const props = isCampus ? { slug: url.split('/').pop() } : file ? { href: url, download: true } : { to: url }
          return (
            <li key={url}>
              <Item {...props} className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm font-bold text-mosai-blue hover:underline">
                {file?.title || labels[url] || details[url]?.crumb || url}
                {file ? <Download size={18} /> : <ArrowUpRight size={18} />}
              </Item>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function VisitCampus() {
  const { campus, campusInfo } = useCampus()
  return (
    <section id="directions" className={`rounded-3xl p-6 text-white sm:p-7 ${campus === 'bunono' ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'}`}>
      <p className="mb-3 flex items-center gap-2 text-sm font-bold text-[#ffe193]"><MapPin size={18} /> Directions</p>
      <h2 className="font-heading text-2xl font-extrabold">Visit {campusInfo.name}</h2>
      <p className="mt-3 text-sm leading-relaxed">{campusInfo.profile.address}, Wakiso, Uganda</p>
      <a className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-crayon-sun px-5 text-sm font-bold text-mosai-blue-dark hover:bg-amber-300"
        href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(campusInfo.mapQuery)} target="_blank" rel="noreferrer">
        Open Google Maps <ArrowUpRight size={17} />
      </a>
      <a className="mt-2 flex min-h-11 items-center gap-2 text-sm font-bold hover:underline" href={'tel:+256' + campusInfo.phone.slice(1)}>
        <Phone size={16} /> Call {campusInfo.phone}
      </a>
    </section>
  )
}

const documentsByPath = {
  '/documents/mosai-fee-structure-2027.pdf': 'documents-d2',
  '/documents/mosai-learner-medical-form.pdf': 'documents-d1',
  '/documents/mosai-requirements-list-2027.pdf': 'documents-d3',
}

export default function DetailPage() {
  const path = useLocation().pathname.replace(/\/+$/, '')
  const stories = useContent('articles', true)
  const documents = useContent('documents').rows
  const page = path.startsWith('/news/') ? articlePage(stories.rows.find(a => '/news/' + a.slug === path)) : details[path]
  const { campus, campusInfo } = useCampus()
  if (!page) return stories.loading ? <main className="p-12" role="status">Loading story…</main> : <NotFound />
  const fileFor = url => documents.find(d => d.id === documentsByPath[url])
  const links = page.links.map(url => documentsByPath[url] ? fileFor(url)?.url : url).filter(Boolean)
  const feeSheet = fileFor(page.links[0])
  const campusPage = path.startsWith('/campuses/')
  const article = Boolean(page.date)
  const fees = path === '/school-fees'
  const primary = 'page-action'
  const secondary = 'page-action page-action--outline'
  return (
    <main className={campus === 'bunono' ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb={article ? page.category : page.crumb}
        parent={article ? { label: 'News', to: '/news' } : undefined}
        title={campusPage ? campusInfo.name : page.crumb}
        accentWord={campusPage ? 'Campus' : undefined}
        image={page.photo.img} imageAlt={page.photo.alt} position="center 52%"
        subtitle={page.description}
        kicker={article ? <>{page.author} · <time dateTime={page.date}>{date(page.date)}</time></> : campusPage ? campusInfo.tagline : 'Family guide'}
        editorial={!campusPage} compact={article}
      >
        {campusPage ? (
          <>
            <Link to="/contact#visit" className={primary}>Book a Visit <ArrowRight /></Link>
            <a href="#directions" className={secondary}><MapPin /> Directions</a>
          </>
        ) : !article && (
          <>
            {fees && feeSheet ? <a data-school-section="" href={feeSheet.url} className={primary} download><Download /> {feeSheet.title}</a>
              : <Link to="/admissions#apply" className={primary}>Apply for 2027 <ArrowRight /></Link>}
            <Link to="/contact#visit" className={secondary}>Book a Visit</Link>
          </>
        )}
      </PageHeader>
      <article className="mx-auto grid max-w-7xl items-start gap-9 px-5 py-10 sm:px-6 md:py-16 lg:grid-cols-[1.65fr_1fr] lg:gap-16 lg:px-8">
        <div className="space-y-9">
          {page.sections.map(([title, body], index) => (
            <section key={index}>
              {title && <h2 className={heading}>{title}</h2>}
              <p className="mt-3 whitespace-pre-line text-base leading-7 text-gray-700 sm:text-[1.0625rem] sm:leading-8">{body}</p>
            </section>
          ))}
          {page.faq && (
            <section className="border-t border-gray-200 pt-8">
              <h2 className={heading}>Questions from families</h2>
              <div className="mt-5 space-y-3">
                {page.faq.map(([q, answer]) => (
                  <details key={q} className="group rounded-2xl border border-gray-100 bg-white">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-heading font-extrabold text-gray-900 [&::-webkit-details-marker]:hidden">
                      {q} <ChevronDown size={18} className="shrink-0 text-mosai-red group-open:rotate-180" />
                    </summary>
                    <p className="px-5 pb-5 leading-7 text-gray-700">{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {page.second && (
            <figure className="relative isolate overflow-hidden rounded-3xl bg-mosai-blue-dark">
              <Photo src={page.second.img} alt={page.second.alt} sizes="(max-width: 640px) 90vw, 460px" className="aspect-[3/2] h-full w-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-5 pt-14 font-heading text-lg font-extrabold text-white">{page.second.cap}</figcaption>
            </figure>
          )}
          {campusPage && <VisitCampus />}
          <RelatedLinks links={links} documents={documents} />
        </aside>
      </article>
      <div className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-extrabold text-gray-900">Planning your next step?</h2>
          <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
            <Link className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mosai-red px-5 text-white hover:bg-mosai-red-dark" to="/admissions">
              2027 admissions <ArrowRight size={16} />
            </Link>
            <Link className="inline-flex min-h-11 items-center gap-2 text-mosai-blue hover:underline" to="/contact#visit">Arrange a school visit <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </div>
      {(article || campusPage) && <ArticleCards except={path} />}
    </main>
  )
}
