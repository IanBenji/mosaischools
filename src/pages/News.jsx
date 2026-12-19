import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarDays, FolderOpen, Megaphone, MessageCircle, Pin, Share2 } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import useContent from '../hooks/useContent'
import { visibleAnnouncements, announcementCategories, upcomingEvents, eventWhen } from '../lib/schoolData'
import { whatsappShare } from '../lib/calendar'
import { ArticleCards } from './DetailPage'
import PageHeader from '../components/PageHeader'
import { LoadingRows, EmptyState, StaleNotice } from '../components/DataState'
import nalugalaNews from '../assets/IMG_8829.webp'
import bunonoNews from '../assets/bunono/bunono-02.webp'

const destinations = {
  '/calendar': 'View term dates',
  '/admissions': 'Explore admissions',
  '/programs': 'Explore classes',
  '/downloads': 'Find documents',
}

function Notice({ item, campusInfo }) {
  const internal = item.link?.startsWith('/')
  const sharingText = [item.title, item.body, 'MOSAI Schools, ' + campusInfo.name + ' Campus'].filter(Boolean).join('\n\n')
  const action = 'inline-flex min-h-11 items-center gap-2 font-heading text-sm font-extrabold text-mosai-blue hover:underline'
  return (
    <article className={`rounded-3xl border bg-white px-5 pb-4 pt-6 shadow-sm sm:px-7 ${item.pinned ? 'border-amber-300' : 'border-gray-100'}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-gray-600">
        {item.pinned && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-crayon-sun px-3 py-1 font-bold text-mosai-blue-dark">
            <Pin size={13} /> Pinned
          </span>
        )}
        <span className="font-bold text-mosai-red">{item.category}</span>
        <span className="inline-flex items-center gap-1.5 sm:ml-auto"><CalendarDays size={15} /> {item.dateText || 'Ongoing'}</span>
      </div>
      <h3 className="mt-4 font-heading text-xl font-extrabold leading-tight text-gray-900 sm:text-2xl">{item.title}</h3>
      {item.body && <p className="mt-3 whitespace-pre-line text-[.95rem] leading-7 text-gray-700">{item.body}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 border-t border-gray-100 pt-2">
        {item.link && (internal
          ? <Link to={item.link} className={action}>{destinations[item.link] || 'Read more'} <ArrowRight size={16} /></Link>
          : <a href={item.link} target="_blank" rel="noreferrer" className={action}>Read more <ArrowUpRight size={16} /></a>)}
        <a href={whatsappShare(sharingText)} target="_blank" rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gray-600 hover:underline">
          <Share2 size={15} /> Share on WhatsApp
        </a>
      </div>
    </article>
  )
}

function NoticeBoard({ announcements }) {
  const { campus, campusInfo } = useCampus()
  const [filter, setFilter] = useState('')
  const all = visibleAnnouncements(announcements.rows, campus)
  const categories = announcementCategories(all)
  const selected = categories.includes(filter) ? filter : ''
  const shown = selected ? all.filter(a => a.category === selected) : all
  const bunono = campus === 'bunono'
  return (
    <section id="announcements" className="min-w-0">
      <h2 className="font-heading text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Notice board</h2>
      {categories.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter announcements">
          {['', ...categories].map(category => (
            <button key={category} type="button" aria-pressed={selected === category} onClick={() => setFilter(category)}
              className={`min-h-11 rounded-full px-4 font-heading text-sm font-extrabold transition-colors ${category === selected
                ? (bunono ? 'bg-mosai-red text-white' : 'bg-mosai-blue-dark text-white')
                : 'border border-gray-200 bg-white text-gray-700 hover:border-gray-400'}`}>
              {category || 'All'}
            </button>
          ))}
        </div>
      )}
      <div className="mt-6 space-y-5">
        {announcements.loading && !all.length ? <LoadingRows count={3} bunono={bunono} /> : !shown.length
          ? <EmptyState icon={Megaphone} title="No new notices" bunono={bunono}>
              <p>For a specific update, <Link className="font-bold underline" to="/contact">contact the office</Link>.</p>
            </EmptyState>
          : shown.map(item => <Notice key={item.id} item={item} campusInfo={campusInfo} />)}
        {announcements.error && <StaleNotice bunono={bunono} />}
      </div>
    </section>
  )
}

export default function News() {
  const { campus, campusInfo } = useCampus()
  const announcements = useContent('announcements')
  const events = useContent('events')
  const stories = useContent('articles')
  const next = upcomingEvents(events.rows, campus).slice(0, 4)
  const bunono = campus === 'bunono'
  const wa = campusInfo.whatsapp.replace(/\D/g, '')
  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb="News" title="News &" accentWord="Announcements" compact
        kicker={campusInfo.name + ' Campus'}
        subtitle="Check reminders from the school office, find upcoming dates and read the latest stories from our campuses."
        image={bunono ? bunonoNews : nalugalaNews} position={bunono ? "center 42%" : "center 31%"}
        imageAlt={bunono ? 'Bunono children gathered for morning assembly' : 'A MOSAI learner speaking at a school event'}
      >
        <a className="page-action" href="#announcements"><Megaphone /> Notices</a>
        {stories.rows.length > 0 && <a data-school-section="" className="page-action page-action--outline" href="#stories">School stories <ArrowRight /></a>}
      </PageHeader>
      <div data-school-section="" className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 sm:px-6 md:py-14 lg:grid-cols-[1.85fr_1fr] lg:gap-12 lg:px-8">
        <NoticeBoard key={campus} announcements={announcements} />
        <aside className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <section className={`rounded-3xl p-6 text-white sm:p-7 ${bunono ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'}`}>
            <h2 className="mb-2 flex items-center gap-3 font-heading text-2xl font-extrabold"><CalendarDays className="text-crayon-sun" /> Coming up</h2>
            {events.loading && !next.length ? <p>Loading dates…</p> : next.length === 0
              ? <p className="mt-4 text-sm">Call the school office for upcoming dates.</p>
              : <ul className="divide-y divide-white/20">
                  {next.map(event => (
                    <li key={event.id} className="py-4">
                      <p className="text-xs font-bold text-[#ffe193]">{eventWhen(event)}</p>
                      <p className="mt-1 font-heading font-extrabold">{event.title}</p>
                    </li>
                  ))}
                </ul>}
            <Link to="/calendar" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-5 text-sm font-bold hover:bg-white/25">
              Full calendar <ArrowRight size={16} />
            </Link>
          </section>
          <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-7">
            <h2 className="font-heading text-xl font-extrabold text-gray-900">Stay in touch</h2>
            <p className="my-3 text-sm leading-relaxed text-gray-600">Notices are also read at assembly and shared in class WhatsApp groups. Ask the school office how to join your child’s group.</p>
            <a href={'https://wa.me/' + wa} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-bold text-mosai-blue hover:underline">
              <MessageCircle size={18} /> Message the office
            </a>
            <Link to="/downloads" className="flex min-h-11 items-center gap-2 text-sm font-bold text-mosai-blue hover:underline">
              <FolderOpen size={18} /> Forms &amp; Downloads
            </Link>
          </div>
        </aside>
      </div>
      <div data-school-section="" id="stories" className={bunono ? 'bg-mist' : 'bg-mist-deep'}>
        <ArticleCards />
      </div>
    </main>
  )
}
