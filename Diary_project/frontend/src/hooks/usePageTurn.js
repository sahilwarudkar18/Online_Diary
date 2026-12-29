import { useCallback, useRef } from 'react'
import { flushSync } from 'react-dom'

// Turns a paper page when you move to another day or section.
//
// How it works: we copy the old pages, let React show the new ones, and lay the copies on top.
// Then one copy swings over like a sheet of paper, and all copies are removed.
//
// Give `spread` to the element holding the two pages, and `stage` to an empty element on top of them.
export function usePageTurn() {
  const spread = useRef(null)
  const stage = useRef(null)
  const isTurning = useRef(false)

  // direction: 1 = forward, -1 = back. `change` updates the state.
  const turn = useCallback((direction, change) => {
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (noMotion || isTurning.current) {
      change()
      return
    }
    isTurning.current = true

    const isForward = direction > 0
    const isPhone = window.matchMedia('(max-width: 759px)').matches
    const oldPages = copyPages(spread.current)
    flushSync(change) // React shows the new pages now, not a moment later
    const newPages = copyPages(spread.current)

    const leaf = document.createElement('div')
    leaf.className = 'leaf'
    const parts = [leaf]
    let from = 'rotateY(0deg)'
    let to

    if (isPhone) {
      // One long page: the old one lifts away, or the previous one falls back into place.
      leaf.append(...(isForward ? oldPages : newPages))
      to = 'rotateY(-100deg)'
      if (!isForward) {
        ;[from, to] = [to, from]
        const still = document.createElement('div')
        still.className = 'still'
        still.append(...oldPages)
        parts.unshift(still)
      }
    } else {
      // Two pages: the sheet has the old page on its front and the new page on its back.
      const [oldLeft, oldRight] = oldPages
      const [newLeft, newRight] = newPages
      const still = document.createElement('div')
      still.className = isForward ? 'still on-left' : 'still on-right'
      still.append(isForward ? oldLeft : oldRight)
      const back = isForward ? newLeft : newRight
      back.classList.add('back')
      leaf.classList.add(isForward ? 'on-right' : 'on-left')
      leaf.append(isForward ? oldRight : oldLeft, back)
      to = `rotateY(${isForward ? -180 : 180}deg)`
      parts.unshift(still)
    }

    stage.current.replaceChildren(...parts)
    const animation = leaf.animate([{ transform: from }, { transform: to }], {
      duration: isPhone ? 480 : 750,
      easing: 'cubic-bezier(.45,.05,.35,1)',
      fill: 'forwards',
    })
    const finish = () => {
      stage.current?.replaceChildren()
      isTurning.current = false
    }
    animation.finished.then(finish, finish)
  }, [])

  return { spread, stage, turn }
}

function copyPages(spread) {
  return [...spread.querySelectorAll(':scope > .page')].map((page) => {
    const copy = page.cloneNode(true)
    // A copied text box forgets what was typed in it, so we fill it in again.
    const fields = page.querySelectorAll('input, textarea')
    copy.querySelectorAll('input, textarea').forEach((field, i) => {
      field.value = fields[i].value
    })
    return copy
  })
}
