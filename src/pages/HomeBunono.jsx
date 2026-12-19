import NewsTicker from '../components/NewsTicker'
import Announcements from '../sections/Announcements'
import Photo from '../components/Photo'
import Hero from '../sections/Hero'
import CampusWelcome from '../sections/CampusWelcome'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles, ArrowRight, Baby, BookOpen, Star, GraduationCap,
  Heart, Shield, Award, Phone, MessageCircle, MapPin, Sun,
  ZoomIn, Moon, CreditCard,
} from 'lucide-react'
import { useCampus }   from '../context/CampusContext'
import { MOSAI_ETHOS } from '../lib/campus'
import { feeRange, FEES } from '../lib/fees'
import Doodles     from '../components/Doodles'
import WaveDivider from '../components/WaveDivider'
import Lightbox    from '../components/Lightbox'

import imgC   from '../assets/bunono/bunono-06.webp'  // morning assembly
import imgD    from '../assets/bunono/bunono-47.webp'  // campus playground
import { BUN, bunonoPhotos } from '../assets/bunono'

/* ══════════════════════════════════════════════════════════════════════
 * BUNONO HOME — a wholly separate "storybook garden" design.
 * Warm cream canvas, coral accents, blob-framed photos, scalloped section
 * edges, crayon underlines, tilted scrapbook layouts and dense doodles.
 * Both campuses use the same masthead and photo carousel.
 * ════════════════════════════════════════════════════════════════════ */

const CREAM = 'rgb(var(--rgb-cream))'   // #FFF8EE, follows the theme

// warm storybook text tones (distinct from Nalugala's navy)
const INK  = 'text-[#43261A]'
const INK2 = 'text-[#7A5C4A]'

const CLASSES = [
  { icon: Heart,         name: 'Toddler Class', age: 'Ages 1 to 2', color: '#9B7EDE', note: 'Loving day care for the littlest' },
  { icon: Baby,          name: 'Baby Class',   age: 'Ages 2 to 3', color: '#FF8A6B', note: 'Gentle first steps into school' },
  { icon: BookOpen,      name: 'Middle Class', age: 'Ages 3 to 4', color: '#FFC93C', note: 'Curiosity, play and early skills' },
  { icon: Star,          name: 'Top Class',    age: 'Ages 5 to 6', color: '#5FBB6E', note: 'Getting ready for Primary 1' },
  { icon: GraduationCap, name: 'Primary 1 to 5',  age: 'And growing', color: '#6EC6F2', note: 'A new class added every year' },
]

const VALUE_ICONS = { 'God fearing': Shield, 'Love': Heart, 'Humility': Sparkles, 'Excellence': Award }
const VALUE_COLORS = ['#FF8A6B', '#5FBB6E', '#FFC93C', '#6EC6F2']

const SCRAPBOOK = [
  { img: imgC,             cap: 'Morning assembly', alt: 'MOSAI Bunono learners in uniform gathered for morning assembly', rot: '-4deg' },
  { img: BUN.stretching.img, cap: BUN.stretching.cap, alt: BUN.stretching.alt,                                           rot: '3deg'  },
  { img: imgD,             cap: 'Our playground',   alt: 'The colourful playground at MOSAI Bunono, beside the classroom blocks', rot: '-2deg' },
  { img: BUN.verandas.img, cap: BUN.verandas.cap,   alt: BUN.verandas.alt,                                                 rot: '4deg'  },
  { img: bunonoPhotos[25], cap: 'Splash and play',   alt: 'MOSAI Bunono learners swimming and playing in the curved school pool', rot: '3deg'  },
  { img: bunonoPhotos[36], cap: 'Fun in the pool',   alt: 'MOSAI Bunono learners smiling together in the school swimming pool', rot: '-3deg' },
  { img: bunonoPhotos[3],  cap: 'Ready for the day', alt: 'MOSAI Bunono learners in school uniform cheering in the compound beside the painted murals', rot: '2deg' },
  { img: BUN.group.img,    cap: BUN.group.cap,      alt: BUN.group.alt,                                                    rot: '-4deg' },
]

