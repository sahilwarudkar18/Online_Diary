import { useState } from 'react'

function AddLine({ placeholder, onAdd }) {
  const [text, setText] = useState('')

  function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    const cleaned = text.trim()
    if (!cleaned) return
    onAdd(cleaned)
    setText('')
  }

  return (
    <form className="add" onSubmit={handleSubmit}>
      <input
        value={text}
        maxLength="400"
        autoComplete="off"
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => setText(event.target.value)}
      />
      <button>Add</button>
    </form>
  )
}

export default AddLine
