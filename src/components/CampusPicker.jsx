import { useEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { CAMPUSES, pickerRecentlyDismissed, rememberPickerDismissed } from '../lib/campus'
import { useCampus } from '../context/CampusContext'

// A first-visit suggestion. Scrolling past it must never require a choice.
export default function CampusPicker() {
  const { campus, chosen, chooseCampus } = useCampus()
  const [open, setOpen] = useState(false)
  const panel = useRef(null)

  function dismiss() {
    rememberPickerDismissed()
    setOpen(false)
  }

  useEffect(() => {
    if (chosen || pickerRecentlyDismissed()) return

    function onScroll() {
      if (window.scrollY <= 480 || window.location.hash) return
      window.removeEventListener('scroll', onScroll)
      setOpen(true)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [chosen])

  useEffect(() => {
    if (!open || chosen) return
    const start = window.scrollY
    function onScroll() {
      if (Math.abs(window.scrollY - start) > window.innerHeight / 2 &&
          !panel.current?.contains(document.activeElement)) setOpen(false)
    }
    function onPointerDown(event) {
      if (!panel.current?.contains(event.target)) setOpen(false)
    }
    function onKey(event) {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, chosen])

  if (!open || chosen) return null

  return (
    <aside ref={panel} aria-label="Choose a campus"
      className="fixed inset-x-3 top-[4.75rem] z-40 mx-auto max-w-sm rounded-xl border border-gray-200 bg-white p-3 text-mosai-blue-dark shadow-xl">
      <div className="flex items-center justify-between pl-2">
        <p className="font-heading font-bold">Which campus are you visiting?</p>
        <button type="button" onClick={dismiss} aria-label="Maybe later"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-gray-100">
          <X size={18} />
        </button>
      </div>
      <div className="mt-1 grid grid-cols-2 gap-2">
        {Object.entries(CAMPUSES).map(([slug, info]) => (
          <button key={slug} type="button" aria-pressed={campus === slug}
            onClick={() => { setOpen(false); chooseCampus(slug) }}
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-mosai-blue-light text-sm font-bold hover:bg-mosai-blue hover:text-white">
            {campus === slug && <Check size={16} />}
            {info.name}
          </button>
        ))}
      </div>
    </aside>
  )
}
