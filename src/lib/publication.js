// All campus clocks use East Africa Time (UTC+3) irrespective of the visitor's timezone.
export const schoolDay = (now = Date.now()) => new Date(now + 10800000).toISOString().slice(0, 10)

export function lastDay(kind, fields) {
  const automatic = kind === 'events' ? fields.end || fields.start
    : kind === 'terms' ? fields.holidayEnd || fields.end : ''
  return [fields.expires, automatic].filter(Boolean).sort()[0] || ''
}

export function publicationState(item, day = schoolDay()) {
  if (item.fields.archived) return 'Archived'
  if (!item.published) return 'Draft'
  const until = lastDay(item.kind, item.fields)
  if (until && until < day) return 'Archived'
  if (item.fields.publishOn && item.fields.publishOn > day) return 'Scheduled'
  return 'Published'
}

export function slugFor(title) {
  return title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').slice(0, 90).replace(/^-|-$/g, '')
}
