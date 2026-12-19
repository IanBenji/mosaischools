import { Megaphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import useContent from '../hooks/useContent'
import { tickerLines } from '../lib/schoolData'

export default function NewsTicker() {
  const { campus } = useCampus()
  const { rows } = useContent('announcements')

  const homepage = useContent('homepage')
  const items = tickerLines(rows, campus, homepage.rows)
  if (!items.length) return null

  // Duplicated so the CSS marquee loops without a visible gap.
  const repeated = [...items, ...items]

  return (
    <div data-school-section="" className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
      {/* Label */}
      <Link to="/news" className="flex shrink-0 items-center gap-2 border-r border-gray-300 py-1.5 pr-4 text-mosai-red hover:underline">
        <Megaphone className="h-5 w-5" />
        <span className="whitespace-nowrap text-xs font-bold uppercase tracking-widest">
          Latest News
        </span>
      </Link>

      {/* Scrolling track */}
      <div className="overflow-hidden flex-1 relative">
        <div className="flex w-max whitespace-nowrap ticker-track">
          {repeated.map((item, i) => (
            <span
              key={i}
              aria-hidden={i >= items.length}
              className="inline-flex items-center gap-4 px-4 text-sm text-mosai-blue-dark"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mosai-red" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
