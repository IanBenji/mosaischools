import { PAGES } from './seo'

const id = import.meta.env.VITE_GA_MEASUREMENT_ID
let session
// Never attach a tag manager or automatic form listeners to pages with child data.
// A per-tab ID is discarded on reload. Only known paths and fixed event fields leave the page.
export function trackEvent(name, { campus } = {}) {
  if (!id || typeof window === 'undefined' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  const path = location.pathname
  if (!Object.hasOwn(PAGES, path)) return
  if (!window.crypto?.randomUUID) return
  session ??= { client: crypto.randomUUID(), start: Math.floor(Date.now() / 1000) }
  fetch('/api/metrics', {
    method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...session, name, path, campus }),
  }).catch(() => {})
}