// The backup file has the same format as version 1, so files from either version work in both.

const isDay = (value) => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
const LIST_KINDS = ['course', 'skill', 'goal']

// Is this really a diary entry? Never trust a file blindly.
export function isValid(kind, id, entry) {
  if (!entry || typeof entry !== 'object') return false
  if (!/^[\w-]{1,40}$/.test(id) || !Number.isFinite(entry.m)) return false
  if (entry.x) return true // a "deleted" mark
  if (kind === 'n') return isDay(id) && typeof entry.text === 'string'
  if (typeof entry.t !== 'string') return false
  return entry.k === 'task' ? isDay(entry.day) : LIST_KINDS.includes(entry.k)
}

export function makeBackup(saved) {
  return JSON.stringify({ app: 'my-diary', version: 1, items: saved.i, notes: saved.n })
}

// Returns a list of { kind, id, entry }. Throws an error if the file is not a diary backup.
export function readBackup(text) {
  const file = JSON.parse(text)
  if (file?.app !== 'my-diary') throw new Error('not a diary backup')
  return [
    ['i', file.items],
    ['n', file.notes],
  ].flatMap(([kind, entries]) =>
    Object.entries(entries ?? {})
      .filter(([id, entry]) => isValid(kind, id, entry))
      .map(([id, entry]) => ({ kind, id, entry })),
  )
}
