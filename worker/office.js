import { NobleCryptoPlugin, verify } from 'otplib'
import { usernamePattern } from './accounts.js'
import { validateUpdate } from './updates.js'
import { schoolDay, publicationState } from '../src/lib/publication.js'
import seeds from '../src/content/officeSeed.json' with { type: 'json' }
import { readUpload, serveFile, storeFile } from './files.js'

const minute = 60_000
const idle = 30 * minute
const lifetime = 8 * 60 * minute
const sessionName = '__Host-mosai-office'
const verifier = new NobleCryptoPlugin()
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
      usernamePattern.test(name) && /^[a-zA-Z0-9+/]{43}=$/.test(grant?.hash) && typeof grant.totp === 'string' && /^[A-Z2-7]{32}$/.test(grant.totp)))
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
// access to draft rows, credentials or sessions.
export async function officeRoute(request, env) {
  const url = new URL(request.url)
  const feed = url.pathname === '/api/updates' || url.pathname.startsWith('/api/files/')
  const read = feed || url.pathname === '/api/admin/session' || url.pathname.startsWith('/api/admin/preview/')
  if (request.method !== (read ? 'GET' : 'POST')) return fail(405, 'method')
  if (!feed) {
    if (!read && !['/api/admin/login', '/api/admin/logout', '/api/admin/save', '/api/admin/remove'].includes(url.pathname)) {
      return fail(404, 'missing')
    }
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
      CREATE TABLE IF NOT EXISTS used_codes (grantHash TEXT PRIMARY KEY, step INTEGER);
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
    this.sql.exec('DELETE FROM logins WHERE expires<=? OR deadline<=?', now, now)
    this.sql.exec('DELETE FROM limits WHERE until<=?', now)
    const ip = request.headers.get('CF-Connecting-IP') || 'local'
    const session = await digest(url.origin + readCookie(request, sessionName))
    if (path === '/api/admin/login') {
      if (this.limited('login:' + ip, now, 5 * minute, 15)) return fail(429, 'slow_down')
      const { username, accessKey, code } = data
      if (typeof username !== 'string' || !usernamePattern.test(username) ||
          typeof accessKey !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(accessKey) ||
          typeof code !== 'string' || !/^[0-9]{6}$/.test(code)) return fail(401, 'login')
      const grant = Object.hasOwn(grants, username) ? grants[username] : null
      const hash = await digest(accessKey)
      // Keep credential checks and error messages uniform for unlisted usernames.
      const keyMatches = verifier.constantTimeEqual(encode(hash), encode(grant?.hash ?? '0'.repeat(44)))
      const result = await verify({
        secret: grant?.totp ?? 'A'.repeat(32), token: code, epochTolerance: [5, 0],
      })
      if (!grant || !keyMatches) return fail(401, 'login')
      if (this.limited('code:' + grant.hash, now, 5 * minute, 10)) return fail(429, 'slow_down')
      if (!result.valid) return fail(401, 'login')

      const fresh = token()
      const key = await digest(url.origin + fresh)
      // Claim a time step once, even for simultaneous submissions.
      const accepted = this.storage.transactionSync(() => {
        const claimed = this.one(`INSERT INTO used_codes VALUES (?, ?)
          ON CONFLICT(grantHash) DO UPDATE SET step=excluded.step WHERE step<excluded.step
          RETURNING step`, grant.hash, result.timeStep)
        if (!claimed) return false
        this.sql.exec('DELETE FROM logins WHERE hash=?', session)
        this.sql.exec('INSERT INTO logins VALUES (?,?,?,?,?)', key, username, grant.hash, now + idle, now + lifetime)
        return true
      })
      if (!accepted) return fail(401, 'login')
      return officeResponse(200, { signedIn: true }, [cookie(sessionName, fresh, lifetime / 1000)])
    }

    if (path === '/api/admin/logout') {
      this.sql.exec('DELETE FROM logins WHERE hash=?', session)
      return officeResponse(200, { signedOut: true }, [cookie(sessionName, '', 0)])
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
}
