// Saving in the browser's own storage (localStorage), which stays after a refresh or restart.
// Each entry has its own key, the same as in version 1:
//   diary:i:<id>   one task, course, skill or goal
//   diary:n:<day>  the notes of one day

const KEY = /^diary:([in]):(.+)$/

// Read everything that was saved.
export function loadDiary() {
  const saved = { i: {}, n: {} }
  try {
    for (const key of Object.keys(localStorage)) {
      const [, kind, id] = KEY.exec(key) ?? []
      if (!kind) continue
      try {
        const entry = JSON.parse(localStorage.getItem(key))
        if (entry && typeof entry === 'object') saved[kind][id] = entry
      } catch {
        // One damaged entry must not stop the rest of the diary from opening.
      }
    }
  } catch {
    // The browser is blocking storage. canSave() below tells the user.
  }
  return saved
}

// Save one entry. Returns false if the browser refused.
export function saveEntry(kind, id, entry) {
  try {
    localStorage.setItem(`diary:${kind}:${id}`, JSON.stringify(entry))
    return true
  } catch {
    return false
  }
}

export function canSave() {
  try {
    localStorage.setItem('diary:test', '1')
    localStorage.removeItem('diary:test')
    return true
  } catch {
    return false
  }
}

// Run `onChange` when the diary is changed in another tab. Returns a function that stops listening.
export function watchOtherTabs(onChange) {
  const listener = (event) => {
    if (event.key === null || KEY.test(event.key)) onChange()
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}

// Small facts that sync needs to remember, such as who is signed in.
export function readSetting(name) {
  try {
    return JSON.parse(localStorage.getItem(`diary:${name}`))
  } catch {
    return null
  }
}

export function writeSetting(name, value) {
  localStorage.setItem(`diary:${name}`, JSON.stringify(value))
}

export function removeSetting(name) {
  localStorage.removeItem(`diary:${name}`)
}
