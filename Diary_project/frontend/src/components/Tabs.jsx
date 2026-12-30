const TABS = [
  { id: 'day', label: 'Daily' },
  { id: 'course', label: 'Courses' },
  { id: 'skill', label: 'Skills' },
  { id: 'goal', label: 'Goals' },
]

function Tabs({ view, isOpen, onChange }) {
  return (
    <nav className="tabs" aria-label="Sections" inert={!isOpen}>
      {TABS.map((tab) => (
        <button key={tab.id} aria-current={tab.id === view} onClick={() => onChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}

export default Tabs
