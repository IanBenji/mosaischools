import seed from '../src/content/officeSeed.json' with { type: 'json' }
import { publicationState } from '../src/lib/publication.js'
import { officeRoute } from './office.js'

const routes = {
  '/': ['announcements', 'homepage'],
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
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const serialize = data => JSON.stringify(data).replaceAll('<', '\\u003c')
const notFound = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

// The build contains only the initial school records. Remove an outdated
// section before first paint and give React the current published snapshot.
function differs(kinds, items, built, today) {
  if (!built) return true
  // Opening/closing milestones can pass while the term remains published.
  if (kinds.includes('terms') && items.some(i => i.kind === 'terms' &&
    [i.fields.start, i.fields.end].some(date => date >= built && date < today))) return true
  const initial = seed.filter(row => kinds.includes(row.kind) &&
    publicationState({ ...row, published: true }, built) === 'Published')
  return JSON.stringify(initial) !== JSON.stringify(items.filter(row => kinds.includes(row.kind)))
}

function storyPage(rewriter, article) {
  const title = escape(article.seoTitle || article.title + ' | MOSAI Schools')
  const description = escape(article.description)
  const url = site + '/news/' + article.slug
  const image = site + (article.cover || '/og-image.jpg')
  const schema = { '@context': 'https://schema.org', '@type': 'Article', headline: article.title,
    description: article.description, datePublished: article.date, image, mainEntityOfPage: url,
    author: { '@type': 'Person', name: article.author } }
  const tags = [
    '<title>' + title + '</title>',
    '<link data-seo rel="canonical" href="' + url + '">',
    '<meta data-seo name="description" content="' + description + '">',
    ...Object.entries({ type: 'article', url, title, description, image }).map(([key, value]) =>
      '<meta data-seo property="og:' + key + '" content="' + value + '">'),
    '<script data-seo type="application/ld+json">' + serialize(schema) + '</script>',
  ].join('')
  const html = '<main><article><h1>' + escape(article.title) + '</h1><p>' + description + '</p>' +
    article.sections.map(([h, p]) => '<h2>' + escape(h) + '</h2><p>' + escape(p) + '</p>').join('') + '</article></main>'
  return rewriter.on('title, [data-seo]', { element: el => el.remove() })
    .on('head', { element(el) { el.append(tags, { html: true }) } })
    .on('#root', { element(el) { el.setInnerContent(html, { html: true }) } })
}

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
  let stale = false
  const rewriter = new globalThis.HTMLRewriter().on('#root', { element(el) {
    el.before('<script type="application/json" id="school-data">' + serialize(items) + '</script>', { html: true })
    if (!dynamicStory) stale = differs(story ? ['articles', 'documents'] : routes[path], items, el.getAttribute('data-school-day'), day)
  } })
  if (dynamicStory) storyPage(rewriter, article)
  else rewriter.on('[data-school-section]', { element(el) { if (stale) el.remove() } })
  return rewriter.transform(html)
}
