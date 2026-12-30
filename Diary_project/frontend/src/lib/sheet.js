// A sheet of paper that bends while it turns.
//
// A browser cannot bend an element, so we cut the sheet into narrow strips. Each strip hangs on the
// one before it and turns a little more, and together they look like one curved page.
//
// A sheet always lies on the right and turns over to the left. Going back is the same movement reversed.

const FRAMES = 40 // how many moments of the movement we work out in advance

export const noMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isPhone = () => window.matchMedia('(max-width: 759px)').matches

export function box(className, ...children) {
  const element = document.createElement('div')
  element.className = className
  element.append(...children)
  return element
}

export function copy(element) {
  const result = element.cloneNode(true)
  // A copied text box forgets what was typed in it, so we fill it in again.
  const fields = element.querySelectorAll('input, textarea')
  result.querySelectorAll('input, textarea').forEach((field, i) => {
    field.value = fields[i].value
  })
  return result
}

// `front` and `back` are lists of elements to print on the two sides.
export function makeSheet(front, back, width, count) {
  const size = Math.ceil(width / count)
  const sheet = box('sheet')
  const strips = []
  let parent = sheet

  for (let i = 0; i < count; i++) {
    const start = i * size
    const own = Math.min(size, width - start)
    const wide = i < count - 1 ? own + 1 : own // 1px of overlap hides the joins
    const strip = box('strip', side('front', front, wide, -start), side('back', back, wide, start + wide - width))
    strip.style.width = `${own}px`
    strip.style.left = i === 0 ? '0' : `${size}px`
    parent.append(strip)
    strips.push(strip)
    parent = strip
  }
  return { element: sheet, strips }

  function side(name, content, wide, left) {
    const print = box('print', ...content.map(copy))
    print.style.width = `${width}px`
    print.style.left = `${left}px`
    const result = box(`side ${name}`, print, box('shade near'), box('shade far'))
    result.style.width = `${wide}px`
    return result
  }
}

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t) // slow, fast, slow

// Runs `draw(t)` for moments from 0 to 1 and hands the results to the browser as one animation.
// Only `transform` and `opacity` are used, because the graphics card can move those smoothly.
export function play(element, draw, { duration, reverse }) {
  const frames = Array.from({ length: FRAMES + 1 }, (_, i) => draw(i / FRAMES))
  return element.animate(frames, { duration, fill: 'both', direction: reverse ? 'reverse' : 'normal' })
}

// How far a sheet or cover has turned (0 to 180) at moment `t`, if it moves only between `from` and `to`.
export const angleAt = (t, from = 0, to = 1) => 180 * ease(clamp((t - from) / (to - from)))

// Shadows are darkest when the paper stands upright.
export const upright = (angle) => Math.sin((angle * Math.PI) / 180)

const darkness = (angle) => 0.3 * upright(Math.min(180, angle))

export const fadeAfterUpright = (angle) => Math.min(1, Math.max(0, (125 - angle) / 35))

// `bend`: how much the outer edge leads at first and trails at the end, in degrees.
// `height`: a tiny lift, so that sheets lying on each other keep their order.
export function turnSheet({ strips }, { from = 0, to = 1, bend = 40, height = 0.5, ...options }) {
  const edgeOf = (i) => Math.min(1, Math.max(0, i / (strips.length - 1)))
  const angle = (t, i) => {
    const local = clamp((t - from) / (to - from))
    return angleAt(t, from, to) + bend * Math.sin(2 * Math.PI * local) * edgeOf(i) * Math.sqrt(upright(180 * local))
  }

  return strips.flatMap((strip, i) => [
    play(
      strip,
      (t) => ({
        transform:
          i === 0
            ? `rotateY(${-angle(t, 0)}deg) translateZ(${height}px)`
            : `rotateY(${angle(t, i - 1) - angle(t, i)}deg)`,
      }),
      options,
    ),
    // Each strip fades from the darkness of the join before it to that of the join after it.
    ...[...strip.querySelectorAll(':scope > .side > .shade')].map((shade) => {
      const next = shade.matches('.near') ? i - 1 : i + 1
      return play(shade, (t) => ({ opacity: darkness((angle(t, i) + angle(t, next)) / 2) }), options)
    }),
  ])
}
