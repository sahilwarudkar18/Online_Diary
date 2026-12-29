import { useEffect, useRef, useState } from 'react'

function SyncPanel({ sync, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="panel" aria-labelledby="sync-title" onCancel={onClose}>
      <header>
        <h2 id="sync-title">Sync between devices</h2>
        <button onClick={onClose}>Close</button>
      </header>
      {sync.account ? (
        <>
          <p>Signed in as {sync.account}</p>
          <p role="status">{sync.status}</p>
          <div className="actions">
            <button onClick={sync.syncNow}>Sync now</button>
            <button onClick={sync.signOut}>Turn off on this device</button>
          </div>
          <p>Turning it off keeps the entries on this device.</p>
        </>
      ) : (
        <SignInForm onSignIn={sync.signIn} />
      )}
    </dialog>
  )
}

function SignInForm({ onSignIn }) {
  const [message, setMessage] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [mustRepeat, setMustRepeat] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const passphrase = form.get('passphrase')
    if (passphrase.length < 10) {
      setMessage('Use a passphrase of at least 10 characters.')
      return
    }

    setIsBusy(true)
    setMessage('Signing in… The server may need a minute to wake up.')
    try {
      const result = await onSignIn({
        email: form.get('email').trim(),
        password: form.get('password'),
        passphrase,
        repeated: form.get('repeated'), // null while that box is not shown
      })
      if (result === 'repeat') {
        setMustRepeat(true)
        setMessage('First time: type the passphrase again. If you forget it, nobody can unlock the online copy.')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>Your entries are locked with the passphrase before they leave this device.</p>
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <label>
        Diary passphrase
        <input name="passphrase" type="password" autoComplete="off" required />
      </label>
      {mustRepeat && (
        <label>
          Passphrase again
          <input name="repeated" type="password" autoComplete="off" required autoFocus />
        </label>
      )}
      <p className="message" role="status">
        {message}
      </p>
      <button className="primary" disabled={isBusy}>
        Sign in and sync
      </button>
    </form>
  )
}

export default SyncPanel
