// Gold light: rays (with drips and droplets), flecks, and the gold-leaf strip.
import { el, r1 } from './util.js'

const PALE = '#f6e2a4'
const METAL = 'url(#g-metal)'

/**
 * A fan of rays from a narrow strip at the top.
 * Each ray is drawn from (x0, y0) toward where it would cross y = H, and stops at a random depth.
 *
 * Options:
 *  n, topCx, topHalf, botCx, botHalf, y0
 *  endMin, endMax: absolute y range where rays stop
 *  dripRate: share of rays that continue as a drip
 *  dripLimit: drips (with droplet) must end above this y
 *  opacity: multiplier on stroke opacity
 *  delayMax: max random start delay (s)
 *  source: optional (u) => [x0, y0, xB]: where ray u (-1..1) starts, and where it would cross y = H
 *          (replaces the top/bottom strips, e.g. rays radiating from a curved edge)
 *  radial: endMin/endMax are lengths along the ray from its start, not depths (rays from a point)
 *  longShare, longMinX, floor: radial only, for a layered burst in three evenly spread layers.
 *          This share of the rays runs on, thin and faint, at the back, to just above `floor` (the
 *          frame) or until it reaches x = longMinX; a short, brighter 30% sits in front; the rest between.
 *  minReach: radial only: no ray is shortened below this length (so none disappears under a fade)
 */
export function rays(parent, R, o) {
  const {
    H,
    n,
    topCx,
    topHalf,
    botCx = topCx,
    botHalf,
    y0 = 0,
    endMin,
    endMax,
    dripRate = 0.14,
    dripLimit = H,
    opacity = 1,
    delayMax = 1.1,
    source = null,
    radial = false,
    longShare = 0,
    longMinX = 0,
    floor = H,
    minReach = 0,
  } = o
  // Back to front: long and faint, the main burst, short and bright
  const [gBack, g, gFront] = [0, 1, 2].map(() => el(parent, 'g', { fill: 'none', 'aria-hidden': 'true' }))
  const drips = el(parent, 'g', { 'aria-hidden': 'true' })

  // Which rays to draw: one fan, or (radial) one fan per layer, each spread evenly across the
  // whole arc on its own (one ray per equal slice, jittered within it), so no layer bunches up
  const plan = []
  if (radial) {
    const counts = { back: Math.round(n * longShare), front: Math.round(n * 0.3) }
    counts.mid = n - counts.back - counts.front
    for (const tier of ['back', 'mid', 'front']) {
      const m = counts[tier]
      for (let i = 0; i < m; i++) plan.push({ u: ((i + R.range(0.2, 0.8)) / m) * 2 - 1, tier })
    }
  } else {
    for (let i = 0; i < n; i++) plan.push({ u: ((i + R()) / n) * 2 - 1, tier: 'mid' })
  }

  for (const { u, tier } of plan) {
    const [x0, ys, xB] = source ? source(u) : [topCx + u * topHalf, y0, botCx + u * botHalf]
    let yEnd = R.range(Math.max(endMin, ys + 40), Math.max(endMax, ys + 60))
    let x1 = x0 + (xB - x0) * ((yEnd - ys) / (H - ys))
    const stopShort = R.range(6, 34)
    const sideShort = R() ** 1.6 // how far short of longMinX a slanting long ray gives out (0..1)
    const early = R() // some of the outermost rays stop earlier (see below)
    const earlyBy = R.range(0.12, 0.35)
    const long = tier === 'back'
    const short = tier === 'front'
    if (radial) {
      const l = Math.hypot(xB - x0, H - ys)
      // A long ray runs on until just above the floor (never through it), or, if it slants
      // further left, until it nears longMinX (stopping raggedly short of it), so it stays clear of the text
      const toFloor = (l * (floor - stopShort - ys)) / (H - ys)
      const toSide = xB < longMinX ? (l * (x0 - longMinX) * (0.94 - 0.5 * sideShort)) / (x0 - xB) : Infinity
      let reach = long ? Math.min(toFloor, toSide) : short ? (yEnd - ys) * 0.62 : yEnd - ys
      // Some of the outermost rays (the last fifth of the arc each side) stop a little earlier,
      // but never so early that they'd vanish into the fade under the sun: every ray still shows
      if (Math.abs(u) > 0.8 && early < 0.45) reach = Math.max(minReach, reach * (1 - earlyBy))
      // Thin out the bottom: about half the long rays give out on the way down. (Hashed from u,
      // not drawn from R, so the rest of the burst stays exactly as it is.)
      const hash = (k) => (Math.abs(Math.sin(u * k)) * 43758.5453) % 1
      if (long && hash(91.7) < 0.5) reach = Math.max(minReach, reach * (0.55 + 0.3 * hash(47.3)))
      x1 = x0 + ((xB - x0) / l) * reach
      yEnd = ys + ((H - ys) / l) * reach
    }
    const w = R.range(0.6, 2.4) * (long ? 0.6 : short ? 1.15 : 1)
    const op = Math.min(1, R.range(0.5, 1) * opacity * (long ? 0.62 : short ? 1.2 : 1))
    const color = R.chance(0.14) ? PALE : METAL
    const d = R() * delayMax
    const wantsDrip = R.chance(dripRate)
    const dripLen = R.range(8, 70)

    el(long ? gBack : short ? gFront : g, 'path', {
      class: 'ray',
      d: `M${r1(x0)} ${r1(ys)}L${r1(x1)} ${r1(yEnd)}`,
      pathLength: 1,
      stroke: color,
      'stroke-width': r1(w),
      'stroke-opacity': r1(op * 100) / 100,
      style: `--d:${r1(d * 100) / 100}s`,
    })

    if (!wantsDrip) continue
    const dropRx = Math.max(1, w * 0.75)
    const dropRy = dropRx * 1.35
    const len = Math.min(dripLen, dripLimit - yEnd - dropRy * 2 - 2)
    if (len < 6) continue
    const yDrip = yEnd + len
    el(drips, 'path', {
      class: 'drip',
      d: `M${r1(x1)} ${r1(yEnd)}V${r1(yDrip)}`,
      pathLength: 1,
      fill: 'none',
      stroke: color,
      'stroke-width': r1(Math.max(0.5, w * 0.55) * 10) / 10,
      'stroke-opacity': r1(op * 100) / 100,
      style: `--d:${r1((d + 1.5) * 100) / 100}s`,
    })
    el(drips, 'ellipse', {
      class: 'drop',
      cx: r1(x1),
      cy: r1(yDrip + dropRy * 0.6),
      rx: r1(dropRx),
      ry: r1(dropRy),
      fill: color,
      'fill-opacity': r1(op * 100) / 100,
      style: `--d:${r1((d + 2.05) * 100) / 100}s`,
    })
  }
  return g
}

