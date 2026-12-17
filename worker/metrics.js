const allowed = new Set([
  'page_view', 'whatsapp_click', 'phone_click', 'directions_click', 'visit_request',
  'application_start', 'application_submit', 'document_open', 'calendar_download', 'donation_pledge',
])

export async function metrics(request, env, ctx) {
  const empty = () => new Response(null, { status: 204 })
  if (!env.GA_API_SECRET || !env.GA_MEASUREMENT_ID) return empty()
  if (request.method !== 'POST' || request.headers.get('Origin') !== new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.startsWith('application/json') ||
      Number(request.headers.get('Content-Length')) > 600) return new Response(null, { status: 400 })
  const { name, path, client, start, campus } = await request.json().catch(() => null) || {}
  if (!allowed.has(name) || typeof path !== 'string' || !/^\/[a-z0-9/-]*$/.test(path) ||
      typeof client !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(client) ||
      !Number.isInteger(start) || Math.abs(Date.now()/1000 - start) > 86400) return empty()
  // The sitemap is output by the same build. No arbitrary URLs, form values or query strings.
  const location = 'https://www.mosaischools.com' + path
  const sitemap = await env.ASSETS.fetch(new URL('/sitemap.xml', request.url))
  if (!(await sitemap.text()).includes('<loc>' + location + '</loc>')) return empty()
  const params = { session_id: start, page_location: location }
  if (['nalugala','bunono'].includes(campus)) params.campus = campus
  const query = new URLSearchParams({ measurement_id: env.GA_MEASUREMENT_ID, api_secret: env.GA_API_SECRET })
  ctx.waitUntil(fetch('https://www.google-analytics.com/mp/collect?' + query, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: client, events: [{ name, params }] }),
  }).catch(() => {}))
  return empty()
}