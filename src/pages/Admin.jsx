import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, KeyRound, Smartphone, UserRound, ShieldCheck } from 'lucide-react'
import { office } from '../lib/office'
import Photo from '../components/Photo'
import crest from '../assets/mosailogo-removebg-preview.png'
import campusPhoto from '../assets/TON_8855.webp'
import './office.css'

const Workspace = lazy(() => import('./OfficeWorkspace'))

function SignIn({ onSuccess, message }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setBusy(true)
    setError('')
    try {
      await office('login', {
        username: fields.get('username').trim(),
        accessKey: fields.get('accessKey').trim(),
        code: fields.get('code').trim(),
      })
      onSuccess(await office('session'))
    } catch (err) {
      form.elements.code.value = ''
      setError(err.reason ? err.message : 'Sign-in could not finish. Check your connection and try again.')
    } finally { setBusy(false) }
  }

  return (
    <main className="office office-login">
      <div className="office-login__card">
        <div className="office-login__photo">
          <Photo src={campusPhoto} alt="" fetchPriority="high" sizes="(min-width: 900px) 480px, 1px" />
          <div><span className="office-kicker">MOSAI Schools</span>
            <p>Brains of<br />Character<span>.</span></p>
          </div>
        </div>
        <div className="office-login__body">
          <a href="/" className="office-back"><ArrowLeft size={16} /> School website</a>
          <div className="office-brand">
            <Photo src={crest} alt="" loading="eager" />
            <div>MOSAI Schools<small>School office</small></div>
          </div>
          <h1>Staff sign in</h1>
          <p className="office-muted">Use your school credentials and the current code from your authenticator app.</p>
          <form onSubmit={submit} method="post">
            <label htmlFor="office-user">Username</label>
            <div className="office-input">
              <UserRound size={19} />
              <input id="office-user" name="username" autoComplete="username" required minLength={3} maxLength={40}
                autoCapitalize="none" spellCheck="false" placeholder="Your username" />
            </div>
            <label htmlFor="office-key">Access key</label>
            <div className="office-input">
              <KeyRound size={19} />
              <input id="office-key" name="accessKey" type="password" autoComplete="current-password"
                required maxLength={64} placeholder="Your private key" />
            </div>
            <label htmlFor="office-code">Authenticator code</label>
            <div className="office-input">
              <Smartphone size={19} />
              <input id="office-code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
                required maxLength={6} placeholder="6 digits" />
            </div>
            {(error || message) && <p role="alert" className="office-error">{error || message}</p>}
            <button disabled={busy} className="office-btn office-btn--main">
              {busy ? 'Signing in…' : 'Sign in'} <ArrowRight className="ml-auto" size={18} />
            </button>
          </form>
          <p className="office-lock"><ShieldCheck size={17} /> Authorized school staff only</p>
        </div>
      </div>
    </main>
  )
}

const loading = <div className="office grid min-h-screen place-items-center" role="status">Opening the school office…</div>

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let current = true
    office('session').then(value => { if (current) setSession(value) }).catch(err => {
      if (!current) return
      setSession(null)
      if (err.reason !== 'session') setMessage(err.reason ? err.message : 'Could not connect to the school office.')
    })
    return () => { current = false }
  }, [])

  useEffect(() => {
    if (!session) return
    const expire = () => {
      setMessage('Your session has ended. Sign in again to continue.')
      setSession(null)
    }
    const timer = setTimeout(expire, Math.max(0, session.expires - Date.now()))
    const onShow = e => { if (e.persisted) window.location.reload() }
    const onFocus = () => {
      if (Date.now() >= session.expires) expire()
    }
    const onStorage = e => { if (e.key === 'mosai.office.logout') expire() }
    window.addEventListener('pageshow', onShow)
    window.addEventListener('focus', onFocus)
    window.addEventListener('storage', onStorage)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pageshow', onShow)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('storage', onStorage)
    }
  }, [session])

  async function command(action, data) {
    try {
      const result = await office(action, data)
      if (action === 'logout') {
        setSession(null)
        try { localStorage.setItem('mosai.office.logout', String(Date.now())) } catch { /* storage is optional */ }
      } else setSession(result)
    } catch (err) {
      if (['session', 'configuration'].includes(err.reason)) { setSession(null); setMessage(err.message) }
      throw err
    }
  }

  if (session === undefined) return loading
  if (!session) return <SignIn message={message} onSuccess={value => { setMessage(''); setSession(value) }} />
  return <Suspense fallback={loading}><Workspace session={session} command={command} /></Suspense>
}
