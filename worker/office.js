import {
  generateRegistrationOptions, generateAuthenticationOptions,
  verifyRegistrationResponse, verifyAuthenticationResponse,
} from '@simplewebauthn/server'
import { validateUpdate } from './updates.js'
import { schoolDay, publicationState } from '../src/lib/publication.js'
import seeds from '../src/content/officeSeed.json' with { type: 'json' }
import { readUpload, serveFile, storeFile } from './files.js'

const minute = 60_000
const idle = 30 * minute
const lifetime = 8 * 60 * minute
const sessionName = '__Host-mosai-office'
const challengeName = '__Host-mosai-check'
const token = () => crypto.randomUUID() + crypto.randomUUID()
const encode = value => new TextEncoder().encode(value)
async function digest(value) {
  const data = await crypto.subtle.digest('SHA-256', encode(value))
  return btoa(String.fromCharCode(...new Uint8Array(data)))
}

function accounts(env) {
  try {
    const grants = JSON.parse(env.ADMIN_ACCESS)
    return Object.fromEntries(Object.entries(grants).filter(([name, grant]) =>
      /^[a-z][a-z0-9._-]{2,39}$/.test(name) && /^[a-zA-Z0-9+/]{43}=$/.test(grant?.hash) && Number.isSafeInteger(grant.expires)))
  } catch { return {} }
}

const cookie = (name, value, seconds) =>
  name + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + seconds

function readCookie(request, name) {
  const prefix = name + '='
  return request.headers.get('Cookie')?.split(';').map(c => c.trim())
    .find(c => c.startsWith(prefix))?.slice(prefix.length) || ''
}

export function officeResponse(status, data, cookies = []) {
  const headers = new Headers({
    'Content-Type': 'application/json', 'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'same-origin',
  })
  for (const value of cookies) headers.append('Set-Cookie', value)
  return new Response(JSON.stringify(data), { status, headers })
}
const fail = (status, error) => officeResponse(status, { error })

async function body(request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let total = 0
  let text = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > 262144) { await reader.cancel(); return null }
    text += decoder.decode(value, { stream: true })
  }
  try {
    const data = JSON.parse(text + decoder.decode())
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null
  } catch { return null }
}

// Only this Worker can call the object. Reads of the public feed have no
// access to draft rows, challenges, passkeys or session material.
export async function officeRoute(request, env) {
  const url = new URL(request.url)
  const feed = url.pathname === '/api/updates' || url.pathname.startsWith('/api/files/')
  const read = feed || url.pathname === '/api/admin/session' || url.pathname.startsWith('/api/admin/preview/')
  if (request.method !== (read ? 'GET' : 'POST')) return fail(405, 'method')
  if (!feed) {
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
    if (!local && url.origin !== 'https://www.mosaischools.com') return fail(403, 'origin')
    // Wrangler rewrites the dev server port. Only accept a loopback host
    // supplied by the local Vite proxy, never a forwarded production host.
    const devHost = request.headers.get('X-Mosai-Dev-Host')
    if (local && /^(localhost|127\.0\.0\.1):\d{1,5}$/.test(devHost)) {
      url.host = devHost
      request = new Request(url, request)
    }
    if (request.headers.get('X-Mosai-Office') !== '1') return fail(403, 'origin')
    const source = request.headers.get('Sec-Fetch-Site')
    if (source && source !== 'same-origin') return fail(403, 'origin')
    if (!read && (request.headers.get('Origin') !== url.origin ||
        !['application/json', ...(url.pathname === '/api/admin/save' ? ['multipart/form-data'] : [])]
          .includes(request.headers.get('Content-Type')?.split(';')[0].trim()))) return fail(403, 'origin')
    if (!Object.keys(accounts(env)).length) return fail(503, 'configuration')
  }
  if (!env.OFFICE) return fail(503, 'configuration')
  try {
    return await env.OFFICE.getByName('school').fetch(request)
  } catch {
    return fail(503, 'unavailable')
  }
}

