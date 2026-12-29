import { daysBetween } from '../lib/dates.js'
import { DONE } from '../lib/status.js'

function timeLeft(today, due) {
  const days = daysBetween(today, due)
  if (days > 1) return `${days} days left`
  if (days === 1) return '1 day left'
  if (days === 0) return 'Due today'
  return 'Date has passed'
}

// due = target date
function GoalDetails({ item, today, onChange }) {
  return (
    <>
      <label>
        Target date{' '}
        <input type="date" value={item.due ?? ''} onChange={(event) => onChange({ due: event.target.value })} />
      </label>
      {item.due && item.s !== DONE && timeLeft(today, item.due)}
    </>
  )
}

export default GoalDetails
