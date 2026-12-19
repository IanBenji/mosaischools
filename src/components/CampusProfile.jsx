import { ArrowRight, CalendarDays, GraduationCap, MapPin, School, Users } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import { BUN } from '../assets/bunono'
import { NAL } from '../assets/nalugala-campus'
import CampusLink from './CampusLink'
import PageHeader from './PageHeader'
import Photo from './Photo'
import graduation from '../assets/TON_8855.webp'

export default function CampusProfile() {
  const { campus, campusInfo: { name, profile } } = useCampus()
  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.verandas : NAL.compound
  const facts = [
    [CalendarDays, 'Opened', profile.opened],
    [School, 'Classes offered', profile.classes],
    [Users, 'Director', profile.director],
    [GraduationCap, bunono ? 'Enrolment' : 'Languages taught',
      bunono ? profile.enrolment : 'English, Swahili, French and Chinese'],
  ]
  return (
    <>
      <PageHeader
        crumb="About us" title="About" accentWord="MOSAI Schools"
        kicker={name + ' Campus'}
        subtitle={bunono
          ? 'Our second campus opened in Bunono Village in 2026. Meet the people who welcome our nursery and primary learners each morning.'
          : 'Our story began on Garuga Road in 2025. Today, families in Katabi can choose between two campuses for nursery and primary school.'}
        image={bunono ? BUN.houses.img : graduation}
        imageAlt={bunono ? BUN.houses.alt : 'MOSAI pupils celebrating their nursery graduation with their teachers'}
        position={bunono ? 'center 48%' : 'center 42%'}
      >
        <a href="#school-profile" className="page-action">Meet our school <ArrowRight /></a>
        <CampusLink slug={bunono ? 'nalugala' : 'bunono'} className="page-action page-action--outline">
          Explore {bunono ? 'Nalugala' : 'Bunono'}
        </CampusLink>
      </PageHeader>

      <section id="school-profile" className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-6 md:py-16 lg:grid-cols-[.85fr_1.15fr] lg:gap-16 lg:px-8">
        <figure className="relative order-last min-h-64 overflow-hidden rounded-[1.65rem] bg-mosai-blue-dark lg:order-first">
          <Photo src={photo.img} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 flex items-start gap-3 bg-gradient-to-t from-black/90 to-transparent p-6 pt-24 text-sm leading-relaxed text-white sm:text-base">
            <MapPin className="mt-1 shrink-0 text-crayon-sun" size={20} />
            <span>{profile.address}<br />{profile.area}</span>
          </figcaption>
        </figure>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-mosai-red">{profile.status}</p>
          <h2 className={`mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl ${bunono ? 'text-[#43261A]' : 'text-mosai-blue-dark'}`}>
            {name} Campus
          </h2>
          <p className="mt-4 leading-7 text-gray-700">
            {bunono
              ? 'Our nursery and primary pupils share a playground and classrooms around a colourful courtyard. Day school is open to every class, with boarding for primary pupils.'
              : 'Our first campus brings together classrooms, a swimming pool and a school garden. We offer day school for all classes and boarding for primary pupils.'}
          </p>
          <dl className="my-6 grid gap-5 border-y border-gray-200 py-6 min-[520px]:grid-cols-2">
            {facts.map(([Icon, label, value]) => (
              <div key={label} className="grid grid-cols-[2.5rem_1fr] gap-x-3">
                <dt className="contents">
                  <span className={`row-span-2 grid h-10 place-items-center rounded-xl ${bunono ? 'bg-mosai-red-light text-mosai-red' : 'bg-mosai-blue-light text-mosai-blue-dark'}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="text-sm text-gray-600">{label}</span>
                </dt>
                <dd className="mt-0.5 font-heading font-extrabold leading-snug text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mb-4 text-sm text-gray-600">{profile.growth}.</p>
          <CampusLink slug={campus} className="inline-flex items-center gap-2 font-bold text-mosai-red hover:underline">
            Plan a visit to {name} <ArrowRight size={17} />
          </CampusLink>
        </div>
      </section>
    </>
  )
}
