const MAX_RESULTS = 60

// Find `query` in every task, course, skill, goal and note. The newest lines come first.
export function search({ items, notes }, query) {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return []

  const lines = items
    .filter((item) => item.t.toLowerCase().includes(wanted))
    .map((item) => ({ id: item.id, kind: item.k, day: item.day, text: item.t }))
    .reverse()

  const pages = notes
    .filter((note) => note.text.toLowerCase().includes(wanted))
    .map((note) => {
      const start = Math.max(0, note.text.toLowerCase().indexOf(wanted) - 40)
      return { id: note.day, kind: 'note', day: note.day, text: note.text.slice(start, start + 130) }
    })
    .reverse()

  return [...lines, ...pages].slice(0, MAX_RESULTS)
}
