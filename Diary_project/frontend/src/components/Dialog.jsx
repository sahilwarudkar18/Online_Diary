import { useEffect, useId, useRef } from 'react'

// A window on top of the diary, with a title and a Close button. Used by Search and Sync.
function Dialog({ title, onClose, children }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="panel" aria-labelledby={titleId} onCancel={onClose}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button onClick={onClose}>Close</button>
      </header>
      {children}
    </dialog>
  )
}

export default Dialog
