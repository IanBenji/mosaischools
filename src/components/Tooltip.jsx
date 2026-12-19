import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Adds a hint without wrapping the control in a layout element. Touch users
// still get the original one-tap action and the control's own accessible name.
export default function Tooltip({ children, text }) {
  const id = useId()
  const timer = useRef()
  const [position, setPosition] = useState(null)

  function close() {
    clearTimeout(timer.current)
    setPosition(null)
  }

  function show(target, delay = 0) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (!target.isConnected || target.getAttribute('aria-expanded') === 'true') return
      const rect = target.getBoundingClientRect()
      const width = Math.min(232, window.innerWidth - 24)
      const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12))
      const above = rect.top > 86
      setPosition({
        container: target.closest('dialog') || document.body,
        style: { width, left, ...(above ? { bottom: window.innerHeight - rect.top } : { top: rect.bottom }) },
      })
    }, delay)
  }

  useEffect(() => {
    if (!position) return
    function escape(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [position])
  useEffect(() => () => clearTimeout(timer.current), [])

  function leave() {
    clearTimeout(timer.current)
    timer.current = setTimeout(close, 120)
  }

  const Control = children.type
  const props = children.props
  return (
    <>
      <Control
        {...props}
        aria-describedby={position ? id : props['aria-describedby']}
        onPointerEnter={event => {
          props.onPointerEnter?.(event)
          if (event.pointerType === 'mouse') show(event.currentTarget, 350)
        }}
        onPointerLeave={event => { props.onPointerLeave?.(event); leave() }}
        onFocus={event => {
          props.onFocus?.(event)
          if (event.currentTarget.matches(':focus-visible')) show(event.currentTarget)
        }}
        onBlur={event => { props.onBlur?.(event); close() }}
        onClick={event => { close(); props.onClick?.(event) }}
      />
      {position && createPortal(
        <div role="tooltip" id={id} style={position.style} className="pointer-events-none fixed z-[10000] flex justify-center py-2 text-center">
          <span onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={leave}
            className="pointer-events-auto rounded-xl border border-white/25 bg-[#12263d] px-3 py-2 font-body text-xs font-semibold leading-relaxed text-white shadow-lg">
            {text}
          </span>
        </div>, position.container,
      )}
    </>
  )
}
