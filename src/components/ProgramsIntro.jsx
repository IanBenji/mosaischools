import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import { BUN } from '../assets/bunono'
import { NAL } from '../assets/nalugala-campus'
import PageHeader from './PageHeader'

const classId = label => label.toLowerCase().replace(' ', '-')

export default function ProgramsIntro() {
  const { campus, campusInfo } = useCampus()
  const { hash } = useLocation()
  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.stretching : NAL.gardenLesson
  const links = ['Toddler Class', 'Baby Class', 'Middle Class', 'Top Class', 'Primary', 'Activities']
  if (!bunono) links.push('Games')
  return (
    <>
      <PageHeader whiteEdge
        crumb="Programs" title="Learning at" accentWord={campusInfo.name}
        kicker="Day care, nursery & primary"
        subtitle={bunono
          ? 'From songs in Toddler Class to a full day in Primary Five, see what children learn and how their school day changes as they grow.'
          : 'A lesson can start with a seedling in the school garden. Explore the subjects, practical skills and activities your child will discover in each class.'}
        image={photo.img} imageAlt={photo.alt} position={bunono ? "center 44%" : "center 32%"}
      >
        <Link className="page-action" to="/admissions">Admissions <ArrowRight /></Link>
        <Link className="page-action page-action--outline" to="/admissions#fees">School fees</Link>
      </PageHeader>
      <nav aria-label="Classes and activities" className="sticky top-[var(--site-nav-height)] z-30 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-2 sm:px-6 lg:justify-between lg:px-8">
          {links.map(label => {
            const target = '#' + classId(label)
            const current = hash === target
            return (
              <a key={label} href={target} aria-current={current ? 'location' : undefined}
                className={`flex min-h-11 shrink-0 items-center rounded-full px-3 font-heading text-sm font-extrabold transition-colors lg:px-5 lg:text-base ${
                  current ? (bunono ? 'bg-mosai-red text-white' : 'bg-mosai-blue-dark text-white')
                  : (bunono ? 'text-[#43261A] hover:bg-cream' : 'text-mosai-blue-dark hover:bg-mist')
                }`}>
                {label}
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
