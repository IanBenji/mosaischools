import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  MapPin, Phone, Mail, Clock, Send, ArrowRight, CheckCircle,
  AlertCircle, CalendarDays, MessageCircle, ArrowUpRight,
} from 'lucide-react'
import { trackEvent } from '../lib/analytics'
import { focusFirstInvalid } from '../lib/focusFirstInvalid'
import { sendForm } from '../lib/sendForm'
import SimpleCaptcha from '../components/SimpleCaptcha'
import { checkRateLimit, sanitize } from '../lib/formSecurity'
import { useCampus } from '../context/CampusContext'
import CampusLink from '../components/CampusLink'
import PageHeader from '../components/PageHeader'
import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'

const SUBJECTS = [
  'General Inquiry',
  'Admissions',
  'Scholarship Application',
  'Donations / Giving',
  'Book a School Visit',
  'Fee Payment Support',
  'Feedback / Suggestions',
  'Partnership / Collaboration',
  'Other',
]

/* `defaultSubject` pre-selects the dropdown so a form embedded on, say, the
 * Scholarships page arrives in the inbox already labelled. */
export function ContactForm({ defaultSubject = '' }) {
  const { campus } = useCampus()
  const { hash } = useLocation()
  const blank = { name: '', email: '', phone: '', message: '', website: '' }
  const [draft, setForm] = useState(blank)
  // A visit link can be opened after the form mounts. Preserve the draft and
  // use the link's subject until the visitor chooses one explicitly.
  const suggested = defaultSubject || (hash === '#visit' ? 'Book a School Visit' : '')
  const form = { ...draft, subject: draft.subject ?? suggested }
  const [errs, setErrs]       = useState({})
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  const [captchaOk, setCaptchaOk]     = useState(false)
  const [captchaSeed, setCaptchaSeed] = useState(0)

  function validate() {
    const e = {}
    if (!form.name.trim())    e.name    = 'Please enter your full name'
    if (!form.email.trim())   e.email   = 'Please enter your email address'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                              e.email   = 'Please enter a valid email address'
    if (form.phone.trim() && !/^\+?[\d\s\-()]{7,}$/.test(form.phone))
                              e.phone   = 'Please enter a valid phone number'
    if (!form.subject)        e.subject = 'Please select a subject'
    if (!form.message.trim()) e.message = 'Please enter your message'
    else if (form.message.trim().length < 10)
                              e.message = 'Message must be at least 10 characters'
    if (!captchaOk)           e.captcha = 'Please answer the sum to confirm you are human'
    return e
  }

  function change(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errs[name]) setErrs(er => ({ ...er, [name]: '' }))
  }

  async function submit(e) {
    e.preventDefault()
    // Honeypot: bots fill the hidden field, humans leave it blank
    if (form.website) return
    const v = validate()
    if (Object.keys(v).length) {
      setErrs(v)
      focusFirstInvalid(e.currentTarget)
      return
    }
    if (!checkRateLimit()) {
      setErrs({ captcha: 'Too many submissions. Please wait an hour before trying again.' })
      return
    }
    setLoading(true)
    try {
      await sendForm({
          from_name: sanitize(form.name),
          from_email: sanitize(form.email),
          phone:      sanitize(form.phone),
          subject:    sanitize(form.subject + ' - ' + campus),
          message:    sanitize(form.message, 2000),
        })
      setSent(true)
      if (form.subject === 'Book a School Visit') trackEvent('visit_request', { campus })
    } catch {
      setErrs({ captcha: 'Failed to send message. Please try again or email us directly.' })
      setCaptchaOk(false)
      setCaptchaSeed(s => s + 1)
    } finally {
      setLoading(false)
    }
  }

  if (sent) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </div>
      <h3 className="font-heading font-extrabold text-2xl text-mosai-blue-dark mb-2">Message Sent!</h3>
      <p className="font-body text-sm text-gray-500 max-w-xs mb-2">
        Thank you for reaching out to MOSAI Schools. We will respond within one working day.
      </p>
      <p className="font-body text-xs text-gray-400 mb-8">
        We will reply to <span className="font-semibold text-mosai-blue">{form.email}</span>
      </p>
      <button
        onClick={() => { setForm(blank); setSent(false); setErrs({}); setCaptchaOk(false); setCaptchaSeed(s => s + 1) }}
        className="font-body text-sm text-mosai-blue hover:underline"
      >
        Send another message
      </button>
    </div>
  )

  const inp = (label, name, type = 'text', placeholder = '', required = true) => (
    <div>
      <label htmlFor={'contact-' + name} className="block font-body text-sm font-bold text-gray-700 mb-2">
        {label}{required && <span className="text-mosai-red ml-0.5">*</span>}
      </label>
      <input
        id={'contact-' + name}
        required={required}
        autoComplete={type === 'tel' ? 'tel' : name}
        aria-invalid={!!errs[name]}
        aria-describedby={errs[name] ? 'contact-error-' + name : undefined}
        type={type}
        name={name}
        value={form[name]}
        onChange={change}
        placeholder={placeholder}
        className={`w-full min-w-0 font-body text-base sm:text-sm px-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all duration-150 focus:outline-none focus:ring-2 ${
          errs[name]
            ? 'border-red-300 focus:ring-red-100'
            : 'border-gray-200 focus:border-mosai-blue focus:ring-mosai-blue/15'
        }`}
      />
      {errs[name] && (
        <p id={'contact-error-' + name} className="flex items-center gap-1 text-xs text-red-700 mt-1 font-body">
          <AlertCircle className="w-3 h-3" />{errs[name]}
        </p>
      )}
    </div>
  )

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {/* Honeypot — hidden from humans, bots fill it in */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={change}
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 [&>*]:min-w-0">
        {inp('Full Name', 'name', 'text', 'e.g. Sarah Nankunda')}
        {inp('Email Address', 'email', 'email', 'you@example.com')}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 [&>*]:min-w-0">
        {inp('Phone Number', 'phone', 'tel', '+256 700 000 000', false)}
        <div>
          <label htmlFor="contact-subject" className="block font-body text-sm font-bold text-gray-700 mb-2">
            Subject<span className="text-mosai-red ml-0.5">*</span>
          </label>
          <select
            name="subject" id="contact-subject" required aria-invalid={!!errs.subject}
            aria-describedby={errs.subject ? 'contact-error-subject' : undefined}
            value={form.subject}
            onChange={change}
            className={`w-full min-w-0 font-body text-base sm:text-sm px-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all duration-150 focus:outline-none focus:ring-2 ${
              errs.subject
                ? 'border-red-300 focus:ring-red-100'
                : 'border-gray-200 focus:border-mosai-blue focus:ring-mosai-blue/15'
            }`}
          >
            <option value="">Select a subject…</option>
            {SUBJECTS.map(s => <option key={s}>{s}</option>)}
          </select>
          {errs.subject && (
            <p id={'contact-error-subject'} className="flex items-center gap-1 text-xs text-red-700 mt-1 font-body">
              <AlertCircle className="w-3 h-3" />{errs.subject}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block font-body text-sm font-bold text-gray-700 mb-2">
          Your Message<span className="text-mosai-red ml-0.5">*</span>
        </label>
        <textarea
          name="message" id="contact-message" required aria-invalid={!!errs.message}
          aria-describedby={errs.message ? 'contact-error-message' : undefined}
          value={form.message}
          onChange={change}
          rows={5}
          placeholder="How can we help you? Tell us about your inquiry…"
          className={`w-full min-w-0 font-body text-base sm:text-sm px-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all duration-150 focus:outline-none focus:ring-2 resize-none ${
            errs.message
              ? 'border-red-300 focus:ring-red-100'
              : 'border-gray-200 focus:border-mosai-blue focus:ring-mosai-blue/15'
          }`}
        />
        {errs.message && (
          <p id={'contact-error-message'} className="flex items-center gap-1 text-xs text-red-700 mt-1 font-body">
            <AlertCircle className="w-3 h-3" />{errs.message}
          </p>
        )}
      </div>

      <div className="flex items-start gap-2.5 bg-mosai-blue-light rounded-xl px-4 py-3">
        <AlertCircle className="w-4 h-4 text-mosai-blue mt-0.5 shrink-0" />
        <p className="font-body text-xs text-gray-600 leading-relaxed">
          By submitting this form you consent to MOSAI Schools processing your data to respond to your inquiry. We will not share your information with third parties.
        </p>
      </div>

      <SimpleCaptcha onChange={ok => {
        setCaptchaOk(ok)
        if (ok && errs.captcha) setErrs(prev => ({ ...prev, captcha: '' }))
      }} error={errs.captcha} seed={captchaSeed} />

      <button
        type="submit"
        disabled={loading}
        className={`w-full flex items-center justify-center gap-2 bg-mosai-red hover:bg-mosai-red-dark text-white font-heading font-bold text-base py-4 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98] ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3V0a12 12 0 00-12 12h4z" />
            </svg>
            Sending…
          </>
        ) : (
          <><Send className="w-4 h-4" /> Send Message</>
        )}
      </button>
    </form>
  )
}

const shortcuts = [
  ['Apply for admission', '/admissions#apply'], ['Programs', '/programs'],
  ['School fees', '/admissions#fees'], ['School gallery', '/gallery'],
]

export default function Contact() {
  const { campus, campusInfo } = useCampus()
  const { name, profile, phone, altPhone, email, whatsapp, mapQuery } = campusInfo
  const { hash } = useLocation()
  const booking = hash === '#visit'
  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.gate : NAL.office
  const location = encodeURIComponent(mapQuery)
  const wa = whatsapp.replace(/\D/g, '')
  const heading = 'font-heading text-3xl font-extrabold tracking-tight text-gray-900'
  const icon = 'mt-1 h-5 w-5 shrink-0 text-mosai-red'
  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb="Contact" title="Contact" accentWord={name}
        kicker="School office"
        subtitle="Ask about a class, discuss admissions or arrange a visit. The school office is open Monday to Friday from 8:00 AM to 4:00 PM."
        image={photo.img} imageAlt={photo.alt} position={bunono ? 'center 65%' : 'center'}
      >
        <Link to="/contact#visit" className="page-action"><CalendarDays /> Book a Visit</Link>
        <a href={'tel:' + phone} className="page-action page-action--outline"><Phone /> {phone}</a>
      </PageHeader>
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 sm:px-6 md:py-14 lg:grid-cols-[1.4fr_1fr] lg:gap-14 lg:px-8">
        <section id="visit" className="min-w-0 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-9">
          <h2 className={heading}>{booking ? 'Arrange a school visit' : 'Send a message'}</h2>
          <p className="mb-7 mt-3 text-sm leading-relaxed text-gray-600">
            {booking && 'Tell us which class you’re interested in and when you’d like to visit. '}
            The {name} office will reply within one working day.
          </p>
          <ContactForm />
        </section>
        <aside className="min-w-0">
          <h2 className={heading}>{name} Campus</h2>
          <ul className="mt-6 space-y-5 leading-7 text-gray-700">
            <li className="flex gap-3">
              <MapPin className={icon} />
              <div>{profile.address}<br />{profile.area}, Uganda</div>
            </li>
            <li className="flex gap-3">
              <Clock className={icon} />
              <div>
                <p>Monday to Friday, 8:00 AM to 4:00 PM</p>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">Open during school holidays for admissions. Closed on weekends.</p>
              </div>
            </li>
            <li className="flex flex-wrap items-center gap-x-3">
              <Phone className={icon} />
              <a href={'tel:' + phone} className="font-bold hover:underline">{phone}</a>
              {altPhone && <a href={'tel:' + altPhone} className="font-bold hover:underline">{altPhone}</a>}
            </li>
            <li className="flex gap-3">
              <Mail className={icon} /><a href={'mailto:' + email} className="break-all font-bold hover:underline">{email}</a>
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 font-heading text-sm font-extrabold">
            <a href={'https://wa.me/' + wa} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-mosai-blue shadow-sm hover:underline">
              <MessageCircle size={18} /> WhatsApp
            </a>
            <a href={'https://www.google.com/maps/search/?api=1&query=' + location} target="_blank" rel="noreferrer"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-white hover:underline ${bunono ? 'bg-mosai-red-dark' : 'bg-mosai-blue-dark'}`}>
              Directions <ArrowUpRight size={17} />
            </a>
          </div>
          <iframe key={campus} title={`MOSAI Schools ${name} Campus, ${mapQuery}`}
            className="mt-7 rounded-3xl border border-gray-200 bg-white"
            src={`https://maps.google.com/maps?q=${location}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
            width="100%" height="260" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <CampusLink slug={bunono ? 'nalugala' : 'bunono'} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-mosai-red hover:underline">
            Looking for {bunono ? 'Nalugala' : 'Bunono'} Campus? <ArrowRight size={17} />
          </CampusLink>
        </aside>
      </div>
      <nav aria-label="School information" className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-x-5 px-5 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {shortcuts.map(([label, to]) => (
            <Link key={to} to={to} className="flex min-h-12 items-center gap-2 font-bold text-mosai-blue hover:underline">
              {label} <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      </nav>
    </main>
  )
}
