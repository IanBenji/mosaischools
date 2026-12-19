import { Link } from 'react-router-dom'
import {
  Home as HomeIcon, GraduationCap, CreditCard, ArrowRight, Sparkles,
} from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import AdmissionIntro from '../components/AdmissionIntro'
import PhotoBand   from '../components/PhotoBand'
import Doodles     from '../components/Doodles'
import WaveDivider from '../components/WaveDivider'
import { AppForm } from './Admissions'
import { feeRange, FEES } from '../lib/fees'
import { bunonoPhotos } from '../assets/bunono'


/* Bunono ADMISSIONS — storybook design, reuses the shared AppForm. */

const CREAM = 'rgb(var(--rgb-cream))'   // #FFF8EE, follows the theme
const INK  = 'text-[#43261A]'
const INK2 = 'text-[#7A5C4A]'

export default function AdmissionsBunono() {
  const { campusInfo } = useCampus()
  const p = campusInfo.profile

  const fees = [
    { name: 'Nursery Section', sub: 'Toddler (day care only), Baby, Middle & Top Class',day: FEES.nursery.day, board: FEES.nursery.boarding, color: '#FF8A6B' },
    { name: 'Primary Section', sub: p.primaryRange,             day: FEES.primary.day, board: FEES.primary.boarding, color: '#6EC6F2' },
  ]

  return (
    <main className="bg-cream overflow-hidden">
      <AdmissionIntro />

      {/* Fees — playful cards */}
      <section id="fees" className="relative bg-mist py-16">
        <div className="relative z-[3] max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className={`font-heading font-extrabold text-4xl sm:text-5xl ${INK}`}>
              Term{' '}
              <span className="crayon-underline" style={{ '--crayon-color': '#5FBB6E' }}>Fees</span>
            </h2>
            <p className={`font-body mt-3 ${INK2}`}>All amounts in Uganda Shillings (UGX), per term. Paid via School Pay only.</p>
          </div>

          <div className="flex items-center justify-center gap-3 bg-cream rounded-full px-6 py-3 max-w-md mx-auto mb-8 border-2 border-dashed border-crayon-sun">
            <GraduationCap className="w-5 h-5 text-mosai-red shrink-0" />
            <p className={`font-body text-sm ${INK2}`}><span className={`font-bold ${INK}`}>One time admission fee:</span> UGX 30,000</p>
          </div>

          <div className="grid grid-cols-1 min-[920px]:grid-cols-2 gap-6">
            {fees.map((f) => (
              <div key={f.name} className="bg-cream rounded-[2rem] overflow-hidden shadow-sm border-2 border-dashed" style={{ borderColor: f.color }}>
                <div className="px-7 py-5 text-[#43261a]" style={{ backgroundColor: f.color }}>
                  <h3 className="font-heading font-extrabold text-xl">{f.name}</h3>
                  <p className="font-body text-sm text-[#43261a]">{f.sub}</p>
                </div>
                <div className="px-5 sm:px-7 py-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="text-center">
                    <HomeIcon className="w-5 h-5 mx-auto mb-1" style={{ color: f.color }} />
                    <p className="font-body text-xs text-gray-600 uppercase tracking-wide">Day Scholar</p>
                    <p className={`font-heading font-extrabold text-base lg:text-lg ${INK}`}>{feeRange(f.day)}</p>
                  </div>
                  <div className="text-center border-t sm:border-t-0 sm:border-l border-dashed pt-4 sm:pt-0" style={{ borderColor: f.color }}>
                    <GraduationCap className="w-5 h-5 mx-auto mb-1" style={{ color: f.color }} />
                    <p className="font-body text-xs text-gray-600 uppercase tracking-wide">Boarding</p>
                    <p className={`font-heading font-extrabold text-base lg:text-lg ${INK}`}>{f.board ? feeRange(f.board) : 'Not offered'}</p>
                    {!f.board && <p className="font-body text-xs text-gray-600">Day school only</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 mt-6 text-gray-400">
            <CreditCard className="w-4 h-4" />
            <p className="font-body text-xs">School Pay System only. No cash accepted at school.</p>
          </div>
        </div>
      </section>

      {/* scattered photo */}
      <PhotoBand img={bunonoPhotos[12]} cap="Splash time" bg="bg-mist" />

      {/* Application form */}
      <section id="apply" className="scroll-mt-16 relative bg-cream py-16">
        <WaveDivider variant="scallop" color="#F3F6FA" flip className="absolute top-0 left-0 right-0" />
        <div className="relative z-[3] max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 bg-[#217347] text-white font-heading font-extrabold text-xs uppercase tracking-wide px-4 py-2 rounded-full shadow mb-4">
              <Sparkles className="w-4 h-4" /> Apply online
            </span>
            <h2 className={`font-heading font-extrabold text-4xl ${INK}`}>Application Form</h2>
          </div>
          <div className="bg-white rounded-[2rem] p-7 sm:p-10 shadow-md border-2 border-dashed border-crayon-coral">
            <AppForm />
          </div>
        </div>
      </section>

      {/* scattered photo */}
      <PhotoBand img={bunonoPhotos[46]} cap="Our playground" bg="bg-cream" />

      {/* CTA */}
      <section className="relative pt-20 pb-16" style={{ background: 'linear-gradient(180deg, #E14B4B 0%, #B71C1C 100%)' }}>
        <WaveDivider variant="scallop" color={CREAM} flip className="absolute top-0 left-0 right-0" />
        <Doodles names={['flower', 'star']} count={2} />
        <div className="relative z-[3] max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-heading font-extrabold text-4xl text-white mb-4">Questions? We're Here to Help</h2>
          <p className="font-body text-white/90 mb-7">Call or WhatsApp our friendly admissions team at Bunono Campus.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-cream text-mosai-red-dark font-heading font-extrabold px-8 py-4 rounded-full shadow-lg hover:-translate-y-0.5 transition-all">
              Contact Us <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
