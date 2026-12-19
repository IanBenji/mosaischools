import useContent from '../hooks/useContent'
import { formatDate, parseDate } from '../lib/schoolData'
import { Link } from 'react-router-dom'
import {
  GraduationCap, HeartHandshake, Sparkles, Users, BookOpen, Home, ShieldCheck,
  Smile, CalendarCheck, Handshake, Phone, MessageCircle, ArrowRight,
  Heart, CheckCircle, ChevronDown,
} from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import { SCHOLARSHIPS } from '../lib/giving'
import PageHeader from '../components/PageHeader'
import { ContactForm } from './Contact'
import { BUN } from '../assets/bunono'
import graduation from '../assets/TON_8807.webp'

const icons = {
  GraduationCap, HeartHandshake, Sparkles, Users,
  BookOpen, Home, ShieldCheck, Smile, CalendarCheck, Handshake,
}
const wrap = 'mx-auto max-w-7xl px-5 py-12 sm:px-6 md:py-16 lg:px-8'
const heading = 'font-heading text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl'
const eyebrow = 'mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-mosai-red'

function Eligibility({ bunono, award }) {
  return (
    <section className={wrap}>
      <p className={eyebrow}>Who can apply?</p>
      <h2 className={heading}>{award.title}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-gray-700">
        {award.body}
      </p>
      {award.expires && <p className="mt-3 font-bold">Apply by <time dateTime={award.expires}>{formatDate(parseDate(award.expires))}</time></p>}
      <ul className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2 lg:grid-cols-3">
        {award.eligibility.map((item, index) => {
          const Icon = icons[item.icon]
          return (
            <li key={index} className="flex items-start gap-4">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl shadow-sm ${bunono ? 'bg-white text-mosai-red' : 'bg-white text-mosai-blue'}`}>
                <Icon size={23} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-lg font-extrabold leading-tight text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function AwardProcess({ bunono }) {
  return (
    <section data-school-section="" id="process" className="bg-white">
      <div className={`${wrap} grid items-start gap-9 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
        <div>
          <p className={eyebrow}>From enquiry to review</p>
          <h2 className={heading}>How awards are made</h2>
          <p className="mt-4 leading-7 text-gray-700">The school considers your child’s strengths alongside your family’s circumstances. Awards can cover all or part of the fees.</p>
        </div>
        <ol className="divide-y divide-gray-100">
          {SCHOLARSHIPS.process.map(({ title, text }, i) => (
            <li key={title}>
              <details className="group" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 font-heading text-lg font-extrabold text-gray-900 [&::-webkit-details-marker]:hidden">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm ${bunono ? 'bg-cream text-mosai-red' : 'bg-mist text-mosai-blue'}`}>{i + 1}</span>
                  {title}
                  <ChevronDown size={18} className="ml-auto shrink-0 group-open:rotate-180" />
                </summary>
                <p className="pb-5 leading-7 text-gray-600 sm:pl-[3.25rem]">{text}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function Scholarships() {
  const { campus, campusInfo } = useCampus()
  const bunono = campus === 'bunono'
  const { rows, loading, error } = useContent('scholarships')
  const wa = campusInfo.whatsapp.replace(/\D/g, '')
  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb="Scholarships" title="Scholarships" kicker={campusInfo.name + ' Campus'}
        subtitle="MOSAI offers a limited number of places to gifted children whose families need help with school fees. There is no fee to apply."
        image={bunono ? BUN.exercise.img : graduation}
        imageAlt={bunono ? BUN.exercise.alt : 'Nursery graduates celebrating together in their gowns and caps'}
        position="center 40%"
      >
        {rows.length > 0 ? <><a data-school-section="" className="page-action" href="#apply">Start an application <ArrowRight /></a>
        <a data-school-section="" className="page-action page-action--outline" href="#eligibility">Eligibility</a></> : <Link className="page-action" to="/contact">Contact the office <ArrowRight /></Link>}
      </PageHeader>
      {rows.length ? <>
      <div data-school-section="" id="eligibility">{rows.map(award => <Eligibility key={award.id} award={award} bunono={bunono} />)}</div>
      <AwardProcess bunono={bunono} />

      <section data-school-section="" id="apply" className={`${wrap} grid items-start gap-7 lg:grid-cols-[1.5fr_1fr] lg:gap-12`}>
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-9">
          <p className={eyebrow}>Scholarship enquiry</p>
          <h2 className={heading}>Tell us about your child</h2>
          <p className="mb-7 mt-3 text-sm leading-relaxed text-gray-600">
            Share your child’s age, the class you’re considering and a brief description of your circumstances.
            The office will reply within one working day to explain what to bring.
          </p>
          <ContactForm defaultSubject="Scholarship Application" />
        </div>
        <aside className="space-y-8">
          <div className={`rounded-3xl p-6 text-white sm:p-8 ${bunono ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'}`}>
            <h3 className="font-heading text-2xl font-extrabold">Talk to the school office</h3>
            <p className="mt-3 text-sm leading-relaxed">
              Call or visit {campusInfo.name} Campus, Monday to Friday, 8:00 AM to 4:00 PM.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
              <a href={'tel:' + campusInfo.phone} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-crayon-sun px-4 text-mosai-blue-dark">
                <Phone size={16} /> {campusInfo.phone}
              </a>
              <a href={'https://wa.me/' + wa} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/60 px-4 hover:bg-white/10">
                <MessageCircle size={17} /> WhatsApp
              </a>
            </div>
          </div>
          <div>
            <h3 className="font-heading text-2xl font-extrabold text-gray-900">What families should know</h3>
            <ul className="mt-5 space-y-4">
              {SCHOLARSHIPS.goodToKnow.map(line => (
                <li key={line} className="flex items-start gap-3 text-sm leading-relaxed text-gray-700">
                  <CheckCircle className="mt-0.5 shrink-0 text-mosai-green" size={18} /> {line}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      </> : <div role="status" className={wrap}><h2 className={heading}>{loading ? 'Checking openings…' : error ? 'Please contact the office for scholarship information.' : 'No scholarships are open for applications right now.'}</h2></div>}
      <section className="bg-white">
        <div className={wrap}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={heading}>The scholarship fund</h2>
            <Link to="/donate" className="inline-flex min-h-11 items-center gap-2 font-bold text-mosai-red hover:underline">
              <Heart size={18} /> Support a scholarship <ArrowRight size={17} />
            </Link>
          </div>
          <ul className="my-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {SCHOLARSHIPS.aims.map(aim => {
              const Icon = icons[aim.icon]
              return (
                <li key={aim.title}>
                  <Icon size={25} className="mb-3 text-mosai-red" />
                  <h3 className="font-heading text-lg font-extrabold text-gray-900">{aim.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{aim.text}</p>
                </li>
              )
            })}
          </ul>
          <details className="group border-t border-gray-200">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-4 font-bold text-mosai-blue [&::-webkit-details-marker]:hidden">
              Why the fund exists <ChevronDown size={17} className="group-open:rotate-180" />
            </summary>
            <div className="max-w-3xl space-y-3 leading-7 text-gray-700">
              {SCHOLARSHIPS.purpose.map(para => <p key={para}>{para}</p>)}
            </div>
          </details>
        </div>
      </section>
    </main>
  )
}
