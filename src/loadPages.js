import { lazy } from 'react'

const loaders = {
  Home: () => import('./pages/Home'),
  About: () => import('./pages/About'),
  Programs: () => import('./pages/Programs'),
  Admissions: () => import('./pages/Admissions'),
  Scholarships: () => import('./pages/Scholarships'),
  Donate: () => import('./pages/Donate'),
  News: () => import('./pages/News'),
  Calendar: () => import('./pages/Calendar'),
  Downloads: () => import('./pages/Downloads'),
  Gallery: () => import('./pages/Gallery'),
  Contact: () => import('./pages/Contact'),
  Privacy: () => import('./pages/Privacy'),
  Terms: () => import('./pages/Terms'),
}

// Resolve the first page before replacing the static HTML. Later navigations load on demand.
export async function loadPages(pathname) {
  const pages = {}
  await Promise.all(Object.entries(loaders).map(async ([name, load]) => {
    const path = name === 'Home' ? '/' : '/' + name.toLowerCase()
    pages[name] = import.meta.env.SSR || path === pathname ? (await load()).default : lazy(load)
  }))
  return pages
}
