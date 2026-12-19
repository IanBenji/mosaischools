import { schoolDay } from './publication.js'

// ── Dates ────────────────────────────────────────────────────────────────
// Keep calendar dates local so the day is the same in every browser.
export function parseDate(value) {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return date
}

function parseTime(value) {
  if (!value) return null
  const [h, m] = value.split(':').map(Number)
  return { h, m }
}

export function formatDate(date, opts = {}) {
  if (!date) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...opts })
}

export function formatDateShort(date) {
  if (!date) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Midnight today, for comparing an event to "now" without the clock interfering. */
export function startOfToday() {
  return parseDate(schoolDay())
}

// ── Campus filtering ─────────────────────────────────────────────────────
export function forCampus(rows, campus) {
  if (!campus) return rows
  return rows.filter((r) => {
    const c = String(r.campus || '').toLowerCase().trim()
    return !c || c === 'all' || c === 'both' || c === campus
  })
}

// ── Datasets ─────────────────────────────────────────────────────────────

const CATEGORY_COLOURS = {
  'academic calendar': '#FF8A6B',
  academics:           '#FF8A6B',
  admissions:          '#6EC6F2',
  fees:                '#9B7EDE',
  events:              '#FFC93C',
  languages:           '#5FBB6E',
  sport:               '#5FBB6E',
  general:             '#6EC6F2',
}
const FALLBACK_COLOURS = ['#FF8A6B', '#FFC93C', '#5FBB6E', '#6EC6F2', '#9B7EDE']

export function colourFor(category, index = 0) {
  return CATEGORY_COLOURS[String(category || '').toLowerCase().trim()]
      || FALLBACK_COLOURS[index % FALLBACK_COLOURS.length]
}

export const normalise = {
  announcements(row) {
    const date = parseDate(row.date)
    return { ...row, date, dateText: formatDateShort(date), expires: parseDate(row.expires),
      category: row.category || 'General', pinned: !!row.pinned }
  },
  events(row) {
    return { ...row, type: row.type || 'Event', start: parseDate(row.start),
      end: parseDate(row.end || row.start), time: parseTime(row.time), endTime: null }
  },
  documents(row) {
    return { ...row, updated: parseDate(row.updated), fileType: row.filetype, summary: row.description }
  },
}

export function duration(from, to) {
  return 1 + Math.round((Date.parse(to) - Date.parse(from)) / 86400000)
}

export function termEvents(term) {
  const { title, campus, id, start, end, holidayStart, holidayEnd, provisional } = term
  const name = title + ' ' + start.slice(0, 4)
  const details = provisional ? 'Provisional school calendar. Please confirm with the office.' : ''
  const rows = [
    { id: id + '-start', title: name + ' opens', type: 'Term', start, details, campus },
    { id: id + '-end', title: name + ' closes', type: 'Term', start: end, details, campus },
  ]
  if (holidayStart) rows.push({ id: id + '-holiday', title: title + ' holiday', start: holidayStart, end: holidayEnd, campus, details, type: 'Holiday' })
  return rows
}

// ── Shared shaping ───────────────────────────────────────────────────────
// Both campus designs render the same records in different furniture, so the
// filtering and ordering rules live here rather than in six page files.

/** Announcements for a campus: expired ones dropped, pinned first, newest first. */
export function visibleAnnouncements(rows, campus) {
  const today = startOfToday()
  return forCampus(rows, campus)
    .filter(a => !a.expires || a.expires >= today)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      if (!a.date && !b.date) return 0
      if (!a.date) return 1                 // undated ("Ongoing") sits below dated news
      if (!b.date) return -1
      return b.date - a.date
    })
}

/** Distinct categories present in a set of announcements, for filter chips. */
export function announcementCategories(rows) {
  return [...new Set(rows.map(a => a.category).filter(Boolean))]
}

/** Ticker lines: the school's own short lines first, then the standing facts. */
export function tickerLines(rows, campus, homepage) {
  const notices = visibleAnnouncements(rows, campus)
    .map(a => a.ticker || a.title)
    .filter(Boolean)
  return [...new Set([...homepage.map(item => item.title), ...notices])]
}

/** Events still to come, soonest first. An event spanning days counts until it ends. */
export function upcomingEvents(rows, campus) {
  const today = startOfToday()
  return forCampus(rows, campus)
    .filter(e => e.start && (e.end || e.start) >= today)
    .sort((a, b) => a.start - b.start)
}

/** Groups events by calendar month, preserving order. */
export function groupEventsByMonth(events) {
  const groups = []
  for (const e of events) {
    const label = e.start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.events.push(e)
    else groups.push({ label, events: [e] })
  }
  return groups
}

/** A human phrase for when an event happens — "25 May" or "25–29 May 2026, 9:00 AM". */
export function eventWhen(event) {
  if (!event.start) return ''
  const sameDay = !event.end || event.end.getTime() === event.start.getTime()
  const range = sameDay
    ? formatDate(event.start)
    : `${event.start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} to ${formatDate(event.end)}`
  if (!event.time) return range
  const t = new Date(2000, 0, 1, event.time.h, event.time.m)
    .toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
  return `${range}, ${t}`
}

/* Category order for the Downloads page — the sequence a parent actually needs
 * things in, rather than alphabetical. Anything unlisted follows, A–Z. */
export const DOC_CATEGORY_ORDER = [
  'Admissions', 'Fees', 'Requirements', 'Uniform', 'Academics',
  'Calendar', 'Forms', 'Policies', 'Newsletters', 'General',
]

/** Documents for a campus, grouped into ordered categories. */
export function groupDocuments(rows, campus) {
  const groups = new Map()
  for (const doc of forCampus(rows, campus)) {
    const key = doc.category || 'General'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(doc)
  }
  const rank = (name) => {
    const i = DOC_CATEGORY_ORDER.findIndex(c => c.toLowerCase() === name.toLowerCase())
    return i === -1 ? DOC_CATEGORY_ORDER.length : i
  }
  return [...groups.entries()]
    .map(([category, docs]) => ({ category, docs }))
    .sort((a, b) => rank(a.category) - rank(b.category) || a.category.localeCompare(b.category))
}

export function formDocuments(rows, campus) {
  // Whole word only, or "Uniform" would count as a form.
  return forCampus(rows, campus).filter(d => /\bforms?\b/i.test(d.category || ''))
}
