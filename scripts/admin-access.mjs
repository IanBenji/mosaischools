// Run from a trusted developer machine. Only the invitation digest goes to the Worker.
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const [action, username, scope] = process.argv.slice(2)
const local = scope === '--local'
if (!['invite','revoke'].includes(action) || !username || !/^[a-z][a-z0-9._-]{2,39}$/.test(username)
    || (scope && !local && scope !== '--first')) {
  console.error('Usage: npm run admin:access -- invite|revoke username [--local]')
  process.exit(1)
}
const directory = join(homedir(), '.mosai-office')
const file = local ? '.dev.vars' : join(directory, 'access.json')
const previous = existsSync(file) ? readFileSync(file, 'utf8') : ''
const binding = /^ADMIN_ACCESS='([^'\r\n]+)'\r?$/m
if (local && /^ADMIN_ACCESS\s*=/m.test(previous) && !binding.test(previous)) {
  throw new Error('Existing ADMIN_ACCESS in .dev.vars needs manual review. No changes made.')
}
const source = local ? previous.match(binding)?.[1] : previous
const grants = source ? JSON.parse(source) : {}
if (!local && !previous && process.argv[5] !== '--first') {
  throw new Error('No production access list here. Restore the current list first, or use --first for a new installation.')
}
let invitation
if (action === 'invite') {
  invitation = randomBytes(32).toString('base64url')
  grants[username] = {
    hash: createHash('sha256').update(invitation).digest('base64'),
    expires: Date.now() + 24 * 3600_000,
  }
} else {
  if (!Object.hasOwn(grants, username)) throw new Error('Username not found')
  delete grants[username]
}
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
if (invitation) {
  console.log('One-time setup code for ' + username + ' (valid for 24 hours). Share privately.')
  console.log(invitation)
}
