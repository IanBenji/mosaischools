import { useEffect, useState } from 'react'

// Keep the outgoing photo for the full crossfade and warm the next one after first paint.
export default function useSlideWindow(current, count) {
  const [previous, setPrevious] = useState(current)
  const [next, setNext] = useState(null)
  useEffect(() => {
    const timer = setTimeout(() => {
      setPrevious(current)
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setNext((current + 1) % count)
    }, 2000)
    return () => clearTimeout(timer)
  }, [current, count])
  return i => i === current || i === next || i === previous
}