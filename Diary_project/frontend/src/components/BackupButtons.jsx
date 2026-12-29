import { useRef, useState } from 'react'
import { toDay } from '../lib/dates.js'

function BackupButtons({ diary }) {
  const [message, setMessage] = useState('')
  const fileInput = useRef(null)

  function save() {
    const file = new Blob([diary.backup()], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = `my-diary-${toDay(new Date())}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
    setMessage('Backup saved to your downloads. It is not locked, so keep it private.')
  }

  async function restore(event) {
    const file = event.target.files[0]
    event.target.value = '' // so the same file can be picked again
    if (!file) return
    try {
      const count = diary.restore(await file.text())
      setMessage(count ? `${count} ${count === 1 ? 'entry' : 'entries'} brought in from the backup` : 'Everything in that backup is already here')
    } catch {
      setMessage('That file is not a diary backup.')
    }
  }

  return (
    <div className="backup">
      <span role="status">{message}</span>
      <button onClick={save}>Save backup</button>
      <button onClick={() => fileInput.current.click()}>Restore backup</button>
      <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={restore} />
    </div>
  )
}

export default BackupButtons
