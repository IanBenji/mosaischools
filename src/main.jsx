import { loadPages } from './loadPages'
import { StrictMode } from 'react'
import { readCampusChoice } from './lib/campus'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')

// If an asset is interrupted the visitor can still read the prerendered page.
const pages = await loadPages(location.pathname).catch(error => {
  document.documentElement.classList.remove('campus-alt')
  throw error
})
const app = <StrictMode><App pages={pages} /></StrictMode>
// Reuse the server DOM on the two longest landing pages when campus and
// slideshow state match. Saved Bunono visits still swap before first paint.
const home = location.pathname === '/'
const reuse = (home || location.pathname === '/admissions') &&
  container.hasAttribute('data-prerendered') && document.getElementById('school-data') &&
  readCampusChoice() !== 'bunono' && !(home && matchMedia('(prefers-reduced-motion: reduce)').matches)
if (reuse) hydrateRoot(container, app)
else {
  const root = createRoot(container)
  flushSync(() => root.render(app))
}
container.removeAttribute('data-prerendered')
