// Remembers the keys on this device, so you type the passphrase only once.
// localStorage holds only text. IndexedDB can hold a key without ever revealing it.

function run(mode, action) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open('diary', 1)
    opening.onupgradeneeded = () => opening.result.createObjectStore('keys')
    opening.onerror = () => reject(opening.error)
    opening.onsuccess = () => {
      const db = opening.result
      const transaction = db.transaction('keys', mode)
      const request = action(transaction.objectStore('keys'))
      transaction.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      transaction.onabort = () => {
        db.close()
        reject(transaction.error)
      }
    }
  })
}

export const loadKeys = () => run('readonly', (store) => store.get('k'))
export const storeKeys = (keys) => run('readwrite', (store) => store.put(keys, 'k'))
export const forgetKeys = () => run('readwrite', (store) => store.delete('k'))
