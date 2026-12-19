import Tooltip from './Tooltip'
import { useState, useEffect } from 'react'
import { ChevronUp } from 'lucide-react'

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <Tooltip text="Back to top">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}
        aria-label="Scroll back to top"
        className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40 ring-1 ring-white/30 w-11 h-11 bg-mosai-blue-dark hover:bg-mosai-blue text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
      >
        <ChevronUp className="w-5 h-5" />
      </button>
    </Tooltip>
  )
}