/** One tiny irregular quadrilateral of gold leaf. */
export function fleck(parent, R, x, y, size, opacity, delay) {
  const base = R() * 90
  const pts = []
  for (let k = 0; k < 4; k++) {
    const a = ((base + k * 90 + R.range(-28, 28)) * Math.PI) / 180
    const r = size * R.range(0.5, 1.1)
    pts.push(`${r1(x + Math.cos(a) * r)},${r1(y + Math.sin(a) * r)}`)
  }
  el(parent, 'polygon', {
    class: 'fleck',
    points: pts.join(' '),
    fill: R.chance(0.2) ? PALE : METAL,
    'fill-opacity': r1(opacity * 100) / 100,
    style: `--d:${r1(delay * 100) / 100}s`,
  })
}

/**
 * Scatter n flecks. `place(R)` returns [x, y] or null to skip.
 */
export function flecks(parent, R, n, place, { size = [0.7, 2.8], opacity = [0.35, 1], scale = 1 } = {}) {
  const g = el(parent, 'g', { 'aria-hidden': 'true' })
  for (let i = 0; i < n; i++) {
    const p = place(R)
    const s = R.range(size[0], size[1])
    const op = R.range(opacity[0], opacity[1]) * scale
    const delay = 1.2 + R() * 0.6
    if (p) fleck(g, R, p[0], p[1], s, op, delay)
  }
  return g
}

/** The gold-leaf strip the rays fall from. Static: it carries a filter. */
export function leafStrip(parent, x, width, height) {
  return el(parent, 'rect', {
    x: r1(x),
    y: 0,
    width: r1(width),
    height,
    fill: METAL,
    filter: 'url(#leaf)',
  })
}
