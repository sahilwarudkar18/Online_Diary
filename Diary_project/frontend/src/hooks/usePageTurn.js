import { useCallback, useRef } from 'react'
import { flushSync } from 'react-dom'
import { angleAt, box, copy, fadeAfterUpright, isPhone, makeSheet, noMotion, play, turnSheet, upright } from '../lib/sheet.js'

// Turns a paper page when you move to another day or section.
//
// How it works: we copy the old pages, let React show the new ones, and lay the copies on top.
// Then one sheet turns over, with the old page on one side and the new page on the other.
//
// Give `spread` to the element holding the two pages, and `stage` to an empty element on top of them.
export function usePageTurn() {
  const spread = useRef(null)
  const stage = useRef(null)
  const isTurning = useRef(false)

  // direction: 1 = forward, -1 = back. `change` updates the state.
  const turn = useCallback((direction, change) => {
    if (noMotion() || isTurning.current) {
      change()
      return
    }
    isTurning.current = true

    const oldPages = copyPages(spread.current)
    flushSync(change) // React shows the new pages now, not a moment later
    const newPages = copyPages(spread.current)

    const reverse = direction < 0
    const [before, after] = reverse ? [newPages, oldPages] : [oldPages, newPages]
    const { width, top } = spread.current.getBoundingClientRect()
    const phone = isPhone()
    const options = { duration: phone ? 620 : 900, reverse }

    // On a phone the sheet holds the whole screen, and its back is empty.
    const sheet = phone
      ? makeSheet(before, [box('page blank')], width, 4)
      : makeSheet([before[1]], [after[0]], width / 2, 6)
    const lens = box('lens', sheet.element)
    const parts = [lens]
    const moves = turnSheet(sheet, options)
    // A phone has no left page to land on, so the sheet fades once it has turned away.
    if (phone) moves.push(play(lens, (t) => ({ opacity: fadeAfterUpright(angleAt(t)) }), options))

    // The page that the sheet has not reached yet still shows the old writing.
    if (!phone) parts.unshift(box(reverse ? 'still on-right' : 'still on-left', oldPages[reverse ? 1 : 0]))
    else if (reverse) parts.unshift(box('still', ...oldPages))

    // The sheet's shadow falls on the right page first, then on the left page.
    for (const name of phone ? ['on-right'] : ['on-right', 'on-left']) {
      const shadow = box(`cast ${name}`)
      parts.splice(-1, 0, shadow)
      moves.push(
        play(
          shadow,
          (t) => {
            const angle = angleAt(t)
            const isAbove = name === 'on-right' ? angle < 90 : angle > 90
            return { opacity: isAbove ? upright(2 * Math.min(angle, 180 - angle)) : 0 }
          },
          options,
        ),
      )
    }

    // Look at the sheet from the middle of the screen, even when the page is very long.
    lens.style.perspectiveOrigin = `50% ${Math.round(window.innerHeight / 2 - top)}px`
    stage.current.replaceChildren(...parts)

    const finish = () => {
      stage.current?.replaceChildren()
      isTurning.current = false
    }
    Promise.all(moves.map((move) => move.finished)).then(finish, finish)
  }, [])

  return { spread, stage, turn }
}

const copyPages = (spread) => [...spread.querySelectorAll(':scope > .page')].map(copy)
