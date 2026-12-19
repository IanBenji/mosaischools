import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'

export const photos = { gate: NAL.gate, front: BUN.front, slides: BUN.slides, dorm: NAL.dormRoom, garden: NAL.gardenLesson }
export function articlePage(a) {
  if (!a) return null
  return { ...a, headline: a.title, title: a.seoTitle || a.title + ' | MOSAI Schools', crumb: a.title,
    photo: a.cover ? { img: a.cover, alt: a.title } : photos[a.image] }
}
