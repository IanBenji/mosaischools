const messages = {
  username: 'Enter your assigned username.',
  invite: 'This setup code is invalid, expired or already used. Ask the site owner for a new code.',
  passkey: 'The passkey could not be verified for that username. Please try again.',
  session: 'Your session has ended. Sign in again to continue.',
  slow_down: 'Too many attempts. Wait a few minutes and try again.',
  invalid: 'Check the dates and fields. Links must use HTTPS or start with a single slash.',
  expired: 'The last day has passed. Update the dates before publishing.',
  duplicate: 'An article already has this address. Try a different title.',
  upload: 'Check the file format and size. The maximum is 5 MB.',
  full: 'The office has reached 200 updates. Remove an old update before adding another.',
  conflict: 'This update has changed in another session. Refresh before editing it again.',
  configuration: 'Staff access is not configured. Ask the site owner to set up the school office.',
  origin: 'Open the school office directly on the school website to sign in.',
}

export async function office(action, data) {
  const upload = data instanceof FormData
  const res = await fetch('/api/admin/' + action, {
    method: data ? 'POST' : 'GET',
    headers: { 'X-Mosai-Office': '1', ...(data && !upload && { 'Content-Type': 'application/json' }) },
    ...(data && { body: upload ? data : JSON.stringify(data) }),
    credentials: 'same-origin', cache: 'no-store', redirect: 'error',
  })
  const result = await res.json().catch(() => null)
  if (!res.ok || !result) {
    const error = new Error(messages[result?.error] || 'The school office is unavailable. Please try again shortly.')
    error.reason = result?.error
    throw error
  }
  return result
}
