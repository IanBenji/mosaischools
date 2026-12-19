import { publicationState, slugFor } from '../src/lib/publication.js'

const maxBytes = 5 * 1024 * 1024
const chunk = 512 * 1024
const types = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
}

function matches(bytes, extension) {
  const prefix = String.fromCharCode(...bytes.subarray(0, 12))
  if (extension === 'jpg') return prefix.startsWith('\xff\xd8\xff')
  if (extension === 'png') return prefix.startsWith('\x89PNG\r\n\x1a\n')
  if (extension === 'webp') return prefix.startsWith('RIFF') && prefix.endsWith('WEBP')
  if (extension === 'pdf') return prefix.startsWith('%PDF-') && new TextDecoder().decode(bytes.slice(-1024)).includes('%%EOF')
  if (extension !== 'docx' || !prefix.startsWith('PK\x03\x04')) return false
  // Check the Office package directory without extracting or executing any content.
  const directory = new TextDecoder().decode(bytes.slice(-262144))
  return directory.includes('[Content_Types].xml') && directory.includes('word/document.xml') &&
    !/vbaProject\.bin/i.test(directory)
}

export async function readUpload(request) {
  const limit = maxBytes + 262144
  if (Number(request.headers.get('Content-Length')) > limit) return null
  const reader = request.body?.getReader()
  if (!reader) return null
  const chunks = []
  let size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) { await reader.cancel(); return null }
    chunks.push(value)
  }
  const multipart = await new Response(new Blob(chunks), {
    headers: { 'Content-Type': request.headers.get('Content-Type') },
  }).formData()
  const data = JSON.parse(multipart.get('payload'))
  const file = multipart.get('file')
  if (!data || !file?.size || file.size > maxBytes) return null
  const extension = file.name.split('.').pop().toLowerCase().replace(/^jpeg$/, 'jpg')
  const allowed = data.kind === 'documents' ? ['pdf','docx'] : data.kind === 'articles' ? ['jpg','png','webp'] : []
  if (!allowed.includes(extension)) return null
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!matches(bytes, extension)) return null
  return { data, file: { bytes, extension, url: '/api/files/' + crypto.randomUUID() + '.' + extension } }
}

export function storeFile(sql, id, file) {
  sql.exec('DELETE FROM office_files WHERE item=?', id)
  if (!file) return
  for (let offset = 0; offset < file.bytes.length; offset += chunk) {
    sql.exec('INSERT INTO office_files VALUES (?,?,?,?)', id, file.url, offset, file.bytes.slice(offset, offset + chunk).buffer)
  }
}

export function serveFile(office, path, { staffPreview = false, head = false } = {}) {
  const file = office.one('SELECT item FROM office_files WHERE url=? LIMIT 1', path)
  const row = file && office.one('SELECT * FROM updates WHERE id=?', file.item)
  if (!row) return new Response(null, { status: 404 })
  const fields = JSON.parse(row.fields)
  if (!staffPreview && publicationState({ ...row, fields }) !== 'Published') return new Response(null, { status: 404 })
  const extension = path.split('.').pop()
  const parts = head ? [] : office.sql.exec('SELECT bytes FROM office_files WHERE item=? ORDER BY position', row.id).toArray()
  const name = (slugFor(fields.title) || 'mosai') + '.' + extension
  return new Response(head ? null : new Blob(parts.map(x => x.bytes)), { headers: {
    'Content-Type': types[extension],
    'Content-Disposition': (row.kind === 'documents' ? 'attachment' : 'inline') + '; filename="' + name + '"',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cache-Control': 'no-store',
  } })
}
