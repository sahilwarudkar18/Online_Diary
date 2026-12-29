// Locking and unlocking entries with your passphrase. The format is the same as in version 1.
// Everything here happens in the browser. The passphrase never leaves it.

const toBytes = (text) => new TextEncoder().encode(text)

function toBase64(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(text)
}

const fromBase64 = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0))

// Turn the passphrase into two keys: `aes` locks entries, `mac` hides their names.
// 600,000 rounds make each guess slow for anyone trying to find the passphrase.
export async function makeKeys(passphrase, userId) {
  const base = await crypto.subtle.importKey('raw', toBytes(passphrase.normalize('NFKC')), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(`my-diary:${userId}`), iterations: 600_000 },
      base,
      512,
    ),
  )
  // `false` means JavaScript can use the key but can never read it back.
  return {
    aes: await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
    mac: await crypto.subtle.importKey('raw', bits.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
  }
}

// The database must not learn that an entry is, say, the notes of 29 December. So its id is scrambled too.
export async function hideId(keys, name) {
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', keys.mac, toBytes(name)))
  return toBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export async function lock(keys, id, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12)) // a fresh random start for every lock
  const locked = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: toBytes(id) },
      keys.aes,
      toBytes(JSON.stringify(value)),
    ),
  )
  const both = new Uint8Array(iv.length + locked.length)
  both.set(iv)
  both.set(locked, iv.length)
  return toBase64(both)
}

// Throws an error if the passphrase is wrong or the data was changed.
export async function unlock(keys, id, text) {
  const bytes = fromBase64(text)
  const opened = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: toBytes(id) },
    keys.aes,
    bytes.subarray(12),
  )
  return JSON.parse(new TextDecoder().decode(opened))
}
