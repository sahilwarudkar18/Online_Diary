import { useEffect, useState } from 'react'
import { toDay } from '../lib/dates.js'

// Today's date, which also changes by itself if the diary stays open past midnight.
export function useToday() {
  const [today, setToday] = useState(() => toDay(new Date()))

  useEffect(() => {
    const check = () => setToday(toDay(new Date()))
    const timer = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  return today
}
