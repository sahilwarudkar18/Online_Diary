import AddLine from './AddLine.jsx'
import CourseDetails from './CourseDetails.jsx'
import GoalDetails from './GoalDetails.jsx'
import Line from './Line.jsx'
import Page from './Page.jsx'
import SkillDetails from './SkillDetails.jsx'
import { DONE, IN_PROGRESS } from '../lib/status.js'

// The three sections work the same way. Only these words and the second line are different.
const SECTIONS = {
  course: {
    title: 'Courses',
    placeholder: 'Write a course name',
    hint: 'Courses you finish move to this page.',
    Details: CourseDetails,
  },
  skill: {
    title: 'Skills',
    placeholder: 'Write a skill to learn',
    hint: 'Skills you tick as learnt move to this page.',
    Details: SkillDetails,
  },
  goal: {
    title: 'Goals',
    placeholder: 'Write a goal',
    hint: 'Goals you reach move to this page.',
    Details: GoalDetails,
  },
}

// Courses, Skills or Goals: unfinished on the left page, completed on the right page.
function ListPages({ diary, kind, today, onDelete }) {
  const { title, placeholder, hint, Details } = SECTIONS[kind]
  const items = diary.items.filter((item) => item.k === kind)
  const completed = items.filter((item) => item.s === DONE)
  const unfinished = items.filter((item) => item.s !== DONE)
  const started = unfinished.filter((item) => item.s === IN_PROGRESS).length

  function changeItem(item, changes) {
    // Ticking a course as done also completes its lesson count.
    const finishesCourse = kind === 'course' && changes.s === DONE && item.of
    diary.changeItem(item, finishesCourse ? { ...changes, n: item.of } : changes)
  }

  const renderLine = (item) => (
    <Line
      key={item.id}
      item={item}
      onChange={(changes) => changeItem(item, changes)}
      onDelete={() => onDelete(item)}
    >
      <Details item={item} today={today} onChange={(changes) => changeItem(item, changes)} />
    </Line>
  )

  return (
    <>
      <Page
        side="left"
        title={title}
        subtitle={
          unfinished.length > 0
            ? `${started} in progress, ${unfinished.length - started} not started`
            : 'Nothing written yet'
        }
      >
        <div className="ruled">
          {unfinished.map(renderLine)}
          <AddLine key={kind} placeholder={placeholder} onAdd={(text) => diary.addItem({ k: kind, t: text })} />
        </div>
      </Page>

      <Page side="right" title="Completed" subtitle={completed.length > 0 ? `${completed.length} finished` : 'None yet'}>
        <div className="ruled">
          {completed.map(renderLine)}
          {completed.length === 0 && <p className="hint">{hint}</p>}
        </div>
      </Page>
    </>
  )
}

export default ListPages
