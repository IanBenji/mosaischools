import { Link } from 'react-router-dom'
import { Home, ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { SchoolBus } from '../components/SchoolArt'

const helpfulLinks = [
  ['About us', '/about'], ['Programs', '/programs'], ['Admissions', '/admissions'],
  ['Gallery', '/gallery'], ['Contact', '/contact'],
]

export default function NotFound() {
  return (
    <main className="bg-white">
      <PageHeader crumb="Page not found" kicker="Error 404" whiteEdge title="Page not" accentWord="found"
        subtitle="This page may have moved. Use the links below to find your way around MOSAI Schools."
        artwork={<SchoolBus />}>
        <Link to="/" className="page-action"><Home /> Back to home</Link>
      </PageHeader>
      <nav aria-label="Popular pages" className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-5 font-heading text-2xl font-extrabold text-gray-900">Popular pages</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {helpfulLinks.map(([label, to]) => (
            <Link key={to} to={to} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-5 font-bold text-mosai-blue shadow-sm hover:underline">
              {label} <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </nav>
    </main>
  )
}
