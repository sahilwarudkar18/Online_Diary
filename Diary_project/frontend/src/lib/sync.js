import { isValid } from './backup.js'
import { hideId, lock, makeKeys, unlock } from './crypto.js'
import { loadKeys, storeKeys } from './keyStore.js'
import { merge } from './merge.js'
import { ApiError, auth, getEntries, saveEntries } from './server.js'
import { loadDiary, readSetting, removeSetting, saveEntry, writeSetting } from './storage.js'

const BATCH = 100 // the API accepts at most 100 entries at a time
const MAX_LOCKED = 200_000 // and at most this many letters in one entry
const OVERLAP = 50 // look back a little, in case two devices saved at the same moment

// The first row ever saved. If your passphrase can open it, the passphrase is right.
const CHECK_ID = 'check'

export class SignInError extends Error {}

// ---------- Signing in ----------

// Returns 'repeat' if this is the first device and the passphrase must be typed twice. Otherwise 'ok'.
export async function connect({ email, password, passphrase, repeated }) {
  const { data, error } = await auth.signInWithPassword({ email, password })
  if (error) throw new SignInError(explainLogin(error))

  try {
    const token = data.session.access_token
    const keys = await makeKeys(passphrase, data.user.id)

    let check = await findCheck(token)
    if (!check) {
      if (repeated === null) return 'repeat'
      if (repeated !== passphrase) throw new SignInError('The two passphrases are different.')
      await saveEntries(token, [{ id: CHECK_ID, data: await lock(keys, CHECK_ID, { ok: 1 }), m: 1 }])
      check = await findCheck(token) // read it back, in case another device was first
    }
    try {
      await unlock(keys, CHECK_ID, check.data)
    } catch {
      throw new SignInError('That passphrase does not match the one your diary was locked with.')
    }

    await storeKeys(keys)
    removeSetting('synced')
    removeSetting('cursor')
    writeSetting('account', data.user.email)
    return 'ok'
  } finally {
    if (!readSetting('account')) await auth.signOut({ scope: 'local' })
  }
}

function explainLogin(error) {
  if (error.code === 'invalid_credentials') return 'Wrong email or password.'
  if (error.code === 'email_not_confirmed') return 'This user is not confirmed yet in Supabase.'
  if (error.name === 'AuthRetryableFetchError') return 'Could not reach Supabase. Check your internet connection.'
  return error.message
}

async function findCheck(token) {
  let since = 0
  for (;;) {
    const { entries, more } = await getEntries(token, since)
    const check = entries.find((row) => row.id === CHECK_ID)
    if (check || !more) return check
    since = entries.at(-1).rev
  }
}

// ---------- Syncing ----------

// One full sync: bring in what is new, then send what changed here.
// Returns { changed, problems }: did this device's diary change, and how many entries were skipped.
export async function syncOnce() {
  const { data, error } = await auth.getSession()
  if (error?.name === 'AuthRetryableFetchError') throw new ApiError('Could not reach Supabase', 0)
  const keys = await loadKeys()
  if (!data.session || !keys) throw new ApiError('Please sign in again', 401)

  const token = data.session.access_token
  const pulled = await pull(token, keys)
  const skipped = await push(token, keys)
  return { changed: pulled.changed, problems: pulled.problems + skipped }
}

async function pull(token, keys) {
  const cursor = readSetting('cursor') ?? 0
  let since = Math.max(0, cursor - OVERLAP)
  let changed = false
  let problems = 0

  for (;;) {
    const { entries, more } = await getEntries(token, since)
    const opened = []
    for (const row of entries) {
      if (row.id === CHECK_ID) continue
      try {
        const { id: name, v: entry } = await unlock(keys, row.id, row.data)
        const kind = name[0]
        const id = name.slice(2)
        if (!isValid(kind, id, entry)) throw new Error('not a diary entry')
        opened.push({ kind, id, name, entry })
      } catch {
        problems += 1
      }
    }

    // From here to the end of the loop nothing waits, so your typing cannot get in between.
    const saved = loadDiary()
    const synced = readSetting('synced') ?? {}
    for (const { kind, id, name, entry: theirs } of opened) {
      const mine = saved[kind][id]
      const result = merge(kind, mine, theirs, synced[name])
      if (result !== mine) {
        if (!saveEntry(kind, id, result)) throw new ApiError('This browser’s storage is full')
        changed = true
      }
      if (result.m === theirs.m) synced[name] = theirs.m
    }
    writeSetting('synced', synced)

    if (entries.length > 0) {
      since = entries.at(-1).rev
      writeSetting('cursor', Math.max(cursor, since))
    }
    if (!more) return { changed, problems }
  }
}

async function push(token, keys) {
  const saved = loadDiary()
  const synced = readSetting('synced') ?? {}
  const waiting = []
  for (const kind of ['i', 'n']) {
    for (const [id, entry] of Object.entries(saved[kind])) {
      const name = `${kind}:${id}`
      if (Number.isFinite(entry.m) && synced[name] !== entry.m) waiting.push({ name, entry })
    }
  }

  let skipped = 0
  for (let i = 0; i < waiting.length; i += BATCH) {
    const rows = []
    const sent = []
    for (const { name, entry } of waiting.slice(i, i + BATCH)) {
      const id = await hideId(keys, name)
      const data = await lock(keys, id, { id: name, v: entry })
      if (data.length > MAX_LOCKED) {
        skipped += 1
        continue
      }
      rows.push({ id, data, m: entry.m })
      sent.push([name, entry.m])
    }
    if (rows.length === 0) continue
    await saveEntries(token, rows)
    writeSetting('synced', { ...readSetting('synced'), ...Object.fromEntries(sent) })
  }
  return skipped
}
