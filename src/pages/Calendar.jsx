import Tooltip from '../components/Tooltip'
import { Link } from 'react-router-dom'
import {
  CalendarDays, CalendarPlus, Download, Share2, MapPin, Clock,
  ArrowRight, Phone, Megaphone,
} from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import useContent from '../hooks/useContent'
import {
  upcomingEvents, groupEventsByMonth, eventWhen, colourFor,
} from '../lib/schoolData'
import { downloadIcs, slugify, whatsappShare } from '../lib/calendar'
import { trackEvent } from '../lib/analytics'
import PageHeader from '../components/PageHeader'
import TermDatesTable from '../components/TermDatesTable'
import { LoadingRows, EmptyState, StaleNotice } from '../components/DataState'
import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'

export default function Calendar() {
  const { campus, campusInfo } = useCampus()
  const events = useContent('events')

  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.houses : NAL.compound

  const upcoming = upcomingEvents(events.rows, campus)
  const months   = groupEventsByMonth(upcoming)
  const tel      = campusInfo.phone.replace(/\s+/g, '')

  function addAll() {
    downloadIcs(upcoming, 'mosai-schools-calendar.ics', `MOSAI Schools, ${campusInfo.name} Campus`)
    trackEvent('calendar_download', { campus, scope: 'all', count: upcoming.length })
  }

  function addOne(event) {
    downloadIcs(event, `${slugify(event.title)}.ics`, 'MOSAI Schools')
    trackEvent('calendar_download', { campus, scope: 'event' })
  }

  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb="Calendar" title="Term Dates &" accentWord="Events"
        subtitle={`Plan the school year at ${campusInfo.name} Campus. Check opening dates, holidays and upcoming events.`}
        image={photo.img} imageAlt={photo.alt} position="center 48%"
      >
        {upcoming.length > 0 && (
          <Tooltip text="Download upcoming dates as an .ics file for your calendar app.">
            <button data-school-section="" type="button" className="page-action" onClick={addAll}>
              <CalendarPlus /> Add all dates
            </button>
          </Tooltip>
        )}
        <a href="#events" className="page-action page-action--outline">Upcoming events <ArrowRight /></a>
      </PageHeader>
      <TermDatesTable variant={campus} terms={events.terms} />

      <section data-school-section="" id="events" className={`py-12 sm:py-16 ${bunono ? 'bg-[#fff0df]' : 'bg-mist-deep'}`}>
        <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-mosai-blue-dark sm:text-4xl">Coming up</h2>
            <Link className="inline-flex items-center gap-2 font-bold text-mosai-red-dark hover:underline" to="/news"><Megaphone size={18} /> School news</Link>
          </div>

          {events.loading ? (
            <LoadingRows count={4} bunono={bunono} />
          ) : upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No upcoming events" bunono={bunono}>
              <p>Call the office on <a href={`tel:${tel}`} className="font-semibold text-mosai-blue hover:underline">{campusInfo.phone}</a> to check a date or ask about an activity.</p>
            </EmptyState>
          ) : (
            <div className="space-y-8">
              {months.map(({ label, events: monthEvents }) => (
                <div key={label}>
                  <h3 className="mb-4 flex items-center gap-3 font-heading text-xl font-extrabold text-gray-900">
                    {label}
                    <span className="h-px flex-1 bg-gray-200" />
                  </h3>

                  <div className="space-y-4">
                    {monthEvents.map((e, i) => {
                      const colour = colourFor(e.type, i)
                      return (
                        <article
                          key={e.id}
                          className="flex gap-3 rounded-3xl bg-white p-4 shadow-sm sm:gap-6 sm:p-6"
                        >
                          {/* Date block */}
                          <div
                            className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-[#101c32] sm:h-16 sm:w-16 sm:rounded-2xl"
                            style={{ backgroundColor: colour }}
                          >
                            <span className="font-heading text-xl leading-none font-extrabold">{e.start.getDate()}</span>
                            <span className="font-body text-xs font-semibold tracking-wide uppercase">
                              {e.start.toLocaleDateString('en-GB', { month: 'short' })}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="mb-1.5 flex flex-wrap items-center gap-2">
                              <span
                                className="rounded-full px-2.5 py-1 font-heading text-xs font-bold text-[#101c32]"
                                style={{ backgroundColor: colour }}
                              >
                                {e.type}
                              </span>
                              <span className="font-body text-xs text-gray-600">{eventWhen(e)}</span>
                            </div>

                            <h4 className="font-heading text-lg font-extrabold text-gray-900">{e.title}</h4>
                            {e.details && (
                              <p className="mt-1 font-body text-sm leading-relaxed text-gray-600">{e.details}</p>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-4 font-body text-xs text-gray-600">
                              {e.location && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5" /> {e.location}
                                </span>
                              )}
                              {e.time && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5" /> Starts {eventWhen(e).split(', ').pop()}
                                </span>
                              )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-5">
                              <Tooltip text="Save this event as a calendar file (.ics).">
                                <button
                                  type="button"
                                  onClick={() => addOne(e)}
                                  className="inline-flex min-h-11 items-center gap-1.5 font-heading text-sm font-bold text-mosai-blue transition-colors hover:text-mosai-blue-dark"
                                >
                                  <CalendarPlus className="h-4 w-4" /> Add to my calendar
                                </button>
                              </Tooltip>
                              <Tooltip text="Open WhatsApp to share this date.">
                                <a
                                  href={whatsappShare(`${e.title}\n${eventWhen(e)}${e.location ? `\n${e.location}` : ''}\n\nMOSAI Schools`)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-mosai-blue"
                                >
                                  <Share2 className="h-4 w-4" /> Share on WhatsApp
                                </a>
                              </Tooltip>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {events.error && <StaleNotice bunono={bunono} />}

        </div>
      </section>

      {/* How to use it */}
      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              {
                icon: Download,
                title: 'Put it in your phone',
                text: 'Download the dates, then open the .ics file in your calendar app. You can set a reminder there.',
              },
              {
                icon: Share2,
                title: 'Send it to other parents',
                text: 'Choose Share next to an event to open WhatsApp with the details ready to send.',
              },
              {
                icon: Phone,
                title: 'Check anything with us',
                text: `Dates may change. Call the school office on ${campusInfo.phone} to confirm your plans.`,
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div key={card.title} className="rounded-3xl bg-white p-7 shadow-sm">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-mosai-blue-light">
                    <Icon className="h-5 w-5 text-mosai-blue" />
                  </div>
                  <h3 className="mb-2 font-heading text-base font-extrabold text-mosai-blue-dark">{card.title}</h3>
                  <p className="font-body text-sm leading-relaxed text-gray-500">{card.text}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/downloads"
              className="group inline-flex items-center gap-2 font-heading text-sm font-bold text-mosai-red transition-colors hover:text-mosai-red-dark"
            >
              Looking for the fee structure or a requirements list?
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}
