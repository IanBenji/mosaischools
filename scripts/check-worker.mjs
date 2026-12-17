// Isolated fixtures, no network or production inbox. Requires Node 22.15+.
import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const mock = 'export class EmailMessage { constructor(from,to,raw) { Object.assign(this,{from,to,raw}) } }'
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'cloudflare:email') return { url: 'data:text/javascript,' + encodeURIComponent(mock), shortCircuit: true }
    return next(specifier, context)
  },
})
const {default: worker} = await import('../worker/index.js')
hooks.deregister()
const site = 'https://www.mosaischools.com'
const messages = []
const requests = []
const pending = []
const ctx = { waitUntil: p => pending.push(p) }
const env = {
  MAIL_TO: 'fixture@example.invalid',
  MAIL: { send: async m => messages.push(m) },
  ASSETS: { fetch: async url => {
    assert.equal(url.pathname, '/sitemap.xml')
    return new Response(fs.readFileSync(new URL('../dist/sitemap.xml',import.meta.url)))
  }},
  GA_API_SECRET: 'fixture', GA_MEASUREMENT_ID: 'G-FIXTURE',
}
const post = (path, data) => worker.fetch(new Request(site + path, {
  method: 'POST', headers: { Origin: site, 'Content-Type':'application/json' }, body: JSON.stringify(data),
}),env,ctx)

for (const from of ['http://mosaischools.com/about','https://mosaischools.com/about/','https://www.mosaischools.com/about.html']) {
  const res = await worker.fetch(new Request(from+'?campaign=test'),env,ctx)
  assert.equal(res.status,301)
  assert.equal(res.headers.get('location'),site+'/about?campaign=test')
}
const fixture = { from_name: 'Fixture', from_email: 'test@example.invalid', subject: 'Test', message: 'SYNTHETIC_ONLY' }
assert.equal((await post('/api/contact',fixture)).status,200)
assert.equal(messages.length,1)
assert.equal((await post('/api/contact',{ ...fixture, message: 'x'.repeat(5001) })).status,413)
assert.equal(messages.length,1)
assert.equal((await post('/api/contact',{...fixture,from_email:''})).status,400)
const original = globalThis.fetch
try {
  globalThis.fetch = async (url, init) => {
    requests.push({url,body:init.body})
    return new Response(null,{status:204})
  }
  const event = { ...fixture, name:'application_submit', campus:'nalugala', client:crypto.randomUUID(), start:Math.floor(Date.now()/1000), path:'/admissions' }
  await post('/api/metrics',event)
  for (const path of ['/admin','/unknown','/admissions?contact=test','/admissions#apply']) await post('/api/metrics',{...event,path})
  await post('/api/metrics',{...event,name:'SYNTHETIC_ONLY'})
  await Promise.all(pending)
  assert.equal(requests.length,1)
  const [hit] = requests
  assert(!/example.invalid|SYNTHETIC_ONLY|Fixture/.test(hit.body))
  assert.deepEqual(JSON.parse(hit.body).events,[{
    name:event.name, params:{session_id:event.start,page_location:site+event.path,campus:event.campus},
  }])
} finally {
  globalThis.fetch = original
}
console.log('Worker redirects, mail validation, conversion allowlist and privacy checks passed.')