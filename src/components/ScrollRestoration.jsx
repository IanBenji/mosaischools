import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'

/* New page → start at the top, unless the link names a section (/admissions#fees),
 * in which case scroll to that section once it has rendered. */
export default function ScrollRestoration() {
  const { pathname, hash } = useLocation()
  const { campus } = useCampus()
  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0, behavior: 'instant' }); return }
    let tries = 0
    let timer
    const seek = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) el.scrollIntoView({ block: 'start' })
      else if (tries++ < 120) timer = setTimeout(seek, 50)   // page may still be rendering
      else window.scrollTo(0, 0)
    }
    seek()
    return () => clearTimeout(timer)
  }, [pathname, hash, campus])
  return null
}
