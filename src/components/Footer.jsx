import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import { CAMPUSES, MOSAI_ETHOS } from '../lib/campus'
import { guides } from '../lib/details'
import { parentLinks } from '../lib/parentLinks'
import mosaiLogo from '../assets/mosailogo-removebg-preview.png'
import CampusLink from './CampusLink'
import Photo from './Photo'
import Tooltip from './Tooltip'
import { SchoolBuilding, SchoolBus } from './SchoolArt'
import './footer.css'

const schoolLinks = [
  { label: 'About MOSAI', to: '/about' },
  { label: 'Programs', to: '/programs' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact us', to: '/contact' },
  { label: 'Donate', to: '/donate' },
]
const services = Object.entries(guides)
  .filter(([to]) => !to.startsWith('/campuses/'))
  .map(([to, guide]) => ({ to, label: guide.crumb }))

function CampusStrip() {
  return (
    <div className="campus-strip">
      <div className="footer-width">
        <nav aria-label="Campus guides">
          <h2>Explore our campuses</h2>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {Object.entries(CAMPUSES).map(([slug, info]) => (
              <CampusLink key={slug} slug={slug} className={'campus-strip__link campus-strip__link--' + slug}>
                <MapPin size={17} aria-hidden="true" />
                <span>{info.name}<span className="hidden sm:inline"> Campus</span></span>
                <ArrowRight size={16} aria-hidden="true" />
              </CampusLink>
            ))}
          </div>
        </nav>
        <div className="campus-strip__scene" aria-hidden="true">
          <svg viewBox="0 0 540 184" className="campus-strip__sky">
            <circle cx="325" cy="62" r="45" fill="#ffc747" />
            <circle cx="325" cy="62" r="52" stroke="#ffca46" strokeWidth="5" opacity=".32" fill="none" />
            <path d="M19 172Q166 24 331 149Q409 65 518 155L561 186H0Z" fill="#8accb4"/>
            <path d="M0 184Q102 104 212 155Q353 76 542 169V184" fill="#67b38e" />
            <path fill="white" d="M73 75q0-13 14-13 10-35 44-17 20-8 26 10 23-3 22 20ZM389 66q0-15 18-16 10-33 43-10 15-4 20 11 17 0 18 15Z"/>
          </svg>
          <SchoolBuilding className="campus-strip__school" />
          <SchoolBus className="campus-strip__bus" />
        </div>
      </div>
    </div>
  )
}

function FooterLinks({ title, links }) {
  return (
    <nav className="footer-links" aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {links.map(({ to, label }) => (
          <li key={to}><Link to={to}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  )
}

export default function Footer() {
  const { campus, campusInfo } = useCampus()
  const { name, profile, phone, altPhone, email, whatsapp } = campusInfo
  const wa = whatsapp.replace(/\D/g, '')
  return (
    <footer className={'school-footer school-footer--' + campus}>
      <CampusStrip />
      <div className="footer-width">
        <div className="school-footer__main">
          <div className="school-footer__identity">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="school-footer__logo">
                <Photo src={mosaiLogo} loading="lazy" alt="" className="h-full w-full object-contain" />
              </span>
              <span className="font-heading text-2xl font-extrabold leading-tight">
                MOSAI Schools
                <span className="mt-1 block text-sm font-bold text-crayon-sun">{name} Campus</span>
              </span>
            </Link>
            <address className="mt-6 space-y-3 text-sm not-italic">
              <p><MapPin /><span>{profile.address}<br />{profile.area}, Uganda</span></p>
              <p><Phone /><span>
                <a href={'tel:' + phone}>{phone}</a>
                {altPhone && <> · <a href={'tel:' + altPhone}>{altPhone}</a></>}
              </span></p>
              <p><Mail /><a className="break-all" href={'mailto:' + email}>{email}</a></p>
              <p><MessageCircle /><a href={'https://wa.me/' + wa} target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>
            </address>
          </div>
          <FooterLinks title="Our school" links={schoolLinks} />
          <FooterLinks title="Classes & services" links={services} />
          <div className="school-footer__parents">
            <FooterLinks title="For parents" links={parentLinks} />
            <Tooltip text="Open your email app to request school updates.">
              <a href={`mailto:${email}?subject=Newsletter%20Sign-up`} className="school-footer__subscribe">
                <Mail size={16} /> Join the mailing list <ArrowUpRight size={16} />
              </a>
            </Tooltip>
          </div>
        </div>

        <div className="school-footer__values">
          {MOSAI_ETHOS.values.map(value => <span key={value}>{value}</span>)}
        </div>
        <div className="school-footer__legal">
          <p>© {new Date().getFullYear()} MOSAI Schools. Licensed by the Ministry of Education and Sports, Uganda.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Use</Link>
            <span>Payments via School Pay only</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
