import { useState } from 'react'
import Dialog from './Dialog.jsx'
import { format } from '../lib/dates.js'
import { search } from '../lib/search.js'

const KINDS = { course: 'Courses', skill: 'Skills', goal: 'Goals' }
const LONG_DATE = { day: 'numeric', month: 'long', year: 'numeric' }

function whereIs({ kind, day }) {
  if (kind === 'note') return `Notes, ${format(day, LONG_DATE)}`
  return kind === 'task' ? format(day, LONG_DATE) : KINDS[kind]
}

function SearchPanel({ diary, onOpenDay, onOpenSection, onClose }) {
  const [query, setQuery] = useState('')
  const results = search(diary, query)

  function open(result) {
    onClose()
    if (result.day) onOpenDay(result.day)
    else onOpenSection(result.kind)
  }

  return (
    <Dialog title="Search" onClose={onClose}>
      <input
        type="search"
        placeholder="Search every page"
        aria-label="Search every page"
        autoComplete="off"
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="results">
        {results.map((result) => (
          <button key={result.id} onClick={() => open(result)}>
            {result.text}
            <span>{whereIs(result)}</span>
          </button>
        ))}
      </div>
      {query.trim() && results.length === 0 && <p>Nothing in the diary matches that.</p>}
    </Dialog>
  )
}

export default SearchPanel
