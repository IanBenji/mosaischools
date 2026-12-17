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
const root = createRoot(container)
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
container.removeAttribute('data-prerendered')
