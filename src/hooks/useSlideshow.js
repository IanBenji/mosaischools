import { useEffect, useState } from 'react'

export default function useSlideshow(count, ms = 6000) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    if (count < 2 || paused) return
    const timer = setTimeout(() => setIndex((index + 1) % count), ms)
    return () => clearTimeout(timer)
  }, [index, count, ms, paused])

  function go(i) {
    setIndex((i + count) % count)
    setPaused(true)
  }

  return [index, go, paused, () => setPaused(value => !value)]
}
