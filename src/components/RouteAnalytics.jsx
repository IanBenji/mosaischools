import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import { trackEvent } from '../lib/analytics'

export default function RouteAnalytics() {
  const { pathname } = useLocation()
  const { campus } = useCampus()
  useEffect(() => {
    const id = setTimeout(() => trackEvent('page_view', { campus }), 60)
    const click = e => {
      const a = e.target.closest?.('a[href]')
      if (!a) return
      if (a.protocol === 'tel:') trackEvent('phone_click', { campus })
      else if (a.hostname === 'wa.me' && /^\/\d+/.test(a.pathname)) trackEvent('whatsapp_click', { campus })
      else if (a.hostname === 'www.google.com' && a.pathname.startsWith('/maps/')) trackEvent('directions_click', { campus })
    }
    document.addEventListener('click', click, true)
    return () => {
      clearTimeout(id)
      document.removeEventListener('click', click, true)
    }
  }, [pathname, campus])
  return null
}