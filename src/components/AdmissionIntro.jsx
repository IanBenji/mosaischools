import useContent from '../hooks/useContent'
import { ArrowRight, CalendarDays, Check, ClipboardList, FilePenLine, MailOpen } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import { BUN } from '../assets/bunono'
import dance from '../assets/IMG_8754.webp'
import PageHeader from './PageHeader'

const steps = [
  [FilePenLine, 'Apply', 'Complete the form below or pick up a paper copy from the office.'],
  [ClipboardList, 'Bring documents', 'Take certified copies of the required documents to the school office.'],
  [CalendarDays, 'Meet the team', 'A short assessment helps us understand how your child learns.'],
  [MailOpen, 'Get a decision', 'The school writes to you within five working days of the assessment.'],
  [Check, 'Enrol', 'Pay the registration fee to confirm the place and collect your welcome pack.'],
]

export function AdmissionChecklist() {
  return (
    <ol start={2} className="space-y-3">
      {steps.slice(1).map(([, title], i) => (
        <li key={title} className="flex items-center gap-3 text-sm text-gray-700">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-mosai-blue-light text-xs font-bold text-mosai-blue-dark">{i + 2}</span>
          {title}
        </li>
      ))}
    </ol>
  )
}

export default function AdmissionIntro() {
  const file = useContent('documents').rows.find(d => d.id === 'documents-d3')
  const { campus, campusInfo } = useCampus()
  const bunono = campus === 'bunono'
  return (
    <>
      <PageHeader whiteEdge
        crumb="Admissions" title="Admissions" accentWord="2027"
        kicker={campusInfo.name + ' Campus'}
        subtitle={`Applications are open from Toddler Class to Primary Five at ${campusInfo.name}. Here’s what you’ll need to enrol your child.`}
        image={bunono ? BUN.group.img : dance}
        imageAlt={bunono ? BUN.group.alt : 'Nursery pupils performing a dance in traditional dress'}
        position={bunono ? "center 42%" : "center 30%"}
      >
        <a href="#apply" className="page-action">Apply Now <ArrowRight /></a>
        <a href="#fees" className="page-action page-action--outline">View Fees</a>
      </PageHeader>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 className={`font-heading text-3xl font-extrabold tracking-tight sm:text-4xl ${bunono ? 'text-[#43261A]' : 'text-mosai-blue-dark'}`}>How to apply</h2>
            <a className="inline-flex items-center gap-2 py-2 text-sm font-bold text-mosai-red hover:underline"
              data-school-section="" href={bunono ? file?.url || '/downloads' : '#requirements'}>
              {bunono ? file?.title || 'Forms & Downloads' : 'Requirements by class'} <ArrowRight size={16} />
            </a>
          </div>
          <ol className="mt-6 grid gap-5 md:mt-9 md:grid-cols-5">
            {steps.map(([Icon, title, body], index) => (
              <li key={title} className="relative flex gap-4 md:block">
                {index < steps.length - 1 && (
                  <span className="absolute -bottom-6 left-6 top-10 border-l-2 border-dashed border-gray-200 md:-right-6 md:bottom-auto md:left-10 md:top-6 md:border-l-0 md:border-t-2" />
                )}
                <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${bunono ? 'bg-cream text-mosai-red' : 'bg-mist-deep text-mosai-blue'}`}>
                  <Icon aria-hidden="true" size={23} />
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-crayon-sun text-xs font-extrabold text-mosai-blue-dark">{index + 1}</span>
                </span>
                <div className="md:mt-5">
                  <h3 className="font-heading text-lg font-extrabold leading-tight text-gray-900">{title}</h3>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-gray-600">{bunono && index === 3 ? 'Look out for a letter from the school after your child’s assessment.' : body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
