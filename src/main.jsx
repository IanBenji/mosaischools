import { loadPages } from './loadPages'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')

/* The page arrives with prerendered HTML (scripts/prerender.mjs). It is drawn
 * again from scratch rather than hydrated: the visitor's saved campus can make
 * the page differ from the prerendered default, and a fresh render never
 * trips over that difference. flushSync makes the swap happen in one step, then
 * the marker comes off (index.html uses it to keep a Bunono family from seeing
 * the default campus first). */
// If an asset is interrupted the visitor can still read the prerendered page.
const pages = await loadPages(location.pathname).catch(error => {
  document.documentElement.classList.remove('campus-alt')
  throw error
})
const root = createRoot(container)
flushSync(() => {
  root.render(
    <StrictMode>
      <App pages={pages} />
    </StrictMode>,
  )
})
container.removeAttribute('data-prerendered')
