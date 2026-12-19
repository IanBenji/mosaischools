import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import Photo from './Photo'
import Tooltip from './Tooltip'

export default function Lightbox({ photos, index, setIndex }) {
  if (!photos[index]) return null
  return createPortal(
    <PhotoViewer photos={photos} index={index} setIndex={setIndex} />,
    document.body,
  )
}

const control = 'grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/25'

function PhotoViewer({ photos, index, setIndex }) {
  const dialog = useRef(null)
  const origin = useRef(null)
  const photo = photos[index]
  const caption = photo.cap || photo.caption
  const count = photos.length

  useEffect(() => {
    const el = dialog.current
    const trigger = document.activeElement
    if (el.showModal) el.showModal()
    else {
      el.setAttribute('open', '')
      el.querySelector('button').focus()
    }
    return () => {
      el.close?.()
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  function move(delta) {
    setIndex(i => (i + delta + count) % count)
  }

  function handleKey(event) {
    if (event.key === 'Escape') setIndex(null)
    else if (event.key === 'ArrowLeft') move(-1)
    else if (event.key === 'ArrowRight') move(1)
    else return
    event.preventDefault()
  }

  function startSwipe(event) {
    origin.current = event.touches.length === 1 ? event.touches[0] : null
  }
  function finishSwipe(event) {
    if (!origin.current || !event.changedTouches.length) return
    const dx = event.changedTouches[0].clientX - origin.current.clientX
    const dy = event.changedTouches[0].clientY - origin.current.clientY
    origin.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }

  return (
    <dialog ref={dialog} aria-label="Photo viewer" aria-modal="true" className="school-viewer"
      onKeyDown={handleKey} onCancel={() => setIndex(null)}
      onClick={event => { if (event.target === event.currentTarget) setIndex(null) }}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-white/90" role="status">
          {photo.campus && <span>{photo.campus} · </span>}
          {index + 1} of {count}
        </p>
        <Tooltip text="Close photo (Esc)">
          <button type="button" className={control} onClick={() => setIndex(null)} aria-label="Close photo"><X /></button>
        </Tooltip>
      </div>
      <div className="flex min-h-0 items-center justify-center"
        onClick={event => { if (event.target === event.currentTarget) setIndex(null) }}
        onTouchStart={startSwipe} onTouchEnd={finishSwipe} onTouchCancel={() => { origin.current = null }}>
        <Photo key={photo.img || photo.src} src={photo.img || photo.src} alt={photo.alt || caption || ''}
          sizes="100vw" loading="eager" decoding="async" className="max-h-full w-auto max-w-full rounded-xl object-contain" />
      </div>
      <div className="flex items-center justify-between gap-3">
        {count > 1 && (
          <Tooltip text="Previous photo (←)">
            <button type="button" className={control} onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft /></button>
          </Tooltip>
        )}
        <p className="mx-auto text-center font-heading text-base font-bold text-white sm:text-xl" aria-live="polite">{caption}</p>
        {count > 1 && (
          <Tooltip text="Next photo (→)">
            <button type="button" className={control} onClick={() => move(1)} aria-label="Next photo"><ChevronRight /></button>
          </Tooltip>
        )}
      </div>
    </dialog>
  )
}
