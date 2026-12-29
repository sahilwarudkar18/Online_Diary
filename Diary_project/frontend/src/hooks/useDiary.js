import { useCallback, useEffect, useState } from 'react'
import { makeBackup, readBackup } from '../lib/backup.js'
import { NOT_STARTED } from '../lib/status.js'
import { canSave, loadDiary, saveEntry, watchOtherTabs } from '../lib/storage.js'

// Every entry carries `m`, the time it was last changed. Sync will use it later: the newest copy wins.
// A deleted entry is kept as { x: 1, m }, so that other devices can learn it was deleted.
function stamp(oldEntry, newEntry) {
  const m = Math.max(Date.now(), (oldEntry?.m ?? 0) + 1)
  return newEntry ? { ...newEntry, m } : { x: 1, m }
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

// All diary entries, and the only functions allowed to change them.
// Short names, as in version 1: k = kind, t = text, s = status, at = time it was written.
export function useDiary() {
  // i = items (tasks, courses, skills, goals), n = notes. We start with what was saved before.
  const [saved, setSaved] = useState(loadDiary)
  const [isSaving, setIsSaving] = useState(canSave)

  // Goes up with every change made here, so that sync knows there is something to send.
  const [changeCount, setChangeCount] = useState(0)

  const reload = useCallback(() => setSaved(loadDiary()), [])

  // An effect connects React to something outside it. Here: changes made in another tab.
  useEffect(() => watchOtherTabs(reload), [reload])

  function put(kind, id, entry) {
    const stamped = stamp(saved[kind][id], entry)
    setSaved((all) => ({ ...all, [kind]: { ...all[kind], [id]: stamped } }))
    setIsSaving(saveEntry(kind, id, stamped))
    setChangeCount((count) => count + 1)
  }

  const items = Object.entries(saved.i)
    .filter(([, entry]) => !entry.x)
    .map(([id, entry]) => ({ id, ...entry }))
    .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1))

  const notes = Object.entries(saved.n)
    .filter(([, note]) => note.text)
    .map(([day, note]) => ({ day, text: note.text }))
    .sort((a, b) => (a.day < b.day ? -1 : 1))

  return {
    items,
    notes,
    isSaving,
    changeCount,
    reload,

    addItem(fields) {
      put('i', newId(), { s: NOT_STARTED, at: Date.now(), ...fields })
    },

    changeItem({ id, ...item }, changes) {
      put('i', id, { ...item, ...changes })
    },

    deleteItem(item) {
      put('i', item.id, null)
    },

    noteFor(day) {
      return saved.n[day]?.text ?? ''
    },

    setNote(day, text) {
      put('n', day, { text })
    },

    backup() {
      return makeBackup(saved)
    },

    // Bring in entries from a backup file. The newer copy of each entry wins. Returns how many came in.
    restore(text) {
      const newer = readBackup(text).filter(({ kind, id, entry }) => entry.m > (saved[kind][id]?.m ?? 0))
      const next = { i: { ...saved.i }, n: { ...saved.n } }
      let allSaved = true
      for (const { kind, id, entry } of newer) {
        next[kind][id] = entry
        allSaved = saveEntry(kind, id, entry) && allSaved
      }
      setSaved(next)
      setIsSaving(allSaved)
      setChangeCount((count) => count + 1)
      return newer.length
    },
  }
}
