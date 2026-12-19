import { createContext, useContext, useSyncExternalStore } from 'react'
import { useCampus } from '../context/CampusContext'
import { forCampus, normalise, termEvents } from '../lib/schoolData'
import { schoolDay, publicationState } from '../lib/publication'
import seed from '../content/officeSeed.json'

// The build renders initial public content. Once the Worker is active, an empty
// list is authoritative, including when the last item has been archived.
const embedded = !import.meta.env.SSR && document.getElementById('school-data')
const initial = import.meta.env.SSR ? seed.map(row => ({ ...row, published: true }))
  .filter(row => publicationState(row) === 'Published') : embedded ? JSON.parse(embedded.textContent) : []
let state = { items: initial, loading: !import.meta.env.SSR && !embedded, error: null }
// Each server render receives its own published snapshot. Never mutate server state.
export const PublishedContent = createContext(null)
const subscribers = new Set()
let timer
let pending
let lastRefresh = embedded ? Date.now() : 0
const snapshot = () => state
function update(value) {
  state = value
  subscribers.forEach(notify => notify())
}

export function refreshContent() {
  if (pending) return pending
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  pending = fetch('/api/updates', { credentials: 'omit', cache: 'no-store', signal: controller.signal })
    .then(async res => {
      if (!res.ok) throw new Error('Content unavailable')
      const { items } = await res.json()
      if (!Array.isArray(items)) throw new Error('Missing content')
      lastRefresh = Date.now()
      update({ items, loading: false, error: null })
    })
    .catch(error => update({ ...state, loading: false, error }))
    .finally(() => { clearTimeout(timeout); pending = null })
  return pending
}

function tick() {
  clearTimeout(timer)
  const before = schoolDay()
  const untilMidnight = 86400000 - (Date.now() + 10800000) % 86400000
  timer = setTimeout(() => {
    // Even an offline tab must stop showing an expired item.
    const items = state.items.filter(item => publicationState({ ...item, published: true }, schoolDay()) === 'Published')
    if (before !== schoolDay() || items.length !== state.items.length) update({ ...state, items })
    if (!document.hidden) refreshContent()
    tick()
  }, Math.min(60000, untilMidnight + 50))
}

function restorePage(event) {
  if (event.persisted) refreshContent()
}

function subscribe(notify) {
  if (!subscribers.size) {
    if (Date.now() - lastRefresh > 30000) refreshContent()
    window.addEventListener('focus', refreshContent)
    window.addEventListener('pageshow', restorePage)
    tick()
  }
  subscribers.add(notify)
  return () => {
    subscribers.delete(notify)
    if (!subscribers.size) {
      clearTimeout(timer)
      window.removeEventListener('focus', refreshContent)
      window.removeEventListener('pageshow', restorePage)
    }
  }
}

export default function useContent(kind, allCampuses = false) {
  const { campus } = useCampus()
  const published = useContext(PublishedContent)
  const fallback = useSyncExternalStore(subscribe, snapshot, snapshot)
  const { items, loading, error } = published || fallback
  const list = name => forCampus(items.filter(i => i.kind === name)
    .map(i => ({ ...i.fields, id: i.id })), allCampuses ? null : campus)
  const terms = kind === 'events' || kind === 'terms' ? list('terms').sort((a,b) => a.start.localeCompare(b.start)) : []
  const data = kind === 'events' ? [...list('events'), ...terms.flatMap(termEvents)] : list(kind)
  const rows = normalise[kind] ? data.map(row => normalise[kind](row, row.id)) : data
  return { rows, terms, loading, error }
}
