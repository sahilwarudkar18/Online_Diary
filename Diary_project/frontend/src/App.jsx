import { useCallback, useState } from 'react'
import BackupButtons from './components/BackupButtons.jsx'
import Cover from './components/Cover.jsx'
import DailyPages from './components/DailyPages.jsx'
import DayBar from './components/DayBar.jsx'
import ListPages from './components/ListPages.jsx'
import SearchPanel from './components/SearchPanel.jsx'
import SyncPanel from './components/SyncPanel.jsx'
import Tabs from './components/Tabs.jsx'
import Toast from './components/Toast.jsx'
import { useBook } from './hooks/useBook.js'
import { useDayMoves } from './hooks/useDayMoves.js'
import { useDiary } from './hooks/useDiary.js'
import { usePageTurn } from './hooks/usePageTurn.js'
import { useSync } from './hooks/useSync.js'
import { useToday } from './hooks/useToday.js'
import { addDays } from './lib/dates.js'
import './book.css'
import './App.css'

const SECTION_ORDER = ['day', 'course', 'skill', 'goal']

function App() {
  const diary = useDiary()
  const sync = useSync(diary)
  const today = useToday()

  const { book, phase, open, close } = useBook()
  const isOpen = phase === 'open'
  const [view, setView] = useState('day')
  const [pickedDay, setPickedDay] = useState(null) // null means today
  const [deletedItem, setDeletedItem] = useState(null)

  const [isSyncOpen, setIsSyncOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { spread, stage, turn } = usePageTurn()

  const closeToast = useCallback(() => setDeletedItem(null), [])
  const day = pickedDay ?? today

  const goToDay = useCallback(
    (newDay) => {
      if (view === 'day' && newDay === day) return
      const direction = view === 'day' && newDay > day ? 1 : -1
      turn(direction, () => {
        setView('day')
        setPickedDay(newDay === today ? null : newDay)
      })
    },
    [view, day, today, turn],
  )

  function goToSection(newView) {
    if (newView === view) return
    turn(SECTION_ORDER.indexOf(newView) - SECTION_ORDER.indexOf(view), () => setView(newView))
  }

  const moveDays = useCallback((count) => goToDay(addDays(day, count)), [goToDay, day])
  useDayMoves(isOpen && view === 'day', moveDays)

  function deleteItem(item) {
    diary.deleteItem(item)
    setDeletedItem(item)
  }

  function undoDelete() {
    diary.changeItem(deletedItem, {})
    setDeletedItem(null)
  }

  return (
    <main className={`app is-${phase}`}>
      <div className="bar" inert={!isOpen}>
        {view === 'day' && <DayBar day={day} today={today} onChange={goToDay} />}
        <button className="search" aria-label="Search" onClick={() => setIsSearchOpen(true)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 5 5" />
          </svg>
          <span>Search</span>
        </button>
        <button aria-label="Close diary" onClick={close}>
          Close<span> diary</span>
        </button>
      </div>

      <Tabs view={view} isOpen={isOpen} onChange={goToSection} />

      {!diary.isSaving && (
        <p className="warning" role="alert">
          This browser could not save your last change. Its storage is full or blocked, so what you write may be lost.
        </p>
      )}

      <div className="book" ref={book}>
        <div className="slider">
          <div className="ground half-left" />
          <div className="ground half-right" />
          <div className="ribbon" />
          <div className="board half-left" />
          <div className="board half-right" />

          <div className="spread" ref={spread} inert={!isOpen}>
            {view === 'day' ? (
              <DailyPages diary={diary} day={day} today={today} onDayChange={goToDay} onDelete={deleteItem} />
            ) : (
              <ListPages diary={diary} kind={view} today={today} onDelete={deleteItem} />
            )}
            <div className="stage" ref={stage} aria-hidden="true" inert />
          </div>

          <div className="hinge">
            <div>
              <div className="leaves" aria-hidden="true" inert />
              <Cover owner="Sahil" year={today.slice(0, 4)} isClosed={phase === 'closed'} onOpen={open} />
            </div>
          </div>
        </div>
      </div>

      <footer className="foot" inert={!isOpen}>
        <p className="state">{diary.isSaving ? sync.status || 'Saved on this device' : 'Not saving'}</p>
        {sync.canSync && (
          <button onClick={() => setIsSyncOpen(true)}>{sync.account ? 'Sync' : 'Turn on sync'}</button>
        )}
        <BackupButtons diary={diary} />
      </footer>

      {isSearchOpen && (
        <SearchPanel
          diary={diary}
          onOpenDay={goToDay}
          onOpenSection={goToSection}
          onClose={() => setIsSearchOpen(false)}
        />
      )}
      {isSyncOpen && <SyncPanel sync={sync} onClose={() => setIsSyncOpen(false)} />}

      {deletedItem && (
        <Toast key={deletedItem.id} message="Line deleted" onUndo={undoDelete} onClose={closeToast} />
      )}
    </main>
  )
}

export default App
