import { lastDay, slugFor } from '../src/lib/publication.js'

const fields = {
  announcements: { body: 2000, category: 45, link: 500, ticker: 120 },
  events: { start: 10, end: 10, time: 5, location: 140, details: 1200, type: 45 },
  terms: { start: 10, end: 10, holidayStart: 10, holidayEnd: 10 },
  documents: {},
  homepage: {},
  scholarships: { body: 1800 },
  articles: { category: 45, description: 420, author: 75, image: 40 },
}

function validDate(value) {
  return /^20\d\d-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().startsWith(value)
}

function publicUrl(value) {
  if (/[\\\s\p{Cc}]/u.test(value)) return false
  if (/^\/(?!\/)/.test(value)) return !/^\/(admin|api)(?:[/?#]|$)/i.test(value)
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch { return false }
}

const clean = (v, max) => typeof v === 'string' && v.length <= max && !/\p{Cc}/u.test(v.replace(/[\t\n\r]/g, ''))

export function validateUpdate(kind, input, day, prior = {}, file = null) {
  if (!Object.hasOwn(fields, kind) || !input || typeof input !== 'object') return null
  const data = {}
  const schedule = kind === 'documents' ? {} : { campus: 12, publishOn: 10, expires: 10 }
  for (const [key, max] of Object.entries({ title: 120, ...schedule, ...fields[kind] })) {
    const v = input[key] ?? ''
    if (!clean(v, max)) return null
    data[key] = v.trim()
  }
  if (!data.title) return null
  if (kind === 'documents') {
    if (!file && !prior.url) return null
    return {
      title: data.title, campus: 'both', category: prior.category || 'Forms',
      description: file ? '' : (prior.description || ''), updated: day,
      url: file?.url || prior.url, filetype: file?.extension.toUpperCase() || prior.filetype,
      size: file ? Math.ceil(file.bytes.length / 1024) + ' KB' : prior.size,
    }
  }
  if (!['both', 'nalugala', 'bunono'].includes(data.campus)) return null
  for (const k of ['publishOn', 'expires', 'start', 'end', 'holidayStart', 'holidayEnd']) {
    if (data[k] && !validDate(data[k])) return null
  }
  const until = lastDay(kind, data)
  if (until && data.publishOn > until) return null
  if (kind === 'announcements') {
    if (!data.body || (data.link && !publicUrl(data.link))) return null
    data.pinned = input.pinned === true
    data.date = data.publishOn || (prior.date && prior.date <= day ? prior.date : day)
  } else if (kind === 'events' || kind === 'terms') {
    if (!data.start || (data.end && data.start > data.end)) return null
    if (data.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)) return null
    if (kind === 'terms') {
      if (!data.end || !!data.holidayStart !== !!data.holidayEnd) return null
      if (data.holidayStart && (data.holidayStart <= data.end || data.holidayEnd < data.holidayStart)) return null
      data.provisional = input.provisional === true
    }
  } else if (kind === 'scholarships') {
    if (!data.body || !Array.isArray(input.eligibility) || !input.eligibility.length || input.eligibility.length > 12) return null
    if (!input.eligibility.every(x => clean(x?.title, 100) && x.title.trim() && clean(x.text, 800) && x.text.trim())) return null
    data.eligibility = input.eligibility.map(({ title, text }, index) =>
      ({ title: title.trim(), text: text.trim(), icon: prior.eligibility?.[index]?.icon || 'GraduationCap' }))
  } else if (kind === 'articles') {
    if (!data.description || !Array.isArray(input.sections) || !input.sections.length || input.sections.length > 15) return null
    if (!input.sections.every(s => Array.isArray(s) && s.length === 2 && clean(s[0], 120) && clean(s[1], 4000) && s[1].trim())) return null
    data.sections = input.sections.map(([heading, body]) => [heading.trim(), body.trim()])
    data.slug = prior.slug || slugFor(data.title)
    if (!data.slug) return null
    data.category ||= 'School news'
    data.date = data.publishOn || (prior.date && prior.date <= day ? prior.date : day)
    data.author ||= 'MOSAI Schools'
    data.links = prior.links || ['/admissions', '/contact']
    data.image = ['gate','front','slides','garden','dorm'].includes(data.image) ? data.image : 'front'
    data.cover = file?.url || prior.cover || ''
  }
  return data
}
