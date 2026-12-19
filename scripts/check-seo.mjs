// Run after the production build. No external network, credentials or browser required.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const read = name => fs.readFileSync(path.join(dist, name), 'utf8')
const root = 'https://www.mosaischools.com'
const paths = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url]) => {
  assert.equal(new URL(url).origin, root)
  return new URL(url).pathname
})
const page = url => read(url === '/' ? 'index.html' : url + '.html')
const titles = new Set(), descriptions = new Set(), assets = new Set(), incoming = new Set()
assert.equal(new Set(paths).size, paths.length)
assert(read('robots.txt').includes('Sitemap: ' + root + '/sitemap.xml'))
for (const p of ['/campuses/nalugala','/campuses/bunono','/daycare','/nursery-school','/primary-school','/boarding-school','/school-fees','/school-transport','/facilities','/','/admissions','/news']) assert(paths.includes(p),p)
for (const file of ['admin.html','404.html']) assert(read(file).includes('content="noindex,'))
for (const p of paths) {
  const html = page(p)
  const one = re => {
    const hits = Array.from(html.matchAll(re))
    assert.equal(hits.length,1,p+' '+re)
    return hits[0][1]
  }
  assert(!html.includes('content="noindex') && !/^\/(admin|teacher|login|parent)(\/|$)/.test(p))
  assert.equal(one(/rel="canonical" href="([^"]+)"/g),root+p)
  assert.equal(one(/property="og:url" content="([^"]+)"/g),root+p)
  const image = one(/property="og:image" content="([^"]+)"/g)
  assert.equal(image,one(/name="twitter:image" content="([^"]+)"/g))
  assert.equal(new URL(image).origin,root)
  assets.add(new URL(image).pathname)
  const title = one(/<title>([^<]+)<\/title>/g)
  const description = one(/name="description" content="([^"]+)"/g)
  assert(!titles.has(title) && !descriptions.has(description),p+' duplicate')
  titles.add(title)
  descriptions.add(description)
  const graph = JSON.parse(one(/type="application\/ld\+json">([\s\S]+?)<\/script>/g))['@graph']
  const has = type => graph.some(item => [item['@type']].flat().includes(type))
  assert(has('WebSite') && (p === '/' || has('BreadcrumbList')),p)
  if (p.startsWith('/news/')) assert(has('Article'),p)
  if (p.startsWith('/campuses/')) assert(graph.some(x => x.url === root+p && x['@type'].includes('School')),p)
  for (const [,u] of html.matchAll(/<a\b[^>]*?href="([^"]*)"/g)) {
    assert(u && u !== '#',p+' placeholder')
    const { pathname, hash, origin } = new URL(u,root+p)
    if (origin !== root) continue
    if (/\.pdf$/.test(pathname)) assets.add(pathname)
    else {
      assert(paths.includes(pathname),p+' missing '+pathname)
      incoming.add(pathname)
      if (hash) assert(page(pathname).includes('id="'+hash.slice(1)+'"'),p+' missing '+u)
    }
  }
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    assert(img.includes('alt='),p+' missing alt')
    for (const [url] of img.matchAll(/\/assets\/[\w.-]+/g)) assets.add(url)
  }
}
for (const p of paths) assert(incoming.has(p),p+' has no internal links')
for (const url of assets) assert(fs.statSync(path.join(dist,url)).size>0,url)
console.log('Checked',paths.length,'pages and',assets.size,'assets.')

// Exercise the same renderer the Worker calls after a school office edit.
// Use just the published snapshot, including an empty list after archiving.
const { render, storyHead } = await import('../dist-ssr/entry-server.js')
const robots = read('robots.txt')
assert.match(robots, /^Disallow: \/api\/$/m)
assert.match(robots, /^Allow: \/api\/files\/$/m)
const story = {
  title: 'School & community', slug: 'school-community', date: '2026-12-19',
  description: 'A parent update', category: 'School', author: 'MOSAI Schools',
  sections: [['School visit', 'Meet the team']], links: ['/contact'], cover: '/api/files/cover.webp',
}
const record = (kind, fields) => ({ kind, id: kind + '-test', fields })
const snapshot = [
  record('articles', story),
  record('documents', { title: 'New list', url: '/api/files/new-list.pdf', filetype: 'PDF', category: 'Forms' }),
  record('announcements', { title: 'Updated notice', body: 'Office update' }),
  record('homepage', { title: 'New ticker' }),
  record('scholarships', { title: 'New scholarship', body: 'Details', eligibility: [{ title: 'Eligibility', icon: 'GraduationCap', text: 'Apply today' }] }),
  record('events', { title: 'New event', start: '2099-12-10', type: 'Event' }),
]
for (const [path, text] of [
  ['/', 'New ticker'], ['/news', 'Updated notice'], ['/news', 'href="/news/school-community"'],
  ['/downloads', 'href="/api/files/new-list.pdf"'], ['/calendar', 'New event'],
  ['/scholarships', 'New scholarship'], ['/news/school-community', 'Meet the team'],
]) {
  assert(render(path, snapshot).includes(text), path + ' missing published content')
  assert(!render(path, []).includes(text), path + ' stale content')
}
assert(!render('/downloads', []).includes('.pdf"'))
story.campus = 'bunono'
assert(render('/campuses/bunono', snapshot).includes('/news/school-community'))
assert(!render('/campuses/nalugala', snapshot).includes('/news/school-community'))
const head = storyHead('/news/school-community', story)
assert(head.includes('name="twitter:image" content="' + root + story.cover + '"'))
assert(head.includes('rel="canonical" href="' + root + '/news/school-community"'))
const graph = JSON.parse(head.match(/type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph']
assert(graph.some(n => n['@type'] === 'BreadcrumbList'))
assert.equal(graph.find(n => n['@type'] === 'Article').author['@type'], 'Organization')
console.log('Updated content, empty snapshots, campus filtering and article metadata passed.')
