import Photo from '../components/Photo'
import { guides } from '../lib/details'
import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import { MOSAI_ETHOS } from '../lib/campus'
import mosaiLogo from '../assets/mosailogo-removebg-preview.png'



const quickLinks = [
  { label: 'Home',         to: '/' },
  { label: 'About Us',     to: '/about' },
  { label: 'Programs',     to: '/programs' },
  { label: 'Admissions',   to: '/admissions' },
  { label: 'Scholarships', to: '/scholarships' },
  { label: 'Donate',       to: '/donate' },
  { label: 'Gallery',      to: '/gallery' },
  { label: 'Contact',      to: '/contact' },
]

const parentQuickLinks = [
  { label: 'School News',   to: '/news' },
  { label: 'Term Dates',    to: '/calendar' },
  { label: 'Downloads',     to: '/downloads' },
]

const CRAYONS = ['#FF8A6B', '#FFC93C', '#5FBB6E', '#6EC6F2', '#9B7EDE']

export default function Footer() {
  const { campus, campusInfo } = useCampus()
  const isBunono = campus === 'bunono'
  const p   = campusInfo.profile
  const tel = campusInfo.phone.replace(/\s+/g, '')
  const wa  = campusInfo.whatsapp.replace(/[^\d]/g, '')

  const bg     = isBunono ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'
  const muted  = isBunono ? 'text-red-100'  : 'text-blue-100'
  const muted2 = isBunono ? 'text-red-200'  : 'text-blue-200'
  const accent = isBunono ? '#FFC93C' : '#FF8A6B'

  return (
    <footer className={`${bg} text-white`}>
      {/* Cheerful crayon stripe */}
      <div className="flex h-2">
        {CRAYONS.map((c) => <div key={c} className="flex-1" style={{ backgroundColor: c }} />)}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center p-1">
                <Photo src={mosaiLogo} alt="MOSAI Schools" className="w-full h-full object-contain" />
              </div>
              <span className="font-heading font-extrabold text-lg leading-tight">
                MOSAI Schools
                <span className={`block text-xs font-bold ${muted2}`}>{campusInfo.name} Campus</span>
              </span>
            </div>
            <p className={`font-body text-sm leading-relaxed mb-3 ${muted}`}>
              We believe in creating a lasting change in every child that passes through our hands.
            </p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {MOSAI_ETHOS.values.map((v) => (
                <span key={v} className="font-heading text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10">{v}</span>
              ))}
            </div>
            <nav aria-label="Our campuses and services" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {Object.entries(guides).map(([path, guide]) => (
                <Link key={path} to={path} className="underline underline-offset-4 hover:text-white">{guide.crumb}</Link>
              ))}
            </nav>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-extrabold text-base mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`font-body text-sm ${muted} hover:text-white transition-colors duration-150 flex items-center gap-2 group`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:scale-150 transition-transform" style={{ backgroundColor: accent }} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="font-heading font-extrabold text-base mt-7 mb-4">For Parents</h3>
            <ul className="space-y-2.5">
              {parentQuickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`font-body text-sm ${muted} hover:text-white transition-colors duration-150 flex items-center gap-2 group`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:scale-150 transition-transform" style={{ backgroundColor: accent }} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact — campus specific */}
          <div>
            <h3 className="font-heading font-extrabold text-base mb-4">{campusInfo.name} Campus</h3>
            <ul className="space-y-3">
              <li className={`flex items-start gap-2 text-sm ${muted}`}>
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: accent }} />
                <span>{p.address},<br />{p.area}, Wakiso District, Uganda</span>
              </li>
              <li className={`flex items-center gap-2 text-sm ${muted}`}>
                <Phone className="w-4 h-4 shrink-0" style={{ color: accent }} />
                <span>
                  <a href={`tel:${tel}`} className="hover:text-white transition-colors">{campusInfo.phone}</a>
                  {campusInfo.altPhone && (
                    <>
                      {' · '}
                      <a href={`tel:${campusInfo.altPhone.replace(/\s+/g, '')}`} className="hover:text-white transition-colors">{campusInfo.altPhone}</a>
                    </>
                  )}
                </span>
              </li>
              <li className={`flex items-center gap-2 text-sm ${muted}`}>
                <MessageCircle className="w-4 h-4 shrink-0" style={{ color: accent }} />
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Chat on WhatsApp</a>
              </li>
              <li className={`flex items-center gap-2 text-sm ${muted}`}>
                <Mail className="w-4 h-4 shrink-0" style={{ color: accent }} />
                <a href={`mailto:${campusInfo.email}`} className="hover:text-white transition-colors break-all">{campusInfo.email}</a>
              </li>
            </ul>
          </div>

          {/* Stay Updated */}
          <div>
            <h3 className="font-heading font-extrabold text-base mb-4">Stay Updated</h3>
            <p className={`font-body text-sm mb-4 ${muted}`}>
              For the latest MOSAI Schools news, email us to join our mailing list or follow us on social media.
            </p>
            <a
              href={`mailto:${campusInfo.email}?subject=Newsletter%20Sign-up`}
              className="inline-flex items-center justify-center gap-2 font-heading font-bold text-sm bg-white text-mosai-blue-dark hover:-translate-y-0.5 px-5 py-3 rounded-full transition-all duration-200 shadow-md"
            >
              <Mail className="w-4 h-4" /> Email to Subscribe
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className={`font-body text-xs text-center sm:text-left ${muted2}`}>
            &copy; 2026 MOSAI Schools. Licensed by the Ministry of Education and Sports, Uganda.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className={`font-body text-xs ${muted2} hover:text-white transition-colors`}>Privacy Policy</Link>
            <Link to="/terms" className={`font-body text-xs ${muted2} hover:text-white transition-colors`}>Terms of Use</Link>
            <span className={`font-body text-xs hidden sm:inline ${muted2}`}>Payments via School Pay only</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
