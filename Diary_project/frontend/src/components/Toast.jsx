import { useEffect } from 'react'

// A small message at the bottom with an Undo button. It goes away after 7 seconds.
function Toast({ message, onUndo, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 7000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="toast" role="status">
      {message}
      <button onClick={onUndo}>Undo</button>
    </div>
  )
}

export default Toast
