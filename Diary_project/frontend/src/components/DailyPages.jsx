import AddLine from './AddLine.jsx'
import Line from './Line.jsx'
import Page from './Page.jsx'
import WeekStrip from './WeekStrip.jsx'
import { format } from '../lib/dates.js'
import { DONE, IN_PROGRESS } from '../lib/status.js'

// The Daily section: tasks on the left page, notes on the right page.
function DailyPages({ diary, day, today, onDayChange, onDelete }) {
  const isToday = day === today
  const allTasks = diary.items.filter((item) => item.k === 'task')
  const tasks = allTasks.filter((task) => task.day === day)
  const doneCount = tasks.filter((task) => task.s === DONE).length
  const unfinished = allTasks.filter((task) => task.day < today && task.s !== DONE)

  // Courses, skills and goals in progress that are not on this page yet.
  const suggestions = diary.items
    .filter((item) => item.k !== 'task' && item.s === IN_PROGRESS && !tasks.some((task) => task.t === item.t))
    .slice(0, 5)

  let subtitle = format(day, { day: 'numeric', month: 'long', year: 'numeric' })
  if (tasks.length > 0) subtitle += `, ${doneCount} of ${tasks.length} done`
  else if (isToday) subtitle += ', a fresh page'

  return (
    <>
      <Page side="left" title={format(day, { weekday: 'long' })} subtitle={subtitle}>
        {tasks.length > 0 && doneCount === tasks.length && (
          <span className="stamp" aria-hidden="true">
            All done
          </span>
        )}
        <WeekStrip day={day} tasks={allTasks} onPick={onDayChange} />
        <div className="ruled">
          {isToday && unfinished.length > 0 && (
            <button
              className="carry"
              onClick={() => unfinished.forEach((task) => diary.changeItem(task, { day: today }))}
            >
              Bring forward {unfinished.length} unfinished from earlier days
            </button>
          )}
          {tasks.map((task) => (
            <Line
              key={task.id}
              item={task}
              onChange={(changes) => diary.changeItem(task, changes)}
              onDelete={() => onDelete(task)}
            />
          ))}
          <AddLine
            placeholder={isToday ? 'Write today’s task' : 'Write a task for this day'}
            onAdd={(text) => diary.addItem({ k: 'task', t: text, day })}
          />
        </div>
      </Page>

      <Page side="right" title="Notes" subtitle="What did you learn today?">
        {suggestions.length > 0 && (
          <div className="suggestions">
            <h3>In progress, tap to add to this day</h3>
            {suggestions.map((item) => (
              <button key={item.id} onClick={() => diary.addItem({ k: 'task', t: item.t, day })}>
                {item.t} <span>{item.k}</span>
              </button>
            ))}
          </div>
        )}
        <textarea
          className="note"
          aria-label="Notes for this day"
          placeholder="Write your notes here"
          value={diary.noteFor(day)}
          onChange={(event) => diary.setNote(day, event.target.value)}
        />
      </Page>
    </>
  )
}

export default DailyPages
