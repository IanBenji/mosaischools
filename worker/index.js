import { managedPage } from './content.js'
import { metrics } from './metrics.js'
import { officeRoute } from './office.js'
export { SchoolOffice } from './office.js'
/*
 * MOSAI Schools Worker.
 *
 * Serves the built site, school office, public updates, analytics and contact form.
 *
 *   POST /api/contact  { from_name, from_email, phone, subject, message, website }
 *
 * The message is emailed to the inbox in the MAIL_TO secret (via the `MAIL`
 * send_email binding; it must be a verified Email Routing address) with the
 * visitor's address as Reply-To, so the office can reply straight from Gmail.
 * Needs Cloudflare Email Routing enabled on mosaischools.com.
 */
import { EmailMessage } from 'cloudflare:email'

const FROM_ADDR = 'website@mosaischools.com'
const FROM_NAME = 'MOSAI Schools'
const ALLOWED_ORIGINS = [
  'https://mosaischools.com',
  'https://www.mosaischools.com',
  'https://mosaischools.benjaminsian132.workers.dev',
]
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/* Strip anything that could break out of a mail header, then trim to length. */
const clean = (v, max = 200) =>
  String(v ?? '').replace(/[\r\n\0]+/g, ' ').trim().slice(0, max)

const cleanBody = (v, max = 5000) =>
  String(v ?? '').replace(/\0/g, '').replace(/\r\n?/g, '\n').trim().slice(0, max)

/* UTF-8 safe base64 */
const b64 = (s) => {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

/* RFC 2047 encoded-word, so names and subjects with accents survive. */
const encWord = (s) => (/^[\x20-\x7E]*$/.test(s) ? s.replace(/"/g, "'") : `=?UTF-8?B?${b64(s)}?=`)

function buildMime({ to, replyName, replyEmail, subject, text }) {
  const body = b64(text).replace(/.{1,76}/g, '$&\r\n')
  return [
    `From: "${FROM_NAME}" <${FROM_ADDR}>`,
    `To: <${to}>`,
    `Reply-To: "${encWord(replyName)}" <${replyEmail}>`,
    `Subject: ${encWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@mosaischools.com>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
  ].join('\r\n')
}

async function handleContact(request, env) {
  const origin = request.headers.get('Origin')
  if (origin && !ALLOWED_ORIGINS.includes(origin)) return json(403, { ok: false, error: 'origin' })
  if (Number(request.headers.get('Content-Length') || 0) > 20000) return json(413, { ok: false, error: 'too_large' })

  let data
  try { data = await request.json() } catch { return json(400, { ok: false, error: 'bad_json' }) }

  // Honeypot: real visitors leave this hidden field empty. Pretend success.
  if (data.website) return json(200, { ok: true })

  const name    = clean(data.from_name, 100)
  const email   = clean(data.from_email, 200)
  const phone   = clean(data.phone, 40)
  const subject = clean(data.subject, 120) || 'Website message'
  if (String(data.message).length > 5000) return json(413, { ok: false, error: 'too_long' })
  const message = cleanBody(data.message)

  if (!name || !message || !EMAIL_RE.test(email)) return json(400, { ok: false, error: 'invalid' })

  const text = [
    `New message from the MOSAI Schools website`,
    ``,
    `Name:    ${name}`,
    `Email:   ${email}`,
    `Phone:   ${phone || 'Not given'}`,
    `Subject: ${subject}`,
    ``,
    message,
    ``,
    `--`,
    `Press Reply to answer ${name} directly.`,
  ].join('\n')

  // Try the school inbox first; if that fails (e.g. the address is not yet a
  // verified Email Routing destination), fall back to the optional
  // MAIL_FALLBACK secret so no message is lost.
  const inboxes = [env.MAIL_TO, env.MAIL_FALLBACK].filter(Boolean)
  let sent = false
  for (const to of inboxes) {
    try {
      const raw = buildMime({ to, replyName: name, replyEmail: email, subject: `[Website] ${subject}`, text })
      await env.MAIL.send(new EmailMessage(FROM_ADDR, to, raw))
      sent = true
      break
    } catch (err) {
      console.error(`send_email to ${to} failed:`, err?.message || err)
    }
  }
  if (!sent) return json(502, { ok: false, error: 'send_failed' })
  return json(200, { ok: true })
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/admin/') || url.pathname.startsWith('/api/files/') || url.pathname === '/api/updates') return officeRoute(request, env)
    if (url.pathname === '/api/metrics') return metrics(request, env, ctx)
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return json(405, { ok: false, error: 'method' })
      return handleContact(request, env)
    }
    if (url.pathname.startsWith('/api/')) return json(404, { ok: false, error: 'not_found' })
    if (['GET', 'HEAD'].includes(request.method) &&
        ['mosaischools.com', 'www.mosaischools.com'].includes(url.hostname)) {
      const canonical = new URL(url)
      canonical.protocol = 'https:'
      canonical.hostname = 'www.mosaischools.com'
      canonical.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/'
      if (canonical.href !== url.href) return Response.redirect(canonical.href, 301)
    }
    const page = await managedPage(request, env)
    if (page) return page
    const response = await env.ASSETS.fetch(request)
    if (!/^\/admin(?:\.html|\/.*)?$/i.test(url.pathname)) return response
    const secure = new Response(response.body, response)
    secure.headers.set('Cache-Control', 'private, no-store')
    secure.headers.set('X-Frame-Options', 'DENY')
    secure.headers.set('X-Content-Type-Options', 'nosniff')
    secure.headers.set('Referrer-Policy', 'no-referrer')
    secure.headers.set('X-Robots-Tag', 'noindex, nofollow')
    secure.headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
    return secure
  },
}
