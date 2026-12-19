// Offline regression checks for the Worker. Only temporary SQLite data and
// synthetic credentials are used here. No deployed service is contacted.
import { schoolDay, publicationState } from '../src/lib/publication.js'
import { createGrant, verifyPassword } from '../worker/accounts.js'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { registerHooks } from 'node:module'
import { randomBytes, createHash } from 'node:crypto'

const hooks = registerHooks({
  resolve(name, context, next) {
    if (name === 'cloudflare:email') return { url: 'data:text/javascript,export class EmailMessage {}', shortCircuit: true }
    return next(name, context)
  },
})
const { default: worker, SchoolOffice } = await import('../worker/index.js')
hooks.deregister()

const db = new DatabaseSync(':memory:')
const ctx = { storage: { transactionSync: fn => fn(), sql: { exec(query, ...params) {
  if (query.trim().startsWith('CREATE')) return db.exec(query)
  const rows = db.prepare(query).all(...params)
  return { toArray: () => rows }
} } } }
const hash = s => createHash('sha256').update(s).digest('base64')
const token = () => randomBytes(32).toString('base64url')
const site = 'https://www.mosaischools.com'
const password = 'Test ' + token() + '@!'
const access = { FixtureStaff: await createGrant(password) }
const rotated = await createGrant(password)
assert.notEqual(access.FixtureStaff.hash, rotated.hash)
assert(await verifyPassword(password, rotated))
assert(!await verifyPassword(password.slice(0, 4), rotated))
await assert.rejects(createGrant('1234'))
const env = { MAIL: {}, ASSETS: { fetch: async () => new Response('login shell') } }
const office = new SchoolOffice(ctx, env)
env.OFFICE = { getByName: () => office }
const call = (action, data, options = {}) => {
  const headers = { Origin: site, 'Content-Type': 'application/json', 'X-Mosai-Office': '1', ...options }
  const path = action.startsWith('/') ? action : '/api/admin/' + action
  const request = new Request(site + path, {
    method: data ? 'POST' : 'GET', headers, body: data ? JSON.stringify(data) : undefined,
  })
  return worker.fetch(request, env, ctx)
}

const shell = await call('/admin')
assert.match(shell.headers.get('content-security-policy'), /frame-ancestors 'none'/)
assert.match(shell.headers.get('cache-control'), /no-store/)
assert.equal((await call('session')).status, 503)
env.ADMIN_ACCESS = JSON.stringify(access)
assert.equal((await call('session')).status, 401)
assert.equal((await call('save', {})).status, 401)
assert.equal((await call('remove', {})).status, 401)
assert.equal((await call('save', {}, { Origin: 'https://other.invalid' })).status, 403)
assert.equal((await call('save', {}, { 'X-Mosai-Office': '' })).status, 403)
assert.equal((await call('begin', { username: 'FixtureStaff', invite: token() })).status, 404)
assert.equal((await call('finish', {})).status, 404)
assert.equal((await call('create', {})).status, 404)
const credentials = { username: 'FixtureStaff', password }
for (const change of [
  { username: 'fixturestaff' }, { password: password.slice(0, 4) },
  { password: password.replace(' ', '') }, { password: password.slice(0, -1) },
  { password: password + ' ' }, { password: undefined, accessKey: token(), code: '123456' },
]) {
  assert.equal((await call('login', { ...credentials, ...change })).status, 401)
}
assert.equal(office.one('SELECT count(*) n FROM logins').n, 0)
assert.equal((await call('login', credentials, { Origin: 'https://other.invalid' })).status, 403)
const login = await call('login', credentials)
assert.equal(login.status, 200)
assert.match(login.headers.get('Set-Cookie'), /^__Host-mosai-office=.*; Secure; HttpOnly; SameSite=Strict/)
const previewOrigin = 'http://localhost:8788'
const previewLogin = await worker.fetch(new Request(previewOrigin + '/api/admin/login', {
  method: 'POST', headers: { Origin: previewOrigin, 'Content-Type': 'application/json', 'X-Mosai-Office': '1' },
  body: JSON.stringify(credentials),
}), env, ctx)
assert.match(previewLogin.headers.get('Set-Cookie'), /^mosai-office-local=.*; Path=\/; HttpOnly; SameSite=Strict/)
assert.equal((await call('session', undefined, { Cookie: previewLogin.headers.get('Set-Cookie').split(';')[0] })).status, 401)
const headers = { Cookie: login.headers.get('Set-Cookie').split(';')[0] }
const dashboard = await (await call('session', undefined, headers)).json()
assert.equal(dashboard.username, credentials.username)
assert(!JSON.stringify(dashboard).includes(password))
assert(!JSON.stringify(dashboard).includes(access.FixtureStaff.hash))
const sessionHash = hash(site + headers.Cookie.split('=')[1])
const draft = { kind: 'announcements', fields: { title: 'Test notice', body: 'Synthetic fixture', campus: 'both', privateField: 'omit' }, published: false }
const feed = async () => (await (await call('/api/updates')).json()).items
const original = await feed()
assert(original.some(row => row.id === 'documents-d0'))
assert(!original.some(row => row.fields.archived))
assert.equal(office.items().length, 24)
const saved = await (await call('save', draft, headers)).json()
assert.equal(saved.items.length, 25)
const record = saved.items.find(item => item.fields.title === draft.fields.title)
assert(!('privateField' in record.fields))
assert.deepEqual(await feed(), original)
assert.equal((await call('save', { ...draft, fields: { ...draft.fields, link: 'http://example.invalid' } }, headers)).status, 400)
assert.equal((await call('save', { kind: 'events', published: true, fields: { title: 'Test', start: '2027-02-30', campus: 'both' } }, headers)).status, 400)
const publication = { ...record, published: true }
const published = await (await call('save', publication, headers)).json()
assert.equal((await feed()).length, original.length + 1)
assert.equal((await call('save', publication, headers)).status, 409)
assert.equal((await call('remove', published.items.find(i => i.id === record.id), headers)).status, 200)
assert.deepEqual(await feed(), original)
assert.equal(office.dashboard('FixtureStaff', 0).history[0].action, 'Deleted')
assert.equal(office.dashboard('FixtureStaff', 0).history[0].username, 'FixtureStaff')

