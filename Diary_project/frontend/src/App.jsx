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
import { useDayMoves } from './hooks/useDayMoves.js'
import { useDiary } from './hooks/useDiary.js'
import { usePageTurn } from './hooks/usePageTurn.js'
import { useSync } from './hooks/useSync.js'
import { useToday } from './hooks/useToday.js'
import { addDays } from './lib/dates.js'
import './App.css'

const SECTION_ORDER = ['day', 'course', 'skill', 'goal']

function App() {
  const diary = useDiary()
  const sync = useSync(diary)
  const today = useToday()

  const [isOpen, setIsOpen] = useState(false)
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
    <main className={isOpen ? 'app' : 'app closed'}>
      <div className="bar">
        {view === 'day' && <DayBar day={day} today={today} onChange={goToDay} />}
        <button className="search" onClick={() => setIsSearchOpen(true)}>
          Search
        </button>
        <button onClick={() => setIsOpen(false)}>
          Close diary
        </button>
      </div>

      <Tabs view={view} onChange={goToSection} />

      {!diary.isSaving && (
        <p className="warning" role="alert">
          This browser could not save your last change. Its storage is full or blocked, so what you write may be lost.
        </p>
      )}

      <div className="book">
        <div className="board" />

        <div className="spread" ref={spread} inert={!isOpen}>
          {view === 'day' ? (
            <DailyPages diary={diary} day={day} today={today} onDayChange={goToDay} onDelete={deleteItem} />
          ) : (
            <ListPages diary={diary} kind={view} today={today} onDelete={deleteItem} />
          )}
          <div className="stage" ref={stage} aria-hidden="true" inert />
        </div>

        <Cover owner="Sahil" year={today.slice(0, 4)} isOpen={isOpen} onOpen={() => setIsOpen(true)} />
      </div>

      <footer className="foot">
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
