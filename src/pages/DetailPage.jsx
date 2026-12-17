import Photo from '../components/Photo'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { articles } from '../lib/articles'
import { details } from '../lib/details'
import { useCampus } from '../context/CampusContext'

const labels = {
  '/programs': 'All classes', '/gallery': 'School gallery', '/contact': 'Contact the office',
  '/calendar': 'School calendar', '/downloads': 'Forms and downloads', '/admissions': 'Admissions',
  '/documents/mosai-fee-structure-2027.pdf': '2027 fee sheet (PDF)',
  '/documents/mosai-learner-medical-form.pdf': 'Medical form (PDF)',
  '/documents/mosai-requirements-list-2027.pdf': 'Packing list (PDF)',
}
const date = value => new Date(value).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const heading = 'font-heading font-extrabold text-2xl text-mosai-blue-dark'
const button = 'inline-block rounded-full px-6 py-3 bg-mosai-red text-white font-heading font-bold hover:bg-mosai-red-dark'
export function ArticleCards({ except }) {
  const items = Object.entries(articles).filter(([path]) => path !== except)
    .sort(([,a],[,b]) => b.date.localeCompare(a.date)).slice(0, except ? 3 : undefined)
  if (!items.length) return null
  return (
    <section className="max-w-6xl mx-auto py-12 px-5">
      <h2 className={heading}>{except ? 'Related articles' : 'From our campuses'}</h2>
      <div className="grid sm:grid-cols-2 gap-6 mt-6">
        {items.map(([url,a]) => (
          <Link key={url} to={url} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
            <Photo src={a.photo.img} alt={a.photo.alt} className="w-full h-48 object-cover" loading="lazy" />
            <div className="p-6">
              <p className="text-sm font-bold text-mosai-red">{a.category} · {date(a.date)}</p>
              <h3 className={heading + ' my-2'}>{a.headline}</h3>
              <p>{a.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function DetailPage({ path }) {
  const a = details[path]
  const { campusInfo } = useCampus()
  const photo = a.second || a.photo
  const campusPage = path.startsWith('/campuses/')
  return (
    <main className="bg-cream text-gray-700 font-body">
      <PageHeader nextBg="rgb(var(--rgb-cream))" title={a.crumb} crumb={a.date ? 'School news' : a.crumb} image={a.photo.img}
        imageAlt={a.photo.alt} subtitle={a.description} kicker={a.category || campusInfo.name + ' Campus'}>
        <Link to="/admissions#apply" className={button}>Apply for 2027</Link>
      </PageHeader>
      <article className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
        {a.date && <p className="mb-6"><Link className="underline" to="/news">All news</Link> / {a.category} · {a.author} · <time dateTime={a.date}>{date(a.date)}</time></p>}
        <div className="grid md:grid-cols-2 gap-9 items-start">
          <div className="space-y-7">
            {a.sections.map(([title,body]) => <section key={title}><h2 className={heading}>{title}</h2><p className="mt-3 leading-7">{body}</p></section>)}
          </div>
          <figure className="bg-white p-3 rounded-3xl shadow-md md:rotate-2">
            <Photo src={photo.img} alt={photo.alt} sizes="(max-width: 768px) 92vw, 460px" className="w-full rounded-2xl aspect-[4/3] object-cover" />
            <figcaption className="p-3 text-sm">{photo.alt}</figcaption>
          </figure>
        </div>
        {campusPage && <section className="mt-10 rounded-3xl bg-mosai-blue-dark text-white p-7">
          <h2 className="text-2xl font-heading font-bold">Visit {campusInfo.name}</h2>
          <p className="my-3">{campusInfo.profile.address}, Wakiso, Uganda</p>
          <a className="underline mr-6" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(campusInfo.mapQuery)}>Find the campus on Google Maps</a>
          <a className="underline" href={'tel:+256' + campusInfo.phone.slice(1)}>Call {campusInfo.phone}</a>
        </section>}
        {a.faq && <section className="mt-12"><h2 className={heading}>Questions from families</h2>
          {a.faq.map(([q,r]) => <details key={q} className="p-5 mt-3 bg-white rounded-2xl">
            <summary className="font-bold cursor-pointer text-mosai-blue">{q}</summary><p className="pt-3">{r}</p>
          </details>)}
        </section>}
        <nav className="flex gap-5 flex-wrap my-9 font-semibold underline text-mosai-blue" aria-label="Useful information">
          {a.links.map(url => <Link reloadDocument={url.endsWith('.pdf')} key={url} to={url}>{labels[url] || details[url]?.crumb || url}</Link>)}
        </nav>
        <Link className={button} to="/contact#visit">Arrange a school visit</Link>
        <Link className="inline-block p-4 font-bold text-mosai-blue" to="/admissions">2027 admission steps →</Link>
      </article>
      {a.date && <ArticleCards except={path} />}
    </main>
  )
}