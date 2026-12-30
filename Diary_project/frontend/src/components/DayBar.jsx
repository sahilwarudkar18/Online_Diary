import { addDays } from '../lib/dates.js'

function DayBar({ day, today, onChange }) {
  return (
    <>
      <div className="days">
        <button className="arrow" onClick={() => onChange(addDays(day, -1))} aria-label="Previous day">
          ‹
        </button>
        <input
          type="date"
          aria-label="Go to date"
          value={day}
          onChange={(event) => event.target.value && onChange(event.target.value)}
        />
        <button className="arrow" onClick={() => onChange(addDays(day, 1))} aria-label="Next day">
          ›
        </button>
      </div>
      {day !== today && <button onClick={() => onChange(today)}>Today</button>}
    </>
  )
}

export default DayBar
