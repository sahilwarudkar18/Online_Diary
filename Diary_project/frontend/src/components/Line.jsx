import { useState } from 'react'
import { DONE, IN_PROGRESS, NOT_STARTED } from '../lib/status.js'

const LOOK = {
  [NOT_STARTED]: { className: 'row', label: 'Start' },
  [IN_PROGRESS]: { className: 'row in-progress', label: 'In progress' },
  [DONE]: { className: 'row done', label: 'Done' },
}

// One written line: tick box, text, status and delete. Used by all four sections.
// `children` is an optional second line, such as the lesson count of a course.
function Line({ item, onChange, onDelete, children }) {
  // While you are typing, `draft` holds the text. Otherwise it is null and we show the saved text.
  const [draft, setDraft] = useState(null)
  const text = draft ?? item.t
  const isDone = item.s === DONE
  const look = LOOK[item.s]

  function saveDraft() {
    const cleaned = text.replace(/\s+/g, ' ').trim()
    if (cleaned && cleaned !== item.t) onChange({ t: cleaned })
    setDraft(null)
  }

  function handleKeyDown(event) {
    // isComposing is true while a Marathi keyboard is still building a letter.
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      event.currentTarget.blur()
    }
  }

  return (
    <div className={look.className}>
      <button
        className="tick"
        aria-pressed={isDone}
        aria-label={`Done: ${item.t}`}
        onClick={() => onChange({ s: isDone ? NOT_STARTED : DONE })}
      >
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M5 5.5 23 4.6 23.6 23 4.4 23.6Z" />
          <path className="half" d="M9 19 19 9" />
          <path className="check" d="M7 14 13 20 27 1" />
        </svg>
      </button>

      {/* data-text feeds a hidden copy in the CSS, which makes the box grow with long text. */}
      <div className="grow" data-text={text}>
        <textarea
          rows="1"
          maxLength="400"
          aria-label="Edit line"
          value={text}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={saveDraft}
          onKeyDown={handleKeyDown}
        />
      </div>

      <button
        className="status"
        disabled={isDone}
        onClick={() => onChange({ s: item.s === IN_PROGRESS ? NOT_STARTED : IN_PROGRESS })}
      >
        {look.label}
      </button>
      <button className="delete" aria-label={`Delete: ${item.t}`} onClick={onDelete}>
        ×
      </button>

      {children && <div className="details">{children}</div>}
    </div>
  )
}

export default Line
