import Tooltip from '../components/Tooltip'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays,
  Images, Pause, Play, Wallet,
} from 'lucide-react'
import Photo from '../components/Photo'
import WaveDivider from '../components/WaveDivider'
import { useCampus } from '../context/CampusContext'
import useSlideWindow from '../hooks/useSlideWindow'
import useSlideshow from '../hooks/useSlideshow'

const quickLinks = [
  { to: '/programs', label: 'Programs', icon: BookOpen, color: 'bg-blue-100 text-mosai-blue' },
  { to: '/admissions#fees', label: 'School Fees', icon: Wallet, color: 'bg-green-100 text-mosai-green' },
  { to: '/calendar', label: 'Term Dates', icon: CalendarDays, color: 'bg-amber-100 text-amber-800' },
  { to: '/gallery', label: 'Campus Life', icon: Images, color: 'bg-mosai-red-light text-mosai-red' },
]

function QuickLinks() {
  return (
    <nav aria-label="School quick links" className="relative mx-auto -mt-16 max-w-7xl px-4 sm:px-6 md:-mt-14 lg:px-8">
      <div className="grid grid-cols-2 overflow-hidden rounded-3xl bg-white py-2 shadow-[0_8px_30px_rgba(43,36,26,0.09)] md:grid-cols-4 md:py-5">
        {quickLinks.map(({ to, label, icon: Icon, color }) => (
          <Link key={to} to={to} className="group flex min-h-14 items-center gap-2 border-gray-100 px-2 font-heading text-sm font-extrabold text-mosai-blue-dark transition-colors hover:bg-mist focus-visible:outline-offset-[-3px] even:border-l min-[375px]:px-3 sm:gap-3 sm:px-5 sm:text-base md:border-l md:first:border-0 lg:px-6 xl:gap-4 xl:px-8 xl:text-lg">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full md:h-10 md:w-10 lg:h-12 lg:w-12 ${color}`}>
              <Icon className="h-[18px] w-[18px] lg:h-6 lg:w-6" />
            </span>
            {label}
            <ArrowUpRight size={18} className="ml-auto hidden text-mosai-blue/60 group-hover:text-mosai-red lg:block" />
          </Link>
        ))}
      </div>
    </nav>
  )
}

function Introduction({ bunono }) {
  const { campusInfo } = useCampus()
  const { hero, name } = campusInfo
  return (
    <div className={bunono ? 'text-[#43261A]' : 'text-white'}>
      <p className={`mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] sm:text-sm ${bunono ? 'text-mosai-red-dark' : ''}`}>
        <span className={`h-1 w-9 rounded-full ${bunono ? 'bg-mosai-red' : 'bg-crayon-sun'}`} />
        {name} Campus
      </p>
      <h1 className="font-heading text-[clamp(2.5rem,11.5vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-[clamp(3.25rem,5.6vw,5.25rem)]">
        <span className="sr-only">MOSAI Nursery &amp; Primary School in {name}, Katabi, Wakiso. </span>
        {hero.headline}{' '}<br />
        <span className={`relative inline-block ${bunono ? 'text-mosai-red' : ''}`}>
          {hero.accentWord}
          <svg aria-hidden="true" viewBox="0 0 330 20" preserveAspectRatio="none" className="absolute -bottom-[0.16em] left-0 h-[0.22em] w-full fill-crayon-sun">
            <path d="M3 13Q122 -9 312 7Q341 12 319 15Q141 5 9 19Q-3 20 3 13Z" />
          </svg>
        </span>
      </h1>
      <p className={`mt-6 max-w-md text-[15px] leading-relaxed sm:mt-8 sm:text-lg ${bunono ? 'text-[#694733]' : 'text-white/95'}`}>
        {hero.tagline}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2 font-heading text-sm font-extrabold min-[375px]:gap-3 sm:mt-8 lg:text-base">
        <Link to="/admissions#apply" className={`inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-3 transition-colors lg:px-6 lg:py-4 ${bunono ? 'bg-mosai-red text-white hover:bg-mosai-red-dark' : 'bg-crayon-sun text-mosai-blue-dark hover:bg-amber-300'}`}>
          Apply Now <ArrowRight size={18} />
        </Link>
        <Link to="/contact#visit" className={`inline-flex min-h-12 items-center gap-1 rounded-full border-2 px-3 py-2.5 transition-colors lg:px-5 lg:py-3.5 ${bunono ? 'border-mosai-red/40 text-mosai-red-dark hover:bg-white' : 'border-white/70 hover:bg-white/15'}`}>
          Book a Visit <ArrowUpRight size={18} />
        </Link>
      </div>
    </div>
  )
}

function PhotoControls({ slides, index, go, paused, toggle, framed }) {
  const ToggleIcon = paused ? Play : Pause
  const arrowStyle = `grid h-11 w-11 place-items-center rounded-full border transition-colors ${framed
    ? 'border-mosai-red/20 text-mosai-red-dark hover:bg-mosai-red-light'
    : 'border-white/60 hover:bg-white hover:text-mosai-blue-dark'}`
  return (
    <div className="flex items-center justify-between gap-1" role="group" aria-label="Campus photos">
      <div className="flex">
        {slides.map((slide, i) => (
          <Tooltip key={slide.img} text={slide.cap}>
            <button type="button" onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}: ${slide.cap}`} aria-current={i === index}
              className="grid h-11 w-6 place-items-center">
              <span className={`h-2.5 rounded-full transition-all ${i === index
                ? framed ? 'w-5 bg-mosai-red' : 'w-5 bg-crayon-sun'
                : framed ? 'w-2.5 bg-mosai-red/25' : 'w-2.5 bg-white/55'}`} />
            </button>
          </Tooltip>
        ))}
      </div>
      <span className={`hidden font-heading text-sm font-bold ${framed ? 'xl:block' : 'ml-auto mr-3 sm:block'}`}>
        {slides[index].cap}
      </span>
      <div className="flex items-center gap-1 sm:gap-2">
        <Tooltip text={paused ? 'Play slideshow' : 'Pause slideshow'}>
          <button type="button" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={toggle}
            className="grid h-11 w-9 place-items-center rounded-full hover:opacity-75">
            <ToggleIcon size={16} fill="currentColor" />
          </button>
        </Tooltip>
        <Tooltip text={'Previous photo'}>
          <button type="button" aria-label="Previous photo" onClick={() => go(index - 1)} className={arrowStyle}>
            <ArrowLeft size={20} />
          </button>
        </Tooltip>
        <Tooltip text={'Next photo'}>
          <button type="button" aria-label="Next photo" onClick={() => go(index + 1)} className={arrowStyle}>
            <ArrowRight size={20} />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

