import { useCallback, useEffect, useRef, useState } from 'react'
import { forgetKeys } from '../lib/keyStore.js'
import { auth, canSync } from '../lib/server.js'
import { readSetting, removeSetting } from '../lib/storage.js'
import { connect, syncOnce } from '../lib/sync.js'

// Keeps this device and the server the same, without getting in the way of writing.
export function useSync({ reload, changeCount }) {
  const [account, setAccount] = useState(() => (canSync ? readSetting('account') : null))
  const [status, setStatus] = useState('')
  const isRunning = useRef(false)
  const runAgain = useRef(false)

  const syncNow = useCallback(async () => {
    if (!canSync || !readSetting('account')) return
    if (isRunning.current) {
      runAgain.current = true
      return
    }
    isRunning.current = true
    setStatus('Syncing…')
    try {
      do {
        runAgain.current = false
        // The lock stops two tabs from syncing at the same time.
        const { changed, problems } = await navigator.locks.request('diary-sync', syncOnce)
        if (changed) reload()
        setStatus(problems ? `Synced, but ${problems} could not be synced` : 'Synced')
      } while (runAgain.current)
    } catch (error) {
      if (error.status === 401) {
        removeSetting('account')
        setAccount(null)
        setStatus('Please sign in to sync again')
      } else if (error.status === 0) {
        setStatus('Saved here, waiting for a connection')
      } else {
        setStatus(`Saved here, sync failed: ${error.message}`)
      }
    } finally {
      isRunning.current = false
    }
  }, [reload])

  // Sync soon after you write. The short wait groups fast typing into one sync.
  useEffect(() => {
    const timer = setTimeout(syncNow, changeCount === 0 ? 0 : 1500)
    return () => clearTimeout(timer)
  }, [changeCount, syncNow])

  // Also sync when the internet comes back, when you return to the diary, and once a minute.
  useEffect(() => {
    const syncIfVisible = () => document.hidden || syncNow()
    const timer = setInterval(syncIfVisible, 60_000)
    window.addEventListener('online', syncIfVisible)
    document.addEventListener('visibilitychange', syncIfVisible)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', syncIfVisible)
      document.removeEventListener('visibilitychange', syncIfVisible)
    }
  }, [syncNow])

  async function signIn(details) {
    const result = await connect(details)
    if (result === 'ok') {
      setAccount(readSetting('account'))
      syncNow()
    }
    return result
  }

  // The entries stay on this device. Only the login and the keys are removed.
  async function signOut() {
    for (const name of ['account', 'synced', 'cursor']) removeSetting(name)
    setAccount(null)
    setStatus('')
    await forgetKeys()
    await auth.signOut({ scope: 'local' })
  }

  return { canSync, account, status, syncNow, signIn, signOut }
}
