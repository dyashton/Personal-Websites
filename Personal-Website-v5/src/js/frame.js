// The home hero's frame: two gold lines and the fretwork at each corner, thin gold only, on one
// canvas. On load it is drawn by two pens, one from the top-left corner and one from the
// bottom-right, each running out along both of its edges towards the suns, tracing every turn of
// the fretwork it passes. (Not SVG strokes: animating those stuttered.)
import { clamp } from './util.js'

const DELAY = 1500
const DRAW = 2800
const GOLD = '214, 174, 74'
const STRIP = 70 // the whole frame lies within this of an edge

// One fretwork run, from the top-left corner down the left side, as [across, along] points;
// `end` is where the rail turns into its scroll
const run = (end) => [
  [[34, 56], [41, 56], [41, end], [60, end], [60, end + 19], [47, end + 19], [47, end + 7], [54, end + 7], [54, end + 12]], // rail and scroll
  [[20, 82], [48, 82], [48, 140], [20, 140], [20, 82]], // box across both frame lines
  [[34, 122], [54, 122], [54, 166], [34, 166], [34, 122]], // box linked through it
  [[27, end - 34], [19, end - 34], [19, end - 12], [27, end - 12]], // small tab on the outer line
]

/** Every stroke of the frame, each with the stretch of the pens' journey (0..1) it is drawn in. */
function layout(ctx, W, H) {
  const strokes = []
  // How far a point is from its edge's pen, 0..1
  const edges = {
    top: ([x]) => (x - 27) / (W - 54),
    left: ([, y]) => (y - 27) / (H - 54),
    bottom: ([x]) => (W - 27 - x) / (W - 54),
    right: ([, y]) => (H - 27 - y) / (H - 54),
  }
  const add = (pts, edge, style, width) => {
    const at = edges[edge]
    if (at(pts[0]) > at(pts.at(-1))) pts = [...pts].reverse() // always travel the way the pen does
    const d = pts.map((p) => clamp(at(p), 0, 1))
    const length = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0)
    // Turns pack a long line into a short stretch of the edge. Give it the time its own length
    // needs, or a whole box appears within a frame or two and the drawing looks jerky.
    const edgeLength = (edge === 'left' || edge === 'right' ? H : W) - 54
    const span = Math.min(1, Math.max(Math.max(...d) - Math.min(...d), length / edgeLength))
    const from = Math.min(Math.min(...d), 1 - span)
    const to = from + span
    strokes.push({ pts, from, to, length, style, width })
  }

  // The two lines. The frame gives way to the suns: from the middle of an edge it fades out
  // towards the sun's corner (top right, bottom left).
  const fade = (x0, y0, x1, y1, alpha, solidFirst) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(solidFirst ? 0 : 1, `rgba(${GOLD}, ${alpha})`)
    g.addColorStop(0.5, `rgba(${GOLD}, ${alpha})`)
    g.addColorStop(solidFirst ? 1 : 0, `rgba(${GOLD}, 0)`)
    return g
  }
  for (const [i, alpha] of [[27, 0.6], [34, 0.3]]) {
    const a = i + 0.5
    const r = W - i - 0.5
    const b = H - i - 0.5
    add([[i, a], [W - i, a]], 'top', fade(i, 0, W - i, 0, alpha, true), 1)
    add([[a, i], [a, H - i]], 'left', fade(0, i, 0, H - i, alpha, true), 1)
    add([[W - i, b], [i, b]], 'bottom', fade(i, 0, W - i, 0, alpha, false), 1)
    add([[r, H - i], [r, i]], 'right', fade(0, i, 0, H - i, alpha, false), 1)
  }

  // Fretwork: laid out for the top-left corner, mirrored into the other three
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const style = `rgba(${GOLD}, ${sx !== sy ? 0.13 : 0.85})` // faint in the suns' corners
    const place = (x, y) => [sx < 0 ? W - x : x, sy < 0 ? H - y : y]
    for (const pts of run(Math.max(190, H * 0.34))) add(pts.map(([u, v]) => place(u, v)), sx > 0 ? 'left' : 'right', style, 1.25)
    for (const pts of run(Math.max(190, W * 0.2))) add(pts.map(([u, v]) => place(v, u)), sy > 0 ? 'top' : 'bottom', style, 1.25)
  }
  return strokes
}

/** Paint the frame as far as the pens have got (p: 0..1). */
function paint(ctx, strokes, p) {
  for (const { pts, from, to, length, style, width } of strokes) {
    let left = length * clamp((p - from) / (to - from), 0, 1)
    if (!left) continue
    ctx.strokeStyle = style
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(...pts[0])
    for (let i = 1; i < pts.length && left > 0; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const seg = Math.hypot(x1 - x0, y1 - y0)
      const t = Math.min(1, left / seg)
      ctx.lineTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)
      left -= seg
    }
    ctx.stroke()
  }
}

export function mountFrame(host) {
  // Four strips along the edges, not one full-screen canvas: far fewer pixels to repaint each frame
  const strips = ['top', 'bottom', 'left', 'right'].map((side) => {
    const canvas = document.createElement('canvas')
    return { side, canvas, ctx: canvas.getContext('2d') }
  })
  host.replaceChildren(...strips.map((s) => s.canvas))
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let W = 0
  let H = 0
  let progress = still ? 1 : 0

  const render = () => {
    for (const { ctx, strokes, box } of strips) {
      if (!strokes) continue
      ctx.clearRect(...box)
      paint(ctx, strokes, progress)
    }
  }

  new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight || (W === host.clientWidth && H === host.clientHeight)) return
    W = host.clientWidth
    H = host.clientHeight
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const boxes = {
      top: [0, 0, W, STRIP],
      bottom: [0, H - STRIP, W, STRIP],
      left: [0, STRIP, STRIP, H - STRIP * 2],
      right: [W - STRIP, STRIP, STRIP, H - STRIP * 2],
    }
    for (const strip of strips) {
      const { canvas, ctx, side } = strip
      const [x, y, w, h] = (strip.box = boxes[side])
      canvas.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr) // draw in the frame's own coordinates
      strip.strokes = layout(ctx, W, H)
    }
    render()
  }).observe(host)

  if (still) return
  let start = 0
  requestAnimationFrame(function frame(now) {
    // the intro is held while the page is still being built (src/pages/home.js)
    if (!document.body.classList.contains('loading')) start ||= now + DELAY
    const t = start ? clamp((now - start) / DRAW, 0, 1) : 0
    if (t > 0) {
      // close to a steady pace: a strong ease made the pen crawl a pixel at a time at both ends
      progress = 0.75 * t + 0.25 * t * t * (3 - 2 * t)
      render()
    }
    if (t < 1) requestAnimationFrame(frame)
  })
}
