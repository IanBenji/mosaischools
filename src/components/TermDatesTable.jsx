import { Info, Sun } from 'lucide-react'
import { duration } from '../lib/schoolData'
import { schoolDay } from '../lib/publication'

function DateRange({ from, to }) {
  const render = iso => (
    <time dateTime={iso}>
      {new Date(iso).toLocaleDateString('en-GB', {
        weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
        year: 'numeric',
      })}
    </time>
  )
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5 leading-relaxed">
      {render(from)} <span className="text-gray-500">to</span> {render(to)}
    </p>
  )
}

export default function TermDatesTable({ variant, terms }) {
  const current = terms.filter(t => t.end >= schoolDay())
  if (!current.length) return null
  const years = [...new Set(current.map(t => t.start.slice(0, 4)))].join(' and ')
  const bunono = variant === 'bunono'
  return (
    <section data-school-section="" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-heading text-3xl font-extrabold tracking-tight sm:text-4xl ${bunono ? 'text-[#43261A]' : 'text-mosai-blue-dark'}`}>
          {years} term dates
        </h2>
        <p className="text-sm font-semibold text-gray-600">{current.length} {current.length === 1 ? 'term' : 'terms'} · {current.reduce((days, t) => days + duration(t.start, t.end), 0)} days</p>
      </div>
      <ol className="mt-6 grid gap-5 md:grid-cols-3">
        {current.map(term => {
          const { holidayStart, holidayEnd } = term
          return (
            <li key={term.id} className="flex flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
              <div className={`flex items-center justify-between gap-2 px-5 py-4 text-white sm:px-6 ${bunono ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'}`}>
                <h3 className="font-heading text-xl font-extrabold">{term.title}</h3>
                <span className="text-sm font-bold text-[#ffe193]">{duration(term.start, term.end)} days</span>
              </div>
              <div className="flex-1 px-5 py-5 font-bold text-gray-800 sm:px-6">
                <DateRange from={term.start} to={term.end} />
                {term.provisional && <span className="text-sm text-gray-500">Provisional</span>}
              </div>
              {holidayStart && (
                <div className="mx-5 border-t border-gray-200 py-5 text-sm text-gray-700 sm:mx-6">
                  <p className="mb-1 flex items-center gap-2 font-bold">
                    <Sun aria-hidden="true" size={18} className="text-amber-600" />
                    Holiday · {duration(holidayStart, holidayEnd)} days
                  </p>
                  <DateRange from={holidayStart} to={holidayEnd} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
      {current.some(t => t.provisional) && <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed text-gray-600">
        <Info size={16} className="mt-1 shrink-0" aria-hidden="true" />
        <span>Dates marked provisional may change. Check with the office before making travel plans.</span>
      </p>}
    </section>
  )
}