export class SchoolOffice {
  constructor(ctx, env) {
    this.env = env
    this.storage = ctx.storage
    this.sql = ctx.storage.sql
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS pending (hash TEXT PRIMARY KEY, username TEXT, invite TEXT, challenge TEXT, expires INTEGER);
      CREATE TABLE IF NOT EXISTS credentials (username TEXT PRIMARY KEY, grantHash TEXT UNIQUE, id TEXT UNIQUE, publicKey BLOB, counter INTEGER);
      CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, username TEXT, grantHash TEXT, expires INTEGER, deadline INTEGER);
      CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, until INTEGER, hits INTEGER);
      CREATE TABLE IF NOT EXISTS updates (id TEXT PRIMARY KEY, kind TEXT, fields TEXT, published INTEGER, changed INTEGER, revision INTEGER);
      CREATE TABLE IF NOT EXISTS office_files (item TEXT, url TEXT, position INTEGER, bytes BLOB, PRIMARY KEY(item,position));
      CREATE INDEX IF NOT EXISTS office_file_url ON office_files(url);
      CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, username TEXT, action TEXT, title TEXT, changed INTEGER);
      CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY);
    `)
    // Import once. Reopening the object never resurrects an item staff deleted.
    if (!this.one("SELECT name FROM migrations WHERE name='content-v1'")) {
      this.storage.transactionSync(() => {
        const imported = Date.now()
        for (const [i, item] of seeds.entries()) {
          this.sql.exec('INSERT OR IGNORE INTO updates VALUES (?,?,?,?,?,?)',
            item.id, item.kind, JSON.stringify(item.fields), 1, imported - i, 1)
        }
        this.sql.exec("INSERT INTO migrations VALUES ('content-v1')")
      })
    }
  }

  one(query, ...params) { return this.sql.exec(query, ...params).toArray()[0] }

  limited(bucket, now, length, maximum) {
    const row = this.one(`INSERT INTO limits VALUES (?, ?, 1)
      ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`, bucket, now + length)
    return row.hits > maximum
  }

  items() {
    return this.sql.exec('SELECT * FROM updates ORDER BY changed DESC').toArray()
      .map(row => ({ ...row, fields: JSON.parse(row.fields), published: !!row.published }))
  }

  dashboard(username, expires) {
    const history = this.sql.exec('SELECT * FROM history ORDER BY id DESC LIMIT 100').toArray()
    return { username, expires, items: this.items(), history }
  }

  async fetch(request) {
    const path = new URL(request.url).pathname
    if (path.startsWith('/api/files/')) return serveFile(this, path)
    if (path === '/api/updates') {
      const day = schoolDay()
      const items = this.items().filter(row => publicationState(row, day) === 'Published')
        .map(({ id, kind, fields }) => ({ id, kind, fields }))
      return officeResponse(200, { items, day })
    }
    const upload = request.headers.get('Content-Type')?.startsWith('multipart/form-data')
    let data = request.method === 'GET' || upload ? {} : await body(request)
    if (!data) return fail(400, 'invalid')
    const grants = accounts(this.env)
    const url = new URL(request.url)
    const now = Date.now()
    this.sql.exec('DELETE FROM pending WHERE expires<=?', now)
    this.sql.exec('DELETE FROM logins WHERE expires<=? OR deadline<=?', now, now)
    this.sql.exec('DELETE FROM limits WHERE until<=?', now)
    const ip = request.headers.get('CF-Connecting-IP') || 'local'
    if (path === '/api/admin/begin') {
      if (this.limited('begin:' + ip, now, 5 * minute, 15)) return fail(429, 'slow_down')
      const username = typeof data.username === 'string' ? data.username.trim().toLowerCase() : ''
      if (!/^[a-z][a-z0-9._-]{2,39}$/.test(username)) return fail(400, 'username')
      const grant = Object.hasOwn(grants, username) && grants[username]
      let invite = null
      if (data.invite !== undefined) {
        if (typeof data.invite !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(data.invite)) return fail(403, 'invite')
        invite = await digest(data.invite)
        if (invite !== grant?.hash || grant.expires <= now ||
            this.one('SELECT id FROM credentials WHERE grantHash=?', invite)) return fail(403, 'invite')
      }
      // Discoverable credentials allow identical sign-in prompts for known
      // and unknown usernames. The credential must then match this account.
      const options = invite
        ? await generateRegistrationOptions({
            rpName: 'MOSAI Schools', rpID: url.hostname, userName: username, attestationType: 'none',
            authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
            supportedAlgorithmIDs: [-7, -257], timeout: 120000,
          })
        : await generateAuthenticationOptions({ rpID: url.hostname, userVerification: 'required', timeout: 120000 })
      const nonce = token()
      const hash = await digest(url.origin + nonce)
      this.sql.exec('INSERT INTO pending VALUES (?,?,?,?,?)', hash, username, invite, options.challenge, now + 3 * minute)
      return officeResponse(200, { options }, [cookie(challengeName, nonce, 180)])
    }

    const session = await digest(url.origin + readCookie(request, sessionName))
    if (path === '/api/admin/finish') {
      if (this.limited('finish:' + ip, now, 5 * minute, 15)) return fail(429, 'slow_down')
      const hash = await digest(url.origin + readCookie(request, challengeName))
      const pending = this.one('DELETE FROM pending WHERE hash=? AND expires>? RETURNING *', hash, Date.now())
      if (!pending || !Object.hasOwn(grants, pending.username)) return fail(401, 'passkey')
      const { username } = pending
      const grant = grants[username]
      const fresh = token()
      const key = await digest(url.origin + fresh)
      const verified = await this.checkPasskey(url, pending, grant, data.response)
      if (!verified) return fail(401, 'passkey')
      this.sql.exec('DELETE FROM logins WHERE hash=?', session)
      this.sql.exec('INSERT INTO logins VALUES (?,?,?,?,?)', key, username, grant.hash, now + idle, now + lifetime)
      return officeResponse(200, this.dashboard(username, now + idle),
        [cookie(challengeName, '', 0), cookie(sessionName, fresh, lifetime / 1000)])
    }

    if (path === '/api/admin/logout') {
      this.sql.exec('DELETE FROM logins WHERE hash=?', session)
      this.sql.exec('DELETE FROM pending WHERE hash=?', await digest(url.origin + readCookie(request, challengeName)))
      return officeResponse(200, { signedOut: true }, [cookie(sessionName, '', 0), cookie(challengeName, '', 0)])
    }
    const active = this.one('SELECT * FROM logins WHERE hash=? AND expires>? AND deadline>?', session, now, now)
    if (!active || active.grantHash !== grants[active.username]?.hash) return fail(401, 'session')
    if (path.startsWith('/api/admin/preview/')) {
      return serveFile(this, path.replace('/api/admin/preview/', '/api/files/'), true)
    }
    const expires = Math.min(active.deadline, now + idle)
    this.sql.exec('UPDATE logins SET expires=? WHERE hash=?', expires, session)

    if (path === '/api/admin/save' || path === '/api/admin/remove') {
      if (this.limited('changes', now, minute, 40)) return fail(429, 'slow_down')
      let file
      if (upload) {
        const parsed = await readUpload(request).catch(() => null)
        if (!parsed) return fail(400, 'upload')
        data = parsed.data
        file = parsed.file
        if (!this.one('SELECT hash FROM logins WHERE hash=? AND expires>?', session, Date.now())) return fail(401, 'session')
      }
      const existing = typeof data.id === 'string' ? this.one('SELECT * FROM updates WHERE id=?', data.id) : null
      if (data.id && (!existing || existing.revision !== data.revision)) return fail(409, 'conflict')
      const prior = existing ? JSON.parse(existing.fields) : {}
      const id = existing?.id || crypto.randomUUID()
      let action, fields
      if (path === '/api/admin/remove') {
        if (!existing) return fail(400, 'invalid')
        action = 'Deleted'
      } else {
        if (!existing && this.one('SELECT COUNT(*) AS n FROM updates').n >= 200) return fail(409, 'full')
        if (typeof data.kind !== 'string' || (existing && existing.kind !== data.kind) ||
            typeof data.published !== 'boolean') return fail(400, 'invalid')
        fields = validateUpdate(data.kind, data.fields, schoolDay(now), prior, file)
        if (!fields) return fail(400, 'invalid')
        if (data.kind === 'articles' && this.one("SELECT id FROM updates WHERE kind='articles' AND json_extract(fields,'$.slug')=? AND id<>?", fields.slug, id)) return fail(409, 'duplicate')
        if (data.archived === true) fields.archived = true
        const state = publicationState({ ...data, fields }, schoolDay(now))
        if (state === 'Archived' && !fields.archived) return fail(400, 'expired')
        action = state === 'Draft' ? 'Saved draft' : state
      }
      this.storage.transactionSync(() => {
        if (action === 'Deleted') {
          this.sql.exec('DELETE FROM updates WHERE id=?', id)
          storeFile(this.sql, id, null)
        } else {
          if (file) storeFile(this.sql, id, file)
          this.sql.exec('INSERT OR REPLACE INTO updates VALUES (?,?,?,?,?,?)', id, data.kind,
            JSON.stringify(fields), Number(data.published), now, (existing?.revision || 0) + 1)
        }
        this.sql.exec('INSERT INTO history (username,action,title,changed) VALUES (?,?,?,?)', active.username, action, fields?.title || prior.title, now)
        this.sql.exec('DELETE FROM history WHERE id <= (SELECT MAX(id)-500 FROM history)')
      })
    } else if (path !== '/api/admin/session') return fail(404, 'missing')
    return officeResponse(200, this.dashboard(active.username, expires))
  }

  async checkPasskey(url, pending, grant, response) {
    const { username, invite, challenge } = pending
    const expected = {
      response, expectedChallenge: challenge, expectedOrigin: url.origin,
      expectedRPID: url.hostname, requireUserVerification: true,
    }
    try {
      if (invite) {
        if (invite !== grant.hash || grant.expires <= Date.now()) return false
        const result = await verifyRegistrationResponse(expected)
        if (!result.verified || !result.registrationInfo.userVerified) return false
        const { id, publicKey, counter } = result.registrationInfo.credential
        // Exactly one enrollment wins even when two browsers finish together.
        const inserted = this.one(`INSERT INTO credentials VALUES (?,?,?,?,?)
          ON CONFLICT(username) DO UPDATE SET grantHash=excluded.grantHash, id=excluded.id,
          publicKey=excluded.publicKey, counter=excluded.counter WHERE grantHash<>excluded.grantHash
          RETURNING id`, username, invite, id, publicKey.slice().buffer, counter)
        if (!inserted) return false
        this.sql.exec('DELETE FROM logins WHERE username=?', username)
        return true
      }

      const row = this.one('SELECT * FROM credentials WHERE username=? AND grantHash=?', username, grant.hash)
      if (!row || response?.id !== row.id) return false
      const result = await verifyAuthenticationResponse({
        ...expected, credential: { id: row.id, publicKey: new Uint8Array(row.publicKey), counter: row.counter },
      })
      if (!result.verified || !result.authenticationInfo.userVerified) return false
      return !!this.one('UPDATE credentials SET counter=? WHERE id=? AND counter=? RETURNING id',
        result.authenticationInfo.newCounter, row.id, row.counter)
    } catch {
      return false
    }
  }
}
