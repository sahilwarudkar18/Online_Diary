import { toCount } from '../lib/numbers.js'
import { DONE, IN_PROGRESS, NOT_STARTED } from '../lib/status.js'

// Lessons done out of the total. n = lessons done, of = total lessons.
function CourseDetails({ item, onChange }) {
  const done = toCount(item.n)
  const total = toCount(item.of)
  const percent = total ? Math.min(100, (100 * done) / total) : 0

  function addLessons(count) {
    const n = Math.min(total || 9999, toCount(done + count))
    let s = NOT_STARTED
    if (total && n >= total) s = DONE // the last lesson finishes the course
    else if (n > 0) s = IN_PROGRESS
    onChange({ n, s })
  }

  return (
    <>
      <button className="step" aria-label="One lesson less" onClick={() => addLessons(-1)}>
        −
      </button>
      {done} of
      <input
        type="number"
        min="0"
        max="9999"
        aria-label="Total lessons"
        value={total || ''}
        onChange={(event) => onChange({ of: toCount(event.target.value) })}
      />
      lessons
      <button className="step" aria-label="One lesson more" onClick={() => addLessons(1)}>
        +
      </button>
      <span className="progress">
        <span style={{ width: `${percent}%` }} />
      </span>
    </>
  )
}

export default CourseDetails
