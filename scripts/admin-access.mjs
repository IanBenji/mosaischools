// Offline provisioning only. Never accept passwords in command arguments.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { createGrant, usernamePattern } from '../worker/accounts.js'

async function readPassword() {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal for staff passwords.')
  // Give readline a silent output so neither the prompt history nor the
  // terminal transcript contains the password.
  const output = new Writable({ write(_chunk, _encoding, done) { done() } })
  const reader = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 })
  try {
    process.stdout.write('Password (hidden): ')
    const password = await reader.question('')
    process.stdout.write('\nConfirm password (hidden): ')
    const confirmation = await reader.question('')
    if (password !== confirmation) throw new Error('Passwords differ. No changes made.')
    return password
  } finally {
    reader.close()
    process.stdout.write('\n')
  }
}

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

if (action === 'revoke') delete grants[username]
else grants[username] = await createGrant(await readPassword())

const config = JSON.stringify(grants)
if (local) {
  const line = "ADMIN_ACCESS='" + config + "'"
  writeFileSync(file, binding.test(previous) ? previous.replace(binding, line) : previous + '\n' + line + '\n', { mode: 0o600 })
  console.log('Local access list updated. Restart the local Worker.')
} else {
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  writeFileSync(file, config, { mode: 0o600 })
  console.log('Set the Worker secret ADMIN_ACCESS to the contents of ' + file + ' to apply this access list.')
}
