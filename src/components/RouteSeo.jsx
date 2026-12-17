import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { headHtml } from '../lib/seo'

/* Keeps <head> in step with the page on screen. Each page's static HTML is
 * written at build time with the right tags (scripts/prerender.mjs); this swaps
 * them when the visitor moves to another page inside the app, so the tab title,
 * canonical URL and sharing tags always describe the page being viewed. Only
 * the tags marked data-seo (and the title) are touched. */
export default function RouteSeo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
    const tpl = document.createElement('template')
    tpl.innerHTML = headHtml(path)
    const next = [...tpl.content.children]

    document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove())
    const title = next.find((el) => el.tagName === 'TITLE')
    if (title) document.title = title.textContent
    next.filter((el) => el.tagName !== 'TITLE').forEach((el) => document.head.appendChild(el))
  }, [pathname])

  return null
}
