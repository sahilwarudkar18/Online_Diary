import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { angleAt, box, fadeAfterUpright, isPhone, makeSheet, noMotion, play, turnSheet, upright } from '../lib/sheet.js'

// Opens and closes the diary like a real book: the cover swings over and lands on the left,
// two sheets follow it, and the book slides to the middle of the desk.
//
// Drawing all the paper takes a moment. So we do it early, while the book lies closed, and keep
// the movement paused at its first moment. A click then only has to press "play".
//
// phase: 'closed', 'opening', 'open' or 'closing'. The CSS uses it to show the right parts.
export function useBook() {
  const [phase, setPhase] = useState('closed')
  const book = useRef(null)
  const ready = useRef(null) // the prepared movement
  const isMoving = useRef(false)
  const isRehearsed = useRef(false)

  const putAway = useCallback(() => {
    ready.current?.moves.forEach((move) => move.cancel())
    ready.current?.leaves.replaceChildren()
    ready.current = null
  }, [])

  const prepare = useCallback(() => {
    putAway()
    ready.current = { ...makeMovement(book.current), looks: looksOf(book.current) }
    if (!isRehearsed.current) rehearse(book.current, ready.current.moves)
    isRehearsed.current = true
  }, [putAway])

  // Prepare whenever the book is closed, and again if the window changes size.
  useEffect(() => {
    if (phase !== 'closed') return
    let timer
    const prepareSoon = () => {
      clearTimeout(timer)
      timer = setTimeout(() => !isMoving.current && !noMotion() && prepare(), 200)
    }
    // Wait for the fonts, so the paper is drawn only once.
    document.fonts.ready.then(prepareSoon)
    window.addEventListener('resize', prepareSoon)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', prepareSoon)
    }
  }, [phase, prepare])

  const move = useCallback(
    async (isOpening) => {
      if (isMoving.current) return
      const end = isOpening ? 'open' : 'closed'
      if (noMotion()) {
        putAway()
        setPhase(end)
        return
      }
      isMoving.current = true
      window.scrollTo(0, 0)
      flushSync(() => setPhase(isOpening ? 'opening' : 'closing'))

      // A sync may have changed the page since we prepared it.
      if (ready.current?.looks !== looksOf(book.current)) prepare()
      const { moves } = ready.current
      for (const item of moves) {
        if (!isOpening) item.reverse() // starts at the end and runs back
        else item.play()
      }

      await Promise.allSettled(moves.map((item) => item.finished))
      if (!book.current) return
      flushSync(() => setPhase(end))
      putAway() // from here the CSS alone holds everything in place
      isMoving.current = false
      if (!isOpening) book.current.querySelector('.open').focus({ preventScroll: true })
    },
    [prepare, putAway],
  )

  return { book, phase, open: () => move(true), close: () => move(false) }
}

// Everything that decides how the prepared paper looks. If this is the same, it can be used as it is.
function looksOf(book) {
  const page = book.querySelector('.spread > .left')
  const typed = [...page.querySelectorAll('input, textarea')].map((field) => field.value)
  return [window.innerWidth, window.innerHeight, page.innerHTML, ...typed].join('\n')
}

// Builds the whole opening, paused at the first moment.
function makeMovement(book) {
  const find = (selector) => book.querySelector(selector)
  const phone = isPhone()
  const options = { duration: phone ? 1100 : 1700 }
  const leaves = find('.leaves')
  const coverEnd = phone ? 0.85 : 0.68
  const coverAngle = (t) => angleAt(t, 0, coverEnd)

  const moves = [
    play(find('.cover'), (t) => ({ transform: `rotateY(${-coverAngle(t)}deg) translateZ(1.5px)` }), options),
    ...[...book.querySelectorAll('.cover .shade')].map((shade) =>
      play(shade, (t) => ({ opacity: 0.45 * upright(coverAngle(t)) }), options),
    ),
  ]

  if (phone) {
    moves.push(play(find('.hinge'), (t) => ({ opacity: fadeAfterUpright(coverAngle(t)) }), options))
  } else {
    const width = leaves.offsetWidth
    const owner = find('.plate h1').textContent
    const title = box('page blank title-page', box('belongs', 'This diary belongs to'), box('owner', owner))
    const first = makeSheet([title], [box('page blank left')], width, 5)
    const second = makeSheet([box('page blank right')], [find('.spread > .left')], width, 5)
    leaves.replaceChildren(first.element, second.element)
    moves.push(
      ...turnSheet(first, { from: 0.16, to: 0.86, bend: 22, height: 1, ...options }),
      ...turnSheet(second, { from: 0.28, to: 1, bend: 26, height: 0.5, ...options }),
      // The closed book sits in the middle. It slides as it opens.
      play(find('.slider'), (t) => ({ transform: slide(1 - angleAt(t, 0, 0.62) / 180) }), options),
      play(find('.ground.half-left'), (t) => ({ opacity: nearlyDown(coverAngle(t)) }), options),
    )
  }
  moves.forEach((move) => move.pause())
  return { moves, leaves }
}

// The first time a graphics card draws something new, it needs a moment to learn how, and the movement
// would stop. So we show it a half-open copy, too faint to see, while the real book still lies closed.
function rehearse(book, moves) {
  const hinge = book.querySelector('.hinge')
  const faint = hinge.cloneNode(true)
  faint.classList.add('rehearsal')
  faint.inert = true

  const originals = [...hinge.querySelectorAll('*')]
  const copies = [...faint.querySelectorAll('*')]
  const showMoment = (moment) => {
    for (const { effect } of moves) {
      const target = copies[originals.indexOf(effect.target)]
      const frames = effect.getKeyframes()
      const { transform, opacity } = frames[Math.round((frames.length - 1) * moment)]
      if (target && transform) target.style.transform = transform
      if (target && opacity) target.style.opacity = opacity
    }
  }
  showMoment(0.25) // the outside of the cover
  hinge.after(faint)
  setTimeout(() => showMoment(0.55), 300) // the inside, and both sides of the paper
  setTimeout(() => faint.remove(), 700)
}

// 1 = where the closed book lies, 0 = where the open book lies. book.css has the same numbers.
const slide = (amount) => `translate(${-25 * amount}%, ${-34 * amount}px)`

// The left shadow appears only when the cover has almost landed on that side.
const nearlyDown = (angle) => Math.max(0, (angle - 130) / 50)
