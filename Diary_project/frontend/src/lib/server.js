import { createClient } from '@supabase/supabase-js'

// Vite copies these from .env into the website, so only public values may go there.
const API_URL = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

if (SUPABASE_KEY.startsWith('sb_secret_')) {
  throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY contains the secret key. Replace it with the publishable key.')
}

export const canSync = Boolean(API_URL && SUPABASE_URL && SUPABASE_KEY)

// Supabase is used here only for signing in. Entries go through our own Python API.
export const auth = canSync ? createClient(SUPABASE_URL, SUPABASE_KEY).auth : null

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status // 0 means the API could not be reached
  }
}

async function callApi(path, token, options = {}) {
  let response
  try {
    response = await fetch(API_URL + path, {
      ...options,
      cache: 'no-store',
      signal: AbortSignal.timeout(90_000), // the free server needs about a minute to wake up
      headers: { Authorization: `Bearer ${token}`, ...options.headers },
    })
  } catch {
    throw new ApiError('Could not reach the diary server', 0)
  }
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = typeof body?.detail === 'string' ? body.detail : `Error ${response.status}`
    throw new ApiError(detail, response.status)
  }
  return body
}

export const getEntries = (token, since) => callApi(`/entries?since=${since}`, token)

export const saveEntries = (token, entries) =>
  callApi('/entries', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entries }),
  })
