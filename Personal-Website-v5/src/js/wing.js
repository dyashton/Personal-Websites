// The gold-leaf wing (the hero's "sun") and the gold dust that falls from it.
//
// Each row of feathers is one <svg> carrying the #leaf filter. The
// browser can then animate each row as a composited layer (CSS transform/opacity: the
// "breathing"), so the filter is rasterised once rather than re-run every frame.
// The dust is a separate <svg> of plain flecks that drift down (CSS), so its motion never
// repaints the rays.
import { el, r1, rad, lerp, streams } from './util.js'
import { flecks } from './gold.js'

export const desktopMQ = matchMedia('(min-width: 900px)')

/** Where the wing sits, shared with the ray fan that pours from it. */
export function wingGeom(W, H) {
  const px = W * 1.015
  const py = -H * 0.03
  const L = Math.min(0.24 * W, 0.46 * H)
  const c = { x: px + Math.cos(rad(135)) * L * 0.55, y: py + Math.sin(rad(135)) * L * 0.55 }
  return { px, py, L, c }
}

/* ---------- Feathers ---------- */

/** Back row (long) to front row (short): same rows and RNG order as the original wing. */
function feathers(R, W, H) {
  const { px, py, L } = wingGeom(W, H)
  const rows = [
    { n: 9, len: 1, alpha: 0.72, a0: 98, a1: 172 },
    { n: 7, len: 0.66, alpha: 0.86, a0: 101, a1: 168 },
    { n: 5, len: 0.4, alpha: 1, a0: 104, a1: 164 },
  ]
  const out = []
  for (const row of rows) {
    for (let j = 0; j < row.n; j++) {
      const a = rad(lerp(row.a0, row.a1, j / (row.n - 1)) + R.range(-3, 3))
      const len = L * row.len * R.range(0.9, 1.06)
      const w = len * R.range(0.075, 0.1)
      const bend = R.range(-0.07, 0.07) * len
      const streakJitter = R.range(-0.15, 0.15) * w
      const streakW = r1(R.range(0.7, 1.2) * 10) / 10
      out.push({ px, py, a, len, w, bend, streakW, streakJitter, alpha: row.alpha, row: rows.indexOf(row) })
    }
  }
  return out
}

/** A row of feathers in one <svg>: it breathes as a whole (one layer; 21 separate ones stuttered). */
function rowSvg(list, R, W, H) {
  const { px, py, L } = wingGeom(W, H)
  const reach = Math.max(...list.map((f) => f.len)) * 1.12 + 8
  const back = L * 0.2
  const [x0, y0] = [Math.floor(px - reach), Math.floor(py - back)]
  const [w, h] = [Math.ceil(reach + back), Math.ceil(reach + back)]
  const svg = el(null, 'svg', { class: 'leaf', viewBox: `${x0} ${y0} ${w} ${h}`, 'aria-hidden': 'true', focusable: 'false' })
  svg.style.cssText =
    `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;` +
    `transform-origin:${r1(px - x0)}px ${r1(py - y0)}px;` +
    `--dur:${r1(R.range(7, 11))}s;--del:${r1(-R.range(0, 9))}s;` +
    `--grow:${(1 + R.range(0.02, 0.035)).toFixed(3)};--tilt:${r1(R.range(-0.8, 0.8) * 10) / 10}deg`
  for (const f of list) feather(svg, f)
  return svg
}

function feather(svg, f) {
  const ca = Math.cos(f.a)
  const sa = Math.sin(f.a)
  const at = (u, v) => [f.px + u * ca - v * sa, f.py + u * sa + v * ca]
  const P = (u, v) => at(u, v).map(r1).join(' ')

  const g = el(svg, 'g', { filter: 'url(#leaf)', opacity: 0.46 })
  el(g, 'path', {
    d:
      `M${P(0, -f.w * 0.3)}` +
      `Q${P(f.len * 0.42, -f.w * 1.3 + f.bend * 0.5)} ${P(f.len, f.bend)}` +
      `Q${P(f.len * 0.42, f.w * 1.3 + f.bend * 0.5)} ${P(0, f.w * 0.3)}Z`,
    fill: 'url(#g-metal)',
    'fill-opacity': f.alpha,
    stroke: '#6b4f1d',
    'stroke-width': 0.5,
    'stroke-opacity': 0.55,
  })
  el(g, 'path', {
    d: `M${P(f.len * 0.08, 0)}Q${P(f.len * 0.5, f.bend * 0.45 + f.streakJitter)} ${P(f.len * 0.86, f.bend * 0.82)}`,
    fill: 'none',
    stroke: '#3b2a0e',
    'stroke-width': f.streakW,
    'stroke-opacity': 0.55,
    'stroke-linecap': 'round',
  })
}

/* ---------- The sun's face ---------- */

/**
 * The disc the feathers flare from, centred on the sun's pivot (mostly off the corner): hammered
 * leaf, painted once and turned slowly as a single layer.
 */
