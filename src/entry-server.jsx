import { loadPages } from './loadPages'
/* Build-time renderer, used only by scripts/prerender.mjs (never shipped to
 * the browser). Renders one page of the public site to an HTML string with
 * the default campus, so search engines and link previews get real content. */
/* eslint-disable react-refresh/only-export-components -- build-only module, never hot reloaded */
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppShell, AppRoutes } from './App'
export { headHtml, PUBLIC_PATHS } from './lib/seo'

const pages = await loadPages()

export function render(path) {
  return renderToString(
    <StaticRouter location={path}>
      <AppShell>
        <AppRoutes pages={pages} />
      </AppShell>
    </StaticRouter>,
  )
}
