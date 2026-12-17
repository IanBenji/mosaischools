import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'

export const photos = { gate: NAL.gate, front: BUN.front, slides: BUN.slides, dorm: NAL.dormRoom, garden: NAL.gardenLesson }
export function validArticle(a) {
  return a && ['headline','author','slug','category','date','description','seoTitle','image'].every(k => typeof a[k] === 'string' && a[k].trim())
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) && Object.hasOwn(photos, a.image)
    && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && Number.isFinite(Date.parse(a.date))
    && new Date(a.date).toISOString().startsWith(a.date)
    && Array.isArray(a.sections) && a.sections.length && a.sections.every(s => Array.isArray(s) && s.length === 2 && s.every(t => typeof t === 'string' && t.trim()))
    && Array.isArray(a.links) && a.links.every(l => /^\/[a-z0-9/-]+$/.test(l) && !l.includes('//'))
}
const files = import.meta.glob('../content/articles/*.json', { eager: true, import: 'default' })
export const articles = {}
for (const [file, a] of Object.entries(files)) {
  if (!validArticle(a) || !file.endsWith('/' + a.slug + '.json')) throw new Error('Check article fields and filename in ' + file)
  articles['/news/' + a.slug] = { ...a, title: a.seoTitle, crumb: a.headline, photo: photos[a.image] }
}