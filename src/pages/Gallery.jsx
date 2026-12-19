import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Camera, ChevronDown, Images, MapPin, Plus, ZoomIn } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import { CAMPUSES } from '../lib/campus'
import { galleryPhotos } from '../lib/gallery'
import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'
import graduation from '../assets/TON_8855.webp'
import PageHeader from '../components/PageHeader'
import CampusLink from '../components/CampusLink'
import Photo from '../components/Photo'
import Lightbox from '../components/Lightbox'

const pageSize = 13
const tours = {
  nalugala: [NAL.compound, NAL.classMotto, NAL.dormBlue, NAL.farmSign],
  bunono: [BUN.front, BUN.verandas, BUN.climbing, BUN.houses],
}

function CampusTour({ slug }) {
  const info = CAMPUSES[slug]
  const photos = tours[slug]
  const [index, setIndex] = useState(null)
  return (
    <div className="min-w-0">
      <div className="grid grid-cols-3 gap-2 overflow-hidden rounded-3xl">
        {photos.map((photo, i) => (
          <button key={photo.img} type="button" aria-label={'View ' + photo.cap + ' at ' + info.name} onClick={() => setIndex(i)}
            className={`group relative overflow-hidden bg-gray-100 ${i === 0 ? 'col-span-3 aspect-[2.3]' : 'aspect-[1.7]'}`}>
            <Photo src={photo.img} alt={photo.alt} sizes={i ? '(min-width: 768px) 16vw, 30vw' : undefined}
              className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105" />
            <span className="absolute inset-0 grid place-items-center bg-black/25 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"><ZoomIn /></span>
          </button>
        ))}
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-mosai-red">{info.tagline}</p>
      <h3 className="mt-2 font-heading text-2xl font-extrabold text-gray-900">
        <CampusLink slug={slug} className="inline-flex items-center gap-2 hover:underline">{info.name} Campus <ArrowRight size={19} /></CampusLink>
      </h3>
      <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-gray-600"><MapPin size={17} className="mt-0.5 shrink-0" /> {info.profile.address}</p>
      <Lightbox photos={photos} index={index} setIndex={setIndex} />
    </div>
  )
}

function Album({ campus }) {
  const [selected, setSelected] = useState(campus)
  const [category, setCategory] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const [index, setIndex] = useState(null)
  const subset = galleryPhotos.filter(item => !selected || item.campus === CAMPUSES[selected].name + ' Campus')
  const categories = [...new Set(subset.map(item => item.cat))]
  const filtered = subset.filter(item => !category || item.cat === category)
  const bunono = campus === 'bunono'

  return (
    <section id="photos" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Photo albums</h2>
        <p role="status" className="flex items-center gap-2 text-sm font-bold text-gray-600"><Camera size={17} /> {filtered.length} photos</p>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by campus">
          {['', ...Object.keys(CAMPUSES)].map(slug => (
            <button key={slug} type="button" aria-pressed={slug === selected}
              onClick={() => { setSelected(slug); setCategory(''); setLimit(pageSize) }}
              className={`min-h-11 rounded-full px-4 font-heading text-sm font-extrabold sm:px-6 ${slug === selected
                ? (bunono ? 'bg-mosai-red text-white' : 'bg-mosai-blue-dark text-white')
                : 'border border-gray-200 bg-white text-gray-700 hover:border-gray-400'}`}>
              {slug ? CAMPUSES[slug].name : 'All'}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:w-56">
          <span className="sr-only">Filter by activity</span>
          <select value={category} onChange={e => { setCategory(e.target.value); setLimit(pageSize) }}
            className="min-h-11 w-full appearance-none rounded-2xl border border-gray-200 bg-white px-4 pr-10 font-heading font-bold text-gray-800">
            <option value="">All activities</option>
            {categories.map(cat => <option key={cat}>{cat}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-3 text-gray-600" size={19} />
        </label>
      </div>
      <div className="grid auto-rows-[clamp(8rem,36vw,14rem)] grid-cols-2 gap-2 sm:auto-rows-[clamp(10rem,22vw,15rem)] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[clamp(11rem,16vw,14rem)] lg:grid-cols-4">
        {filtered.slice(0, limit).map((photo, i) => {
          const featured = i === 0 && filtered.length > 2
          return (
            <button key={photo.img} type="button" onClick={() => setIndex(i)}
              aria-label={`View photo ${i + 1}, ${photo.cap}, ${photo.campus}`}
              className={`group relative isolate overflow-hidden rounded-2xl bg-gray-200 text-left sm:rounded-3xl ${featured ? 'col-span-2 sm:row-span-2' : ''}`}>
              <Photo src={photo.img} alt={photo.alt || photo.cap}
                sizes={featured ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
              <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                <ZoomIn size={18} />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-3 pt-10 text-white sm:p-5 sm:pt-16">
                {!selected && <span className="block text-[11px] font-bold text-crayon-sun">{photo.campus}</span>}
                <span className={`block font-heading font-extrabold leading-tight ${featured ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'}`}>{photo.cap}</span>
              </span>
            </button>
          )
        })}
      </div>
      {filtered.length > limit && (
        <button type="button" onClick={() => setLimit(n => n + 12)}
          className="mx-auto mt-8 flex min-h-12 items-center gap-2 rounded-full border border-gray-200 bg-white px-6 font-heading font-extrabold text-mosai-blue hover:shadow-md">
          <Plus size={18} /> Show more photos
        </button>
      )}
      <Lightbox photos={filtered} index={index} setIndex={setIndex} />
    </section>
  )
}

export default function Gallery() {
  const { campus, campusInfo } = useCampus()
  const bunono = campus === 'bunono'
  const cover = bunono ? BUN.exercise : { img: graduation, alt: 'MOSAI pupils celebrating graduation day' }
  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader crumb="Gallery" title="Life at" accentWord={campusInfo.name}
        kicker="Photo gallery" image={cover.img} imageAlt={cover.alt} position="center 40%"
        subtitle={bunono
          ? 'See morning assembly, swimming lessons and playtime in Bunono. Browse both campuses in the albums below.'
          : 'From the school garden to graduation day, explore the places and celebrations our learners share.'}>
        <a className="page-action" href="#photos"><Images /> Browse photos</a>
        <a className="page-action page-action--outline" href="#tours">Campus tours</a>
      </PageHeader>
      <Album key={campus} campus={campus} />
      <section className="bg-white" id="tours">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Campus tours</h2>
            <div className="flex flex-wrap gap-4 text-sm font-bold">
              <Link to="/contact#visit" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mosai-red px-5 text-white hover:bg-mosai-red-dark">
                Book a Visit <ArrowRight size={17} />
              </Link>
              <Link to="/admissions#apply" className="inline-flex min-h-11 items-center text-mosai-blue hover:underline">Apply Now</Link>
            </div>
          </div>
          <div className="grid gap-10 md:grid-cols-2">
            <CampusTour slug="nalugala" />
            <CampusTour slug="bunono" />
          </div>
        </div>
      </section>
    </main>
  )
}
