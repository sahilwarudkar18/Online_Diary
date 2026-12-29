import { format, weekOf } from '../lib/dates.js'
import { DONE } from '../lib/status.js'

// Seven small days. The bar under a date fills up as that day's tasks are finished.
function WeekStrip({ day, tasks, onPick }) {
  return (
    <div className="week">
      {weekOf(day).map((weekDay) => {
        const dayTasks = tasks.filter((task) => task.day === weekDay)
        const done = dayTasks.filter((task) => task.s === DONE).length
        return (
          <button
            key={weekDay}
            aria-current={weekDay === day}
            aria-label={format(weekDay, { weekday: 'long', day: 'numeric', month: 'long' })}
            onClick={() => onPick(weekDay)}
          >
            {format(weekDay, { weekday: 'short' })}
            <b>{format(weekDay, { day: 'numeric' })}</b>
            {dayTasks.length > 0 && (
              <span className="progress">
                <span style={{ width: `${(100 * done) / dayTasks.length}%` }} />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default WeekStrip
