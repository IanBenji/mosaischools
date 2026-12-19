import seed from '../src/content/officeSeed.json' with { type: 'json' }
import { publicationState } from '../src/lib/publication.js'
import { officeRoute } from './office.js'

const routes = {
  '/': ['announcements', 'homepage'],
  '/campuses/nalugala': ['articles'],
  '/campuses/bunono': ['articles'],
  '/news': ['announcements', 'events', 'terms', 'articles'],
  '/calendar': ['events', 'terms'],
  '/downloads': ['documents'],
  '/admissions': ['documents'],
  '/school-fees': ['documents'],
  '/daycare': ['documents'],
  '/boarding-school': ['documents'],
  '/scholarships': ['scholarships'],
}
const site = 'https://www.mosaischools.com'
const serialize = data => JSON.stringify(data).replaceAll('<', '\\u003c')
const notFound = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

// Only re-render pages whose published records have changed since the build.
function differs(kinds, items, built, today) {
  if (!built) return true
  // Opening/closing milestones can pass while the term remains published.
  if (kinds.includes('terms') && items.some(i => i.kind === 'terms' &&
    [i.fields.start, i.fields.end].some(date => date >= built && date < today))) return true
  const initial = seed.filter(row => kinds.includes(row.kind) &&
    publicationState({ ...row, published: true }, built) === 'Published')
  return JSON.stringify(initial) !== JSON.stringify(items.filter(row => kinds.includes(row.kind)))
}

// The build produces a private Vite SSR bundle outside the public asset directory.
const renderer = () => import('../dist-ssr/entry-server.js')

export async function managedPage(request, env) {
  if (!['GET','HEAD'].includes(request.method)) return
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/'
  const story = path.startsWith('/news/')
  const document = path.startsWith('/documents/')
  const sitemap = path === '/sitemap.xml'
  if (!Object.hasOwn(routes, path) && !document && !story && !sitemap) return
  const response = await officeRoute(new Request(new URL('/api/updates', url)), env)
  if (!response.ok) return response
  const { items, day } = await response.json()
  if (document) {
    if (!items.some(i => i.kind === 'documents' && i.fields.url === path)) return notFound()
    const asset = await env.ASSETS.fetch(request)
    const result = new Response(asset.body, asset)
    result.headers.set('Cache-Control', 'no-store')
    return result
  }
  const articles = items.filter(i => i.kind === 'articles').map(i => i.fields)
  if (sitemap) {
    const xml = await (await env.ASSETS.fetch(url)).text()
    const links = articles.map(row => '  <url><loc>' + site + '/news/' + row.slug + '</loc></url>').join('\n')
    return new Response(xml.replace(/ *<url><loc>[^<]*\/news\/[^<]+<\/loc><\/url>\s*/g, '')
      .replace('</urlset>', links + '\n</urlset>'), { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'no-store' } })
  }
  const article = story && articles.find(row => '/news/' + row.slug === path)
  if (story && !article) return notFound()
  const original = story && seed.find(i => i.kind === 'articles' && i.fields.slug === article.slug)
  const dynamicStory = story && (!original || JSON.stringify(original.fields) !== JSON.stringify(article))
  const asset = await env.ASSETS.fetch(new URL(dynamicStory ? '/news' : path, url))
  if (!asset.ok) return asset
  const html = new Response(asset.body, asset)
  html.headers.set('Cache-Control', 'no-store')
  html.headers.delete('ETag')
  const rewriter = new globalThis.HTMLRewriter()
  if (dynamicStory) {
    const { storyHead } = await renderer()
    const tags = storyHead(path, article)
    rewriter.on('title, [data-seo]', { element: el => el.remove() })
      .on('head', { element(el) { el.append(tags, { html: true }) } })
  }
  rewriter.on('#root', { async element(el) {
    el.before('<script type="application/json" id="school-data">' + serialize(items) + '</script>', { html: true })
    const kinds = story ? ['articles', 'documents'] : routes[path]
    if (dynamicStory || differs(kinds, items, el.getAttribute('data-school-day'), day)) {
      const { render } = await renderer()
      el.setInnerContent(render(path, items), { html: true })
      el.setAttribute('data-school-day', day)
    }
  } })
  return rewriter.transform(html)
}
