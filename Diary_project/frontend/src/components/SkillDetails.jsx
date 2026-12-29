import { toCount } from '../lib/numbers.js'
import { DONE, IN_PROGRESS } from '../lib/status.js'

const LEVELS = ['Not rated', 'Beginner', 'Learning', 'Comfortable', 'Strong', 'Expert']

// Five circles, from Beginner to Expert. lv = level.
function SkillDetails({ item, onChange }) {
  const current = Math.min(5, toCount(item.lv))

  function pick(level) {
    onChange({
      lv: level === current ? level - 1 : level, // tapping the same circle again takes it back
      s: item.s === DONE ? DONE : IN_PROGRESS,
    })
  }

  return (
    <>
      {[1, 2, 3, 4, 5].map((level) => (
        <button
          key={level}
          className={level <= current ? 'level on' : 'level'}
          aria-label={`Level ${level}, ${LEVELS[level]}`}
          onClick={() => pick(level)}
        />
      ))}
      {LEVELS[current]}
    </>
  )
}

export default SkillDetails
