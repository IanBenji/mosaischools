import { loadPages } from './loadPages'
/* Shared by prerendering and the Worker, never shipped to browsers. */
/* eslint-disable react-refresh/only-export-components -- server entry */
import { renderToString } from 'react-dom/server.edge'
import { PublishedContent } from './hooks/useContent'
import { articlePage } from './lib/articles'
import { headHtml } from './lib/seo'
import { StaticRouter } from 'react-router-dom'
import { AppShell, AppRoutes } from './App'
export { headHtml, PUBLIC_PATHS } from './lib/seo'

const pages = await loadPages()

export function storyHead(path, article) {
  return headHtml(path, articlePage(article))
}

export function render(path, items) {
  return renderToString(
    <StaticRouter location={path}>
      <AppShell>
        <PublishedContent.Provider value={items ? { items, loading: false, error: null } : null}>
          <AppRoutes pages={pages} />
        </PublishedContent.Provider>
      </AppShell>
    </StaticRouter>,
  )
}