/* Term fees for Bunono Campus. Figures come from lib/fees.js, which the school
 * confirmed apply at both campuses. Boarding is for Primary learners only. */
const FEE_ROWS = [
  { name: 'Toddler Class (Day Care)', sub: 'Ages 1 to 2',              day: FEES.toddler.day, board: FEES.toddler.boarding, color: '#9B7EDE' },
  { name: 'Nursery Section',          sub: 'Baby, Middle & Top Class', day: FEES.nursery.day, board: FEES.nursery.boarding, color: '#FF8A6B' },
  { name: 'Primary Section',          sub: 'P.1 to P.5',               day: FEES.primary.day, board: FEES.primary.boarding, color: '#6EC6F2' },
]

export default function HomeBunono() {
  const { campusInfo } = useCampus()
  const p   = campusInfo.profile
  const wa  = campusInfo.whatsapp.replace(/[^\d]/g, '')
  const tel = campusInfo.phone.replace(/\s+/g, '')
  const [shotIdx, setShotIdx] = useState(null)

  return (
    <main className="bg-cream overflow-hidden">
      <Hero />
      <NewsTicker />

      <CampusWelcome />

      {/* ═══ 3 · OUR CLASSES — crayon bubble cards ═══ */}
      <section className="relative bg-mist py-20">
        <WaveDivider variant="scallop" color={CREAM} flip className="absolute top-0 left-0 right-0" />
        <Doodles names={['balloon', 'star']} count={2} />
        <div className="relative z-[3] max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="font-heading font-extrabold text-mosai-red uppercase tracking-widest text-sm">Little learners, big dreams</p>
            <h2 className={`font-heading font-extrabold text-4xl sm:text-5xl mt-2 ${INK}`}>
              Our{' '}
              <span className="crayon-underline" style={{ '--crayon-color': '#FFC93C' }}>Classes</span>
            </h2>
            <p className={`font-body mt-3 max-w-xl mx-auto ${INK2}`}>
              From tiny first steps to confident primary learners: {p.classes}, growing one class every year to P.7.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {CLASSES.map((c, i) => {
              const Icon = c.icon
              return (
                <div
                  key={c.name}
                  className="group bg-cream rounded-[2rem] p-7 text-center shadow-sm border-2 border-dashed hover:-translate-y-1.5 transition-transform duration-200"
                  style={{ borderColor: c.color, transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}
                >
                  <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 shadow-md" style={{ backgroundColor: c.color }}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className={`font-heading font-extrabold text-xl ${INK}`}>{c.name}</h3>
                  <p className="font-heading font-bold text-sm mt-0.5 text-[#7A5C4A]">{c.age}</p>
                  <p className={`font-body text-sm mt-2 ${INK2}`}>{c.note}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ═══ 3b · FEES STRUCTURE — termly fees for Bunono Campus ═══ */}
      <section id="fees" className="relative bg-cream py-20 scroll-mt-28">
        <WaveDivider variant="scallop" color="#F3F6FA" flip className="absolute top-0 left-0 right-0" />
        <div className="hidden md:block"><Doodles names={['star', 'leaf']} count={2} /></div>
        <div className="relative z-[3] max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="font-heading font-extrabold text-mosai-red uppercase tracking-widest text-sm">Bunono Campus · Per term</p>
            <h2 className={`font-heading font-extrabold text-4xl sm:text-5xl mt-2 ${INK}`}>
              Fees{' '}
              <span className="crayon-underline" style={{ '--crayon-color': '#5FBB6E' }}>Structure</span>
            </h2>
            <p className={`font-body mt-3 max-w-xl mx-auto ${INK2}`}>
              Termly tuition in Uganda Shillings (UGX). Boarding is offered to Primary learners only.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr),minmax(0,7fr)] gap-10 items-center">
            {/* photo */}
            <figure className="relative -rotate-2 bg-white p-3 pb-4 rounded-2xl shadow-xl max-w-md mx-auto w-full">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-zinc-200">
                <Photo src={BUN.crest.img} alt={BUN.crest.alt} className="w-full h-full object-cover" loading="lazy" decoding="async" />
              </div>
              <figcaption className={`font-heading font-bold text-center mt-3 ${INK}`}>{BUN.crest.cap}</figcaption>
            </figure>

            {/* fee table */}
            <div className="bg-white rounded-[2rem] shadow-md border-2 border-dashed border-crayon-coral overflow-hidden">
              <div className="hidden sm:grid grid-cols-[1fr,10rem,10rem] gap-4 px-7 py-4 bg-mist font-body text-xs font-bold uppercase tracking-widest text-gray-500">
                <span>Class</span>
                <span className="flex items-center gap-1.5"><Sun className="w-4 h-4 text-crayon-sun" /> Day (UGX)</span>
                <span className="flex items-center gap-1.5"><Moon className="w-4 h-4 text-mosai-blue" /> Boarding (UGX)</span>
              </div>
              <ul className="divide-y divide-dashed divide-gray-200">
                {FEE_ROWS.map((r) => (
                  <li key={r.name} className="grid min-[380px]:grid-cols-2 sm:grid-cols-[1fr,10rem,10rem] gap-x-4 gap-y-3 px-5 sm:px-7 py-5 items-center">
                    <div className="min-[380px]:col-span-2 sm:col-span-1 flex items-center gap-3">
                      <span className="w-2.5 h-10 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                      <div>
                        <p className={`font-heading font-extrabold leading-tight ${INK}`}>{r.name}</p>
                        <p className={`font-body text-sm ${INK2}`}>{r.sub}</p>
                      </div>
                    </div>
                    <div>
                      <p className="sm:hidden font-body text-[11px] font-bold uppercase tracking-widest text-gray-400">Day (UGX)</p>
                      <p className={`font-heading font-extrabold text-sm sm:text-base ${INK}`}>{feeRange(r.day)}</p>
                    </div>
                    <div>
                      <p className="sm:hidden font-body text-[11px] font-bold uppercase tracking-widest text-gray-400">Boarding (UGX)</p>
                      {r.board
                        ? <p className={`font-heading font-extrabold text-sm sm:text-base ${INK}`}>{feeRange(r.board)}</p>
                        : <p className="font-body text-sm text-gray-400">Day school only</p>}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="px-5 sm:px-7 py-5 bg-cream border-t-2 border-dashed border-crayon-coral space-y-2">
                <p className={`flex items-start gap-2 font-body text-sm ${INK2}`}>
                  <GraduationCap className="w-4 h-4 mt-0.5 text-mosai-red shrink-0" />
                  <span><span className={`font-bold ${INK}`}>One time admission fee:</span> UGX 30,000</span>
                </p>
                <p className={`flex items-start gap-2 font-body text-sm ${INK2}`}>
                  <CreditCard className="w-4 h-4 mt-0.5 text-mosai-red shrink-0" />
                  <span>All fees are per term and paid through the School Pay System only. No cash is accepted at school.</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 justify-center mt-10">
            <Link to="/admissions" className="inline-flex items-center gap-2 bg-mosai-red text-white font-heading font-extrabold px-7 py-3.5 rounded-full shadow-lg hover:-translate-y-0.5 transition-all">
              How to Apply <ArrowRight className="w-5 h-5" />
            </Link>
            <a href={`tel:${tel}`} className="inline-flex items-center gap-2 border-2 border-mosai-red text-mosai-red font-heading font-extrabold px-7 py-3.5 rounded-full hover:bg-mosai-red-light transition-all">
              <Phone className="w-5 h-5" /> Ask about fees
            </a>
          </div>
        </div>
      </section>

      {/* ═══ 4 · SCRAPBOOK — tilted polaroids of school life ═══ */}
      <section className="relative bg-mist py-20">
        <WaveDivider variant="scallop" color={CREAM} flip className="absolute top-0 left-0 right-0" />
        <div className="relative z-[3] max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className={`font-heading font-extrabold text-4xl sm:text-5xl ${INK}`}>
              A Day at{' '}
              <span className="crayon-underline" style={{ '--crayon-color': '#6EC6F2' }}>Bunono</span>
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {SCRAPBOOK.map((ph, i) => (
              <figure
                key={i}
                onClick={() => setShotIdx(i)}
                className="group cursor-pointer bg-white p-2 pb-3 sm:p-3 sm:pb-5 rounded-lg shadow-xl w-[calc(50%-0.5rem)] sm:w-56 hover:-translate-y-2 hover:rotate-0 transition-transform duration-200"
                style={{ transform: `rotate(${ph.rot})` }}
              >
                <div className="relative w-full h-32 sm:h-44 rounded-md overflow-hidden bg-zinc-200">
                  <Photo src={ph.img} alt={ph.alt} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-center justify-center">
                    <span className="w-10 h-10 rounded-full bg-white/20 border border-white/40 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-5 h-5 text-white" />
                    </span>
                  </div>
                </div>
                <figcaption className={`font-heading font-bold text-sm sm:text-base text-center mt-2 sm:mt-3 ${INK}`}>{ph.cap}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 5 · CORE VALUES — big friendly circles ═══ */}
      <section className="relative bg-cream py-20">
        <WaveDivider variant="scallop" color="#F3F6FA" flip className="absolute top-0 left-0 right-0" />
        <div className="relative z-[3] max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="font-heading font-extrabold text-mosai-red uppercase tracking-widest text-sm">What we grow by</p>
            <h2 className={`font-heading font-extrabold text-4xl sm:text-5xl mt-2 ${INK}`}>
              Our Core{' '}
              <span className="crayon-underline" style={{ '--crayon-color': '#5FBB6E' }}>Values</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {MOSAI_ETHOS.values.map((v, i) => {
              const Icon = VALUE_ICONS[v] || Sparkles
              const color = VALUE_COLORS[i % VALUE_COLORS.length]
              return (
                <div key={v} className="text-center">
                  <div
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mx-auto flex items-center justify-center shadow-lg ring-4 ring-white animate-doodle-float"
                    style={{ backgroundColor: color, '--doodle-rot': '0deg', animationDelay: `${i * 0.4}s` }}
                  >
                    <Icon className="w-12 h-12 text-white" />
                  </div>
                  <p className={`font-heading font-extrabold text-lg mt-4 ${INK}`}>{v}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <Announcements />

      {/* ═══ 6 · VISIT — coral scallop CTA with real contacts ═══ */}
      <section className="relative pt-24 pb-20" style={{ background: 'linear-gradient(180deg, #E14B4B 0%, #B71C1C 100%)' }}>
        <WaveDivider variant="scallop" color={CREAM} flip className="absolute top-0 left-0 right-0" />
        <Doodles names={['star', 'flower']} count={2} />
        <div className="relative z-[3] max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-heading font-extrabold text-4xl sm:text-5xl text-white mb-4">
            Come and See Us in Bunono!
          </h2>
          <p className="font-body text-white/90 text-lg mb-3 leading-relaxed">
            We'd love to show you around our new campus in {p.address}. Applications for 2027 are open now.
          </p>
          <p className="font-body text-white/80 mb-8 flex items-center justify-center gap-2">
            <MapPin className="w-4 h-4" /> {p.area}, Wakiso District
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <a href={`tel:${tel}`} className="inline-flex items-center gap-2 bg-cream text-mosai-red-dark font-heading font-extrabold px-7 py-3.5 rounded-full shadow-lg hover:-translate-y-0.5 transition-all">
              <Phone className="w-5 h-5" /> {campusInfo.phone}
            </a>
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-[#217347] text-white font-heading font-extrabold px-7 py-3.5 rounded-full shadow-lg hover:-translate-y-0.5 transition-all">
              <MessageCircle className="w-5 h-5" /> Chat on WhatsApp
            </a>
            <Link to="/admissions" className="inline-flex items-center gap-2 border-2 border-white/80 text-white font-heading font-extrabold px-7 py-3.5 rounded-full hover:bg-white/15 transition-all">
              Apply Now <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <Lightbox photos={SCRAPBOOK} index={shotIdx} setIndex={setShotIdx} />
    </main>
  )
}
