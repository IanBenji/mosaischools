import { lazy, Suspense, useEffect, useState } from 'react'
import { startAuthentication, startRegistration } from '@simplewebauthn/browser'
import { ArrowLeft, ArrowRight, Fingerprint, KeyRound, UserRound, ShieldCheck } from 'lucide-react'
import { office } from '../lib/office'
import Photo from '../components/Photo'
import crest from '../assets/mosailogo-removebg-preview.png'
import campusPhoto from '../assets/TON_8855.webp'
import './office.css'

const Workspace = lazy(() => import('./OfficeWorkspace'))

function SignIn({ onSuccess, message }) {
  const [setup, setSetup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [username, setUsername] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    if (!window.isSecureContext || !window.PublicKeyCredential) {
      setError('Use an up-to-date browser on the secure school website to sign in with a passkey.')
      return
    }
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { options } = await office('begin', {
        username, ...(setup && { invite: form.get('invite').trim() }),
      })
      const response = setup
        ? await startRegistration({ optionsJSON: options })
        : await startAuthentication({ optionsJSON: options })
      await office('finish', { response })
      // Confirm that the browser accepted the secure cookie before showing any tools.
      onSuccess(await office('session'))
    } catch (err) {
      setError(err.reason ? err.message : err.name === 'NotAllowedError'
        ? 'Sign-in was cancelled or no matching passkey was available. Please try again.'
        : 'Sign-in could not finish. Check that this browser supports passkeys and accepts cookies.')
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
          <h1>{setup ? 'Set up your passkey' : 'Staff sign in'}</h1>
          <p className="office-muted">{setup
            ? 'Enter the username and private setup code supplied by the site owner. Your device will help you create a passkey.'
            : 'Enter your username, then confirm with your fingerprint, face, device PIN or security key.'}</p>
          <form onSubmit={submit}>
            <label htmlFor="office-user">Username</label>
            <div className="office-input">
              <UserRound size={19} />
              <input autoComplete="username" name="username" id="office-user" required minLength={3} maxLength={40}
                autoCapitalize="none" spellCheck="false" placeholder="Your username"
                value={username} onChange={e => setUsername(e.target.value)} />
            </div>
            {setup && <>
              <label htmlFor="office-invite">One-time setup code</label>
              <div className="office-input">
                <KeyRound size={19} />
                <input type="password" name="invite" id="office-invite" autoComplete="off" required
                  placeholder="Paste your private code" maxLength={64} />
              </div>
            </>}
            {(error || message) && <p role="alert" className="office-error">{error || message}</p>}
            <button disabled={busy} className="office-btn office-btn--main">
              <Fingerprint size={21} /> {busy ? 'Waiting for device…' : setup ? 'Create passkey' : 'Sign in with passkey'}
              <ArrowRight className="ml-auto" size={18} />
            </button>
          </form>
          <button type="button" disabled={busy} onClick={() => { setError(''); setSetup(!setup) }} className="office-text">
            {setup ? 'Back to sign in' : 'First time here? Set up a passkey'}
          </button>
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
