import { useEffect } from 'react'

const isTyping = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName)
const isDialogOpen = () => document.querySelector('dialog[open]') !== null

// Move one day with the left and right arrow keys, or by swiping on a phone.
export function useDayMoves(isActive, move) {
  useEffect(() => {
    if (!isActive) return
    let start = null

    function handleKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || isTyping() || isDialogOpen()) return
      if (event.key === 'ArrowRight') move(1)
      if (event.key === 'ArrowLeft') move(-1)
    }

    function handleTouchStart(event) {
      start = event.touches.length === 1 ? event.touches[0] : null
    }

    function handleTouchEnd(event) {
      if (!start || isTyping() || isDialogOpen()) return
      const x = event.changedTouches[0].clientX - start.clientX
      const y = event.changedTouches[0].clientY - start.clientY
      if (Math.abs(x) > 80 && Math.abs(y) < 45) move(x < 0 ? 1 : -1)
    }

    window.addEventListener('keydown', handleKey)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [isActive, move])
}