function sun(layer, R, W, H) {
  const { px, py, L } = wingGeom(W, H)
  const r = L * 0.5
  const disc = (cls, build) => {
    const svg = el(null, 'svg', {
      class: cls,
      viewBox: `${r1(px - r)} ${r1(py - r)} ${r1(2 * r)} ${r1(2 * r)}`,
      'aria-hidden': 'true',
      focusable: 'false',
    })
    svg.style.cssText = `left:${r1(px - r)}px;top:${r1(py - r)}px;width:${r1(2 * r)}px;height:${r1(2 * r)}px`
    build(svg)
    layer.append(svg)
  }

  // Hammered leaf: the gold with its crinkle, beaten rings and the odd dark seam (these show the turn)
  disc('sun-face', (svg) => {
    // Pale, white-hot centre to deep gold at the rim (radial, so only the texture shows the turn)
    const grad = el(el(svg, 'defs'), 'radialGradient', { id: 'sun-grad', gradientUnits: 'userSpaceOnUse', cx: r1(px), cy: r1(py), r: r1(r) })
    for (const [o, c] of [[0, '#cfb064'], [0.35, '#b8944a'], [0.75, '#997430'], [1, '#735219']]) el(grad, 'stop', { offset: o, 'stop-color': c })
    const g = el(svg, 'g', { filter: 'url(#leaf)', opacity: 0.62 })
    el(g, 'circle', { cx: r1(px), cy: r1(py), r: r1(r), fill: 'url(#sun-grad)' })
    el(g, 'circle', { cx: r1(px), cy: r1(py), r: r1(r - 1.2), fill: 'none', stroke: '#fbe7a8', 'stroke-width': 1, 'stroke-opacity': 0.25 })
    el(g, 'circle', { cx: r1(px), cy: r1(py), r: r1(r - 0.4), fill: 'none', stroke: '#5a4116', 'stroke-width': 0.8 })
    for (const k of [0.34, 0.58, 0.8, 0.93]) {
      const c = 2 * Math.PI * r * k
      el(g, 'circle', {
        cx: r1(px),
        cy: r1(py),
        r: r1(r * k),
        fill: 'none',
        stroke: '#5a4116',
        'stroke-width': r1(R.range(0.5, 1.1) * 10) / 10,
        'stroke-opacity': r1(R.range(0.25, 0.45) * 100) / 100,
        'stroke-dasharray': `${r1(c * R.range(0.08, 0.2))} ${r1(c * R.range(0.04, 0.12))} ${r1(c * R.range(0.15, 0.3))} ${r1(c * R.range(0.05, 0.1))}`,
      })
    }
    for (let i = 0; i < 9; i++) {
      const a = R() * 2 * Math.PI
      const r0 = r * R.range(0.15, 0.6)
      const r2 = Math.min(r * 0.97, r0 + r * R.range(0.15, 0.4))
      const bend = R.range(-0.18, 0.18)
      const P = (rr, t) => `${r1(px + Math.cos(a + t) * rr)} ${r1(py + Math.sin(a + t) * rr)}`
      el(g, 'path', {
        d: `M${P(r0, 0)}Q${P((r0 + r2) / 2, bend)} ${P(r2, bend * 0.4)}`,
        fill: 'none',
        stroke: '#3b2a0e',
        'stroke-width': r1(R.range(0.5, 1.2) * 10) / 10,
        'stroke-opacity': 0.5,
        'stroke-linecap': 'round',
      })
    }
  })
}

/** Mount the wing into `layer` (a div over the scene) and rebuild it when the scene resizes. */
export function mountWing(layer, { seed }) {
  let w = 0
  let h = 0
  const build = () => {
    const W = Math.round(layer.clientWidth)
    const H = Math.round(layer.clientHeight)
    if (!W || !H || (W === w && H === h)) return
    w = W
    h = H
    layer.replaceChildren()
    const { px, py } = wingGeom(W, H)
    layer.style.transformOrigin = `${r1(px)}px ${r1(py)}px` // the sun grows in from its centre (CSS: sun-grow)
    if (!desktopMQ.matches) return
    const stream = streams(seed)
    const list = feathers(stream(1), W, H)
    const timing = stream(6)
    for (const row of [0, 1, 2]) layer.append(rowSvg(list.filter((f) => f.row === row), timing, W, H))
    sun(layer, stream(8), W, H)
  }
  new ResizeObserver(() => requestAnimationFrame(build)).observe(layer)
}

/* ---------- Falling gold dust ---------- */

/**
 * Flecks shed by the wing and drifting down through the light. Each falls a little way,
 * slowly, fading in and out, then starts again (painted by stage.js).
 */
export function drawDust(svg, W, H, stream) {
  const desk = desktopMQ.matches
  const groups = []

  if (desk) {
    const { L, c } = wingGeom(W, H)
    groups.push(
      flecks(svg, stream(2), 120, (R) => {
        const x = c.x + R.gauss() * L * 0.34
        const y = c.y + R.gauss() * L * 0.26 + Math.abs(R.gauss()) * H * 0.14
        return x > 0 && x < W && y > 0 && y < H ? [x, y] : null
      }),
    )
  }

  // Dust in the ray fan: under the wing on desktop, under the top of the fan on phones
  const src = desk ? wingGeom(W, H).c : { x: W / 2, y: 0 }
  const spread0 = desk ? W * 0.05 : W * 0.16
  groups.push(
    flecks(svg, stream(4), desk ? 90 : 55, (R) => {
      const t = Math.pow(R(), 2.2)
      const y = src.y + 4 + t * H * 0.5
      const x = src.x - (desk ? t * W * 0.12 : 0) + R.gauss() * (spread0 + t * W * 0.12)
      return x > 0 && x < W && y > 0 && y < H ? [x, y] : null
    }),
  )

  const R = stream(7)
  for (const g of groups) {
    for (const p of g.children) {
      p.setAttribute('class', 'mote')
      p.style.cssText =
        `--fall:${r1(R.range(0.08, 0.22) * H)}px;--drift:${r1(R.range(-14, 6))}px;` +
        `--dur:${r1(R.range(14, 30))}s;--del:${r1(-R.range(0, 30))}s;--o:${p.getAttribute('fill-opacity') ?? 1}`
    }
  }
}