const event = { kind: 'events', published: true, fields: { ...draft.fields, start: '2026-12-17', end: '2026-12-19', publishOn: '2026-12-16' } }
assert.equal(publicationState(event, '2026-12-15'), 'Scheduled')
assert.equal(publicationState(event, '2026-12-16'), 'Published')
assert.equal(publicationState(event, schoolDay(Date.parse('2026-12-19T20:59:59Z'))), 'Published')
assert.equal(publicationState(event, schoolDay(Date.parse('2026-12-19T21:00:00Z'))), 'Archived')
assert.equal(publicationState({ ...event, fields: { ...event.fields, expires: '2026-12-17' } }, '2026-12-18'), 'Archived')
const scheduled = { ...draft, published: true, fields: { ...draft.fields, publishOn: '2099-01-01' } }
assert.equal((await call('save', scheduled, headers)).status, 200)
assert.deepEqual(await feed(), original)
assert.equal((await call('save', { ...draft, published: true, fields: { ...draft.fields, expires: '2001-01-01' } }, headers)).status, 400)
const upload = async (content, ext, data) => {
  const parts = new FormData()
  parts.set('payload', JSON.stringify(data))
  parts.set('file', new Blob([content]), 'school.' + ext)
  return worker.fetch(new Request(site + '/api/admin/save', {
    method: 'POST', body: parts, headers: { ...headers, Origin: site, 'X-Mosai-Office': '1' },
  }), env, ctx)
}
const form = { kind: 'documents', fields: { title: 'Test form' }, published: true }
assert.equal((await upload('invalid', 'pdf', form)).status, 400)
const pdf = '%PDF-1.4\n' + ' '.repeat(530000) + '\n%%EOF'
const uploaded = await (await upload(pdf, 'pdf', form)).json()
const file = uploaded.items.find(i => i.fields.title === 'Test form')
const url = file.fields.url
assert.equal((await (await call(url)).text()), pdf)
const head = () => worker.fetch(new Request(site + url, { method: 'HEAD' }), env, ctx)
const fileInfo = await head()
assert.equal(fileInfo.status, 200)
assert.equal(fileInfo.headers.get('content-type'), 'application/pdf')
assert.equal(fileInfo.body, null)
const hidden = await (await call('save', { ...file, archived: true, published: false }, headers)).json()
assert.equal((await call(url)).status, 404)
assert.equal((await head()).status, 404)
const preview = url.replace('/api/files/', '/api/admin/preview/')
assert.equal((await call(preview)).status, 401)
assert.equal((await call(preview, undefined, headers)).status, 200)
const restored = await (await call('save', { ...hidden.items.find(i => i.id === file.id), archived: false, published: true }, headers)).json()
assert.equal((await call(url)).status, 200)
assert.equal((await call('remove', restored.items.find(i => i.id === file.id), headers)).status, 200)
assert.equal((await call(url)).status, 404)
assert.equal(office.one('SELECT count(*) n FROM office_files').n, 0)
const seedFile = office.items().find(i => i.id === 'documents-d0')
assert.equal((await call('remove', seedFile, headers)).status, 200)
assert(!new SchoolOffice(ctx, env).items().some(i => i.id === seedFile.id))

env.ADMIN_ACCESS = JSON.stringify({ FixtureStaff: rotated })
assert.equal((await call('session', undefined, headers)).status, 401)
assert.equal((await call('save', draft, headers)).status, 401)
env.ADMIN_ACCESS = JSON.stringify(access)
assert.equal((await call('logout', {}, headers)).status, 200)
assert.equal((await call('session', undefined, headers)).status, 401)
office.sql.exec('INSERT INTO logins VALUES (?,?,?,?,?)', sessionHash, credentials.username,
  access.FixtureStaff.hash, Date.now() - 1, Date.now() + 3600000)
assert.equal((await call('session', undefined, headers)).status, 401)
for (let n = 0; n < 15; n++) await call('login', { ...credentials, password: '' })
assert.equal((await call('login', credentials)).status, 429)
db.close()
console.log('Office access, browser checks, expiry, rate limiting, drafts, publishing and revocation passed.')