export default function Hero() {
  const { campus, campusInfo } = useCampus()
  const bunono = campus === 'bunono'
  const slides = campusInfo.hero.slides
  const [index, go, paused, toggle] = useSlideshow(slides.length, 8000)
  const visibleSlide = useSlideWindow(index, slides.length)
  const controls = (
    <PhotoControls {...{ slides, index, go, paused, toggle }} framed={bunono} />
  )
  const photos = slides.map((slide, i) => visibleSlide(i) && (
    <Photo
      key={slide.img}
      src={slide.img}
      sizes={bunono ? '(min-width: 768px) 50vw, 100vw' : slide.focusRight ? '(min-width: 640px) 125vw, 100vw' : '100vw'}
      alt={i === index ? slide.alt : ''}
      aria-hidden={i !== index}
      className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-700 ${slide.focusRight ? 'sm:w-[125%] sm:max-w-none' : ''} ${i === index ? 'opacity-100' : 'opacity-0'}`}
      style={{ objectPosition: slide.pos }}
      loading="eager"
      fetchPriority={i === index ? 'high' : 'low'}
    />
  ))

  return (
    <>
      <section aria-label={campusInfo.name + ' Campus'} className={`relative isolate overflow-hidden ${bunono ? 'bg-[#ffebd9]' : 'bg-[#091f3d] text-white'}`}>
        {bunono ? (
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-24 pt-9 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:pb-28 md:pt-16 lg:gap-12 lg:px-8">
            <Introduction bunono />
            <div className="relative mx-auto w-full max-w-xl">
              <div aria-hidden="true" className="absolute inset-0 -rotate-3 rounded-[2rem] bg-crayon-coral/40" />
              <div className="relative rounded-[1.75rem] bg-white p-2.5 shadow-xl shadow-[#843414]/10 sm:p-4">
                <div aria-hidden="true" className="absolute -top-2 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-3 bg-crayon-sun/80 sm:h-8 sm:w-32" />
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl md:aspect-[5/4] lg:aspect-[3/2]">
                  {photos}
                </div>
                <div className="pt-2 text-[#43261A]">{controls}</div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 -z-20 h-[64%] sm:h-full">{photos}</div>
            <div className="hero-shade absolute inset-0 -z-10" />
            <div className={`mx-auto flex max-w-7xl flex-col justify-end px-5 pt-48 sm:px-6 sm:pt-16 lg:px-8 min-h-[clamp(39rem,78svh,47rem)] pb-24 sm:min-h-[clamp(38rem,73svh,43rem)] sm:pb-28`}>
              <div className="sm:my-auto sm:max-w-[52%]">
                <Introduction />
              </div>
              <div className="mt-6 sm:mt-10">{controls}</div>
            </div>
          </>
        )}
        <WaveDivider variant={campusInfo.theme.divider} color="#FFF8EE" className="absolute inset-x-0 -bottom-px" />
      </section>
      <QuickLinks />
    </>
  )
}
