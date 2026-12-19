import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { promisify } from 'node:util'

// Usernames are case-sensitive. Only the offline provisioner writes accounts.
export const usernamePattern = /^[a-zA-Z][a-zA-Z0-9._-]{2,39}$/
const derive = promisify(scrypt)
const options = { N: 16384, r: 8, p: 5 }
const scheme = 'scrypt-v1'

export function isGrant(grant) {
  return grant?.scheme === scheme && typeof grant.salt === 'string' && /^[a-f0-9]{32}$/.test(grant.salt)
    && typeof grant.hash === 'string' && /^[a-f0-9]{64}$/.test(grant.hash)
}

export async function createGrant(password) {
  if (password.length < 15 || password.length > 256 || !password.trim()) {
    throw new Error('Use a password of 15 to 256 characters.')
  }
  const salt = randomBytes(16)
  const hash = await derive(password, salt, 32, options)
  return { scheme, salt: salt.toString('hex'), hash: hash.toString('hex') }
}

export async function verifyPassword(password, grant) {
  // Do the same amount of work for unlisted usernames.
  const salt = grant ? Buffer.from(grant.salt, 'hex') : Buffer.alloc(16)
  const expected = grant ? Buffer.from(grant.hash, 'hex') : Buffer.alloc(32)
  const actual = await derive(password, salt, 32, options)
  return timingSafeEqual(expected, actual) && Boolean(grant)
}
