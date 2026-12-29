import { addDays } from '../lib/dates.js'

function DayBar({ day, today, onChange }) {
  return (
    <>
      <button onClick={() => onChange(addDays(day, -1))} aria-label="Previous day">
        ‹ Prev
      </button>
      <input
        type="date"
        aria-label="Go to date"
        value={day}
        onChange={(event) => event.target.value && onChange(event.target.value)}
      />
      <button onClick={() => onChange(addDays(day, 1))} aria-label="Next day">
        Next ›
      </button>
      <button onClick={() => onChange(today)}>Today</button>
    </>
  )
}

export default DayBar
