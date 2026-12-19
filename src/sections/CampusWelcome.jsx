import { ArrowRight, BadgeCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BUN } from '../assets/bunono'
import { NAL } from '../assets/nalugala-campus'
import Photo from '../components/Photo'
import { useCampus } from '../context/CampusContext'

export default function CampusWelcome() {
  const { campus, campusInfo } = useCampus()
  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.front : NAL.gardenLesson

  return (
    <section className={`mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-6 md:grid-cols-[5fr_6fr] md:gap-12 lg:gap-20 lg:px-8 ${bunono ? 'py-14 md:py-20' : 'pb-4 pt-8 md:pt-12'}`}>
      <div className="relative order-last mx-2 md:order-first">
        <div aria-hidden="true" className={`absolute inset-0 -rotate-3 rounded-[2rem] ${bunono ? 'bg-crayon-coral/40' : 'bg-crayon-sky/50'}`} />
        <Photo src={photo.img} alt={photo.alt} sizes="(min-width: 768px) 44vw, 95vw"
          className="relative aspect-[3/2] w-full rounded-[2rem] border-8 border-white object-cover shadow-md md:aspect-[4/3] lg:aspect-[3/2]" />
      </div>
      <div className={bunono ? 'text-[#43261A]' : 'text-mosai-blue-dark'}>
        <p className="font-heading text-sm font-extrabold uppercase tracking-widest text-mosai-red">
          {bunono ? 'From the headteacher' : 'Our school'}
        </p>
        <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          Welcome to <span className="crayon-underline isolate">{campusInfo.name}</span>
        </h2>
        {bunono ? (
          <blockquote className="mt-6 leading-7 text-[#694733]">{campusInfo.profile.welcome}</blockquote>
        ) : (
          <>
            <p className="mt-6 leading-7 text-gray-600">
              MOSAI opened its first campus in Nalugala in 2025 and its second in Bunono in 2026.
              We welcome day pupils from day care through Primary Five. Boarding starts in Primary One.
              Children learn in English, Swahili, French and Chinese.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
              <BadgeCheck className="shrink-0 text-mosai-green" size={20} />
              Licensed by the Ministry of Education &amp; Sports
            </p>
          </>
        )}
        <Link to={`/campuses/${campus}`} className="mt-4 inline-flex min-h-11 items-center gap-2 font-heading font-extrabold text-mosai-red hover:underline">
          Explore {campusInfo.name} Campus <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  )
}
