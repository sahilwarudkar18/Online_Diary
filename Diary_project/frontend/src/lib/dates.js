// A day is stored as text such as "2026-12-29". This form also sorts in date order.

export function toDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function toDate(day) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

export function addDays(day, count) {
  const date = toDate(day)
  date.setDate(date.getDate() + count)
  return toDay(date)
}

// The seven days, Monday to Sunday, of the week that contains `day`.
export function weekOf(day) {
  const daysSinceMonday = (toDate(day).getDay() + 6) % 7
  const monday = addDays(day, -daysSinceMonday)
  return [0, 1, 2, 3, 4, 5, 6].map((count) => addDays(monday, count))
}

// How many days from one day to another. Rounding covers days with a clock change.
export function daysBetween(from, to) {
  return Math.round((toDate(to) - toDate(from)) / 86_400_000)
}

export function format(day, options) {
  return toDate(day).toLocaleDateString('en-IN', options)
}
