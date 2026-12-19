import { Children } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import PageHeader from './PageHeader'
import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'

const sectionId = title => 'section-' + title.split('.')[0]

export function Section({ title, children }) {
  return (
    <section id={sectionId(title)} className="border-t border-gray-200 pt-7">
      <h2 className="mb-3 font-heading text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">{title}</h2>
      <div className="space-y-3 leading-7 text-gray-700 [&_strong]:text-gray-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}

export default function PolicyLayout({ type, title, accentWord, updated, children }) {
  const { campus } = useCampus()
  const photo = campus === 'bunono'
    ? (type === 'privacy' ? BUN.gate : BUN.front)
    : (type === 'privacy' ? NAL.gate : NAL.classMotto)
  const { hash } = useLocation()
  const sections = Children.toArray(children).filter(child => child.type === Section)
  return (
    <main className={campus === 'bunono' ? 'bg-cream' : 'bg-mist'}>
      <PageHeader crumb={title + ' ' + accentWord} title={title} accentWord={accentWord}
        subtitle={'Last updated ' + updated} compact image={photo.img} imageAlt={photo.alt} />
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-5 py-10 sm:px-6 md:py-14 lg:grid-cols-[20rem_1fr] lg:gap-12 lg:px-8">
        <nav aria-label="On this page" className="rounded-3xl border border-gray-100 bg-white px-5 py-4 shadow-sm lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-auto lg:p-6">
          <h2 className="mb-4 hidden font-heading text-xl font-extrabold text-gray-900 lg:block">On this page</h2>
          <ol className="hidden lg:block">
            {sections.map(({ props }) => {
              const to = '#' + sectionId(props.title)
              return (
                <li key={to}>
                  <Link to={to} aria-current={hash === to ? 'location' : undefined}
                    className={`block rounded-lg px-2 py-2.5 text-sm font-semibold hover:bg-mist ${hash === to ? 'bg-mist text-mosai-red' : 'text-gray-700'}`}>
                    {props.title}
                  </Link>
                </li>
              )
            })}
          </ol>
          <select aria-label="Jump to a section" value={hash} onChange={e => { window.location.hash = e.target.value }}
            className="min-h-11 w-full bg-transparent font-heading font-bold text-gray-900 lg:hidden">
            <option value="">Jump to a section</option>
            {sections.map(({ props }) => <option key={props.title} value={'#' + sectionId(props.title)}>{props.title}</option>)}
          </select>
        </nav>
        <article className="min-w-0 space-y-7 break-words rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-9 [&_a]:break-all">
          {children}
        </article>
      </div>
    </main>
  )
}
