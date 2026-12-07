// The home hero's frame: two gold lines and the fretwork at each corner, thin gold only.
// It draws in using transforms alone (CSS .fl, .fr): the lines are bars that stretch, and each
// fretwork run is uncovered by a box sliding one way while its art slides the other. Animating
// SVG strokes repainted the whole frame every frame and stuttered.
import { el, r1 } from './util.js'

// One run, from the top-left corner down the left side; `end` is where the rail turns into its scroll
const run = (end) =>
  `M34 56H41V${r1(end)}h19v19h-13v-12h7v5` + // rail and scroll
  `M20 82h28v58h-28z` + // box across both frame lines
  `M34 122h20v44h-20z` + // box linked through it
  `M27 ${r1(end - 34)}h-8v22h8` // small tab on the outer line

function div(parent, className, css = '') {
  const d = document.createElement('div')
  d.className = className
  d.style.cssText = css
  parent.append(d)
  return d
}

/** A run in its own small box: `across` lays it along the top (x and y swapped). */
function fret(corner, end, across) {
  const [w, h] = across ? [end + 22, 64] : [64, end + 22]
  const box = div(corner, `fr ${across ? 'fr-x' : 'fr-y'}`, `width:${r1(w)}px;height:${r1(h)}px`)
  const svg = el(box, 'svg', { width: r1(w), height: r1(h), viewBox: `0 0 ${r1(w)} ${r1(h)}`, focusable: 'false' })
  el(svg, 'path', {
    d: run(end),
    transform: across ? 'matrix(0 1 1 0 0 0)' : null,
    fill: 'none',
    stroke: '#d6ae4a',
    'stroke-width': 1.25,
    'stroke-opacity': 0.85,
  })
}

function build(host, W, H) {
  host.replaceChildren()
  // The two frame lines: along the top then down the right, and down the left then along the bottom
  for (const [i, o] of [[27, 0.6], [34, 0.3]]) {
    const bar = (cls, css) => div(host, `fl ${cls}`, `opacity:${o};${css}`)
    bar('fl-top', `left:${i}px;top:${i}px;right:${i}px;height:1px`)
    bar('fl-left', `left:${i}px;top:${i}px;bottom:${i}px;width:1px`)
    bar('fl-right', `right:${i}px;top:${i}px;bottom:${i}px;width:1px`)
    bar('fl-bottom', `left:${i}px;bottom:${i}px;right:${i}px;height:1px`)
  }
  // Fretwork: built for the top-left corner, mirrored into the other three
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const corner = div(host, 'fr-corner', `${sx < 0 ? 'right' : 'left'}:0;${sy < 0 ? 'bottom' : 'top'}:0;transform:scale(${sx},${sy})`)
    fret(corner, Math.max(190, H * 0.34), false)
    fret(corner, Math.max(190, W * 0.2), true)
  }
}

export function mountFrame(host) {
  let size = ''
  new ResizeObserver(() => {
    const W = host.clientWidth
    const H = host.clientHeight
    if (!W || !H || size === `${W}x${H}`) return
    size = `${W}x${H}`
    build(host, W, H)
  }).observe(host)
}
