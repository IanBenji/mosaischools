// Offline staff provisioning. Never serve the private handoff files as assets.
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { generateSecret, generateURI } from 'otplib'
import QRCode from 'qrcode'
import { usernamePattern } from '../worker/accounts.js'

const [action, username, scope] = process.argv.slice(2)
const local = scope === '--local'
if (!['create', 'rotate', 'revoke'].includes(action) || !username || !usernamePattern.test(username)
    || process.argv.length > 5 || (scope && !local && scope !== '--first')) {
  throw new Error('Usage: npm run admin:access -- create|rotate|revoke username [--local|--first]')
}
const directory = join(homedir(), '.mosai-office')
const file = local ? '.dev.vars' : join(directory, 'access.json')
const previous = existsSync(file) ? readFileSync(file, 'utf8') : ''
const binding = /^ADMIN_ACCESS='([^'\r\n]+)'\r?$/m
if (local && /^\s*ADMIN_ACCESS\s*=/m.test(previous) && !binding.test(previous)) {
  throw new Error('Existing ADMIN_ACCESS in .dev.vars needs manual review. No changes made.')
}
if (!local && !previous && scope !== '--first') {
  throw new Error('Restore the current production access list or use --first for a new installation.')
}
if (scope === '--first' && (previous || action !== 'create')) {
  throw new Error('Use --first only to initialize a new production access list.')
}
const source = local ? previous.match(binding)?.[1] : previous
const grants = source ? JSON.parse(source) : {}
if (!grants || typeof grants !== 'object' || Array.isArray(grants)) throw new Error('Invalid access list')
const exists = Object.hasOwn(grants, username)
if (action === 'create' && exists) throw new Error('Username already exists. Use rotate to replace credentials.')
if (action !== 'create' && !exists) throw new Error('Username not found')

let handoff
if (action === 'revoke') {
  delete grants[username]
} else {
  const accessKey = randomBytes(32).toString('base64url')
  const totp = generateSecret({ length: 20 })
  const issuer = local ? 'MOSAI Schools Local' : 'MOSAI Schools'
  const uri = generateURI({ issuer, label: username, secret: totp })
  const image = await QRCode.toDataURL(uri, { width: 320, margin: 4 })
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  handoff = mkdtempSync(join(directory, local ? 'local-' : 'staff-'))
  writeFileSync(join(handoff, 'access-key.txt'), accessKey + '\n', { mode: 0o600 })
  writeFileSync(join(handoff, 'authenticator.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>${issuer} · Private authenticator details</title>
<style>
body{margin:0;background:#f3f6fa;color:#112f53;font:16px/1.55 system-ui,sans-serif}
main{max-width:30rem;margin:2rem auto;padding:1.6rem;background:white;border-radius:.75rem}
strong{color:#a52132}h1{font-size:1.65rem;line-height:1.2}
img{display:block;width:min(100%,320px);margin:auto}code{overflow-wrap:anywhere}
</style></head><body><main>
<strong>${issuer} · Private</strong>
<h1>Authenticator for ${username}</h1>
<p>In your authenticator app, add an account and scan this QR code once. Enter the six-digit code the app displays each time you sign in.</p>
<img alt="Private authenticator QR code" src="${image}">
<details><summary>Enter the setup key manually</summary>
<p>Choose a time-based code. Use ${username} as the account name.</p><code>${totp}</code></details>
<p>Keep this file private. After verifying sign-in, remove this copy and store your access key separately.</p>
</main></body></html>`, { mode: 0o600 })
  grants[username] = { hash: createHash('sha256').update(accessKey).digest('base64'), totp }
}
const config = JSON.stringify(grants)
if (local) {
  const line = "ADMIN_ACCESS='" + config + "'"
  writeFileSync(file, binding.test(previous) ? previous.replace(binding, line) : previous + '\n' + line + '\n', { mode: 0o600 })
  console.log('Local access list updated. Restart the local Worker.')
} else {
  writeFileSync(file, config, { mode: 0o600 })
  console.log('Set the Worker secret ADMIN_ACCESS to the contents of ' + file + ' to apply this access list.')
}
if (handoff) console.log('Private files for ' + username + ' in ' + handoff)
