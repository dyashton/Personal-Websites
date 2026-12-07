// The hero's ground: a broken dark glaze mended with gold. The ground is cut into plates (a
// Voronoi pattern), every break is shared by two plates, and the gold in it swells, thins, pools
// where breaks meet and in places is missing, leaving the dark gap.
//
// It is one dish struck at the suns: main breaks run out from each sun, the gold is lit by them,
// and the frame is the rim, with gold pooled where a seam reaches it.
//
// The layout is pinned: plate centres are fractions of the hero and every break has its own RNG,
// so a resize only stretches the pattern. Painted once; never animate anything inside it.
import { el, r1, clamp, lerp, rng } from './util.js'

const SEED = 52817
// Where the main breaks head from the top-right sun, as fractions of the hero (the other sun mirrors them)
const STRIKES = [[0.4, 0.04], [0.22, 0.74], [0.64, 1.02]]

/** Cut the box into one polygon per site; each side remembers which neighbour it borders. */
function voronoi(sites, box) {
  return sites.map((p, i) => {
    let poly = [
      [box[0], box[1], -1],
      [box[2], box[1], -1],
      [box[2], box[3], -1],
      [box[0], box[3], -1],
    ] // [x, y, neighbour across the side that starts here]
    sites.forEach((q, j) => {
      if (i === j || !poly.length) return
      const nx = q[0] - p[0]
      const ny = q[1] - p[1]
      const mid = (nx * (p[0] + q[0]) + ny * (p[1] + q[1])) / 2
      const side = (v) => nx * v[0] + ny * v[1] - mid
      const out = []
      poly.forEach((a, k) => {
        const b = poly[(k + 1) % poly.length]
        const da = side(a)
        const db = side(b)
        if (da <= 0) out.push(a)
        if (da <= 0 !== db <= 0) {
          const t = da / (da - db)
          out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), da <= 0 ? j : a[2]])
        }
      })
      poly = out
    })
    return poly
  })
}

/** A straight side made jagged: midpoints pushed sideways, again and again. */
function jag(a, b, R) {
  let pts = [a, b]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  let amp = 0.11
  for (let depth = 0; depth < 5; depth++) {
    const next = [pts[0]]
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const off = R.gauss() * amp * 0.5
      next.push([(x0 + x1) / 2 - (y1 - y0) * off, (y0 + y1) / 2 + (x1 - x0) * off], pts[i])
    }
    pts = next
    amp *= 0.82
    if (len / (pts.length - 1) < 7) break
  }
  return pts
}

const path = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')

/** A filled band along pts, `width[i]` wide at each point. */
function band(pts, width, grow = 0, shift = 0) {
  const left = []
  const right = []
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = -(b[1] - a[1]) / l
    const ny = (b[0] - a[0]) / l
    const h = (width[i] + grow) / 2
    left.push([x + nx * h + shift, y + ny * h + shift])
    right.push([x - nx * h + shift, y - ny * h + shift])
  })
  return path([...left, ...right.reverse()]) + 'Z'
}

/** Where a seam crosses the rim rectangle, with the direction of the rim there. */
function rimCrossings(pts, width, W, H, rim) {
  const sides = [[1, rim], [1, H - rim], [0, rim], [0, W - rim]] // [axis held fixed, its value]
  const out = []
  for (let i = 1; i < pts.length; i++) {
    for (const [axis, at] of sides) {
      const a = pts[i - 1][axis] - at
      const b = pts[i][axis] - at
      if (a <= 0 === b <= 0) continue
      const t = a / (a - b)
      const x = lerp(pts[i - 1][0], pts[i][0], t)
      const y = lerp(pts[i - 1][1], pts[i][1], t)
      // a hair of slack so a crossing exactly on the line is not lost to rounding
      if (x < rim - 1 || x > W - rim + 1 || y < rim - 1 || y > H - rim + 1) continue
      out.push({ x, y, ux: axis, uy: 1 - axis, w: width[i] })
    }
  }
  return out
}

/**
 * `suns` are the light sources [x, y]; `rim` is the frame's inner inset, or 0 where there is no frame.
 */
export function drawKintsugi(parent, W, H, desk, suns, rim) {
  const R = rng(SEED)
  const cols = desk ? 11 : 5
  const rows = desk ? 7 : 9
  const sites = []
  for (let j = -1; j <= rows; j++) {
    for (let i = -1; i <= cols; i++) {
      sites.push([((i + 0.5 + R.range(-0.46, 0.46)) / cols) * W, ((j + 0.5 + R.range(-0.46, 0.46)) / rows) * H])
    }
  }
  // a few extra centres crowd their neighbours, making small shards among the big plates
  for (let k = 0; k < (desk ? 28 : 14); k++) sites.push([R.range(0, 1) * W, R.range(0, 1) * H])
  // A main break is made by pairs of centres mirrored across its line: the side they share lies on it
  const cell = Math.min(W / cols, H / rows)
  suns.forEach(([sx, sy], k) => {
    STRIKES.forEach(([fx, fy], n) => {
      const tx = (k ? 1 - fx : fx) * W
      const ty = (k ? 1 - fy : fy) * H
      const len = Math.hypot(tx - sx, ty - sy)
      const ux = (tx - sx) / len
      const uy = (ty - sy) / len
      // clear the grid centres that would pull the break off its line
      for (let i = sites.length - 1; i >= 0; i--) {
        const dx = sites[i][0] - sx
        const dy = sites[i][1] - sy
        const along = dx * ux + dy * uy
        if (!sites[i][2] && along > 0 && along < len && Math.abs(dx * uy - dy * ux) < cell * 0.6) sites.splice(i, 1)
      }
      // each side is spaced on its own, so breaks leave the line one at a time and never as crosses
      for (const side of [-1, 1]) {
        for (let d = cell * R.range(0.2, 1); d < len; d += cell * R.range(0.65, 1.35)) {
          const off = cell * R.range(0.28, 0.55)
          sites.push([sx + ux * d - uy * off * side, sy + uy * d + ux * off * side, `${k}-${n}`, side])
        }
      }
    })
  })
  const cells = voronoi(sites, [-W * 0.5, -H * 0.5, W * 1.5, H * 1.5])
  const scale = clamp(Math.min(W / 1500, H / 750), 0.6, 1.25) * 0.55 // seam weight, matched to the plate size
  const onScreen = ([x, y]) => x > -40 && x < W + 40 && y > -40 && y < H + 40

  const defs = el(parent, 'defs')
  // Gold that turns from bronze to bright and back as it crosses the picture
  const gold = el(defs, 'linearGradient', { id: 'k-gold', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 120, y2: 85, spreadMethod: 'reflect' })
  for (const [o, c] of [[0, '#80591a'], [0.32, '#c9972f'], [0.55, '#ffe9a6'], [0.63, '#fffbe6'], [0.72, '#dcab45'], [1, '#8a641f']]) el(gold, 'stop', { offset: o, 'stop-color': c })
  // Mottling on the glaze: soft clouds of lighter grey
  const mottle = el(defs, 'filter', { id: 'k-mottle', x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' })
  el(mottle, 'feTurbulence', { type: 'fractalNoise', baseFrequency: 0.014, numOctaves: 5, seed: 8 })
  el(mottle, 'feColorMatrix', { type: 'matrix', values: '0 0 0 0 .55  0 0 0 0 .58  0 0 0 0 .64  1.7 0 0 0 -.74' })

  // Walk each break once, so both plates beside it share its jagged line
  const breaks = new Map()
  const outline = cells.map((poly, i) =>
    poly.flatMap((v, k) => {
      const next = poly[(k + 1) % poly.length]
      const j = v[2]
      if (j < 0) return [[v[0], v[1]]]
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      let b = breaks.get(key)
      if (!b) {
        const own = rng(SEED + 7919 * Math.min(i, j) + 104729 * Math.max(i, j))
        b = { from: i, pts: jag([v[0], v[1]], [next[0], next[1]], own), R: own, main: Boolean(sites[i][2]) && sites[i][2] === sites[j][2] && sites[i][3] !== sites[j][3] }
        breaks.set(key, b)
      }
      return (b.from === i ? b.pts : [...b.pts].reverse()).slice(0, -1)
    }),
  )

  // Inside the rim only
  const all = el(parent, 'g')
  const glaze = el(all, 'g')
  if (rim) {
    const clip = el(defs, 'clipPath', { id: 'k-rim' })
    el(clip, 'rect', { x: rim, y: rim, width: W - rim * 2, height: H - rim * 2 })
    glaze.setAttribute('clip-path', 'url(#k-rim)')
  } else {
    // no frame on phones: the art fades out above the name instead of ending in a hard edge
    const g = el(defs, 'linearGradient', { id: 'ground-foot', x1: 0, y1: 0, x2: 0, y2: 1 })
    for (const [o, c] of [[0.6, '#fff'], [1, '#000']]) el(g, 'stop', { offset: o, 'stop-color': c })
    const m = el(defs, 'mask', { id: 'foot', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H })
    el(m, 'rect', { width: W, height: H, fill: 'url(#ground-foot)' })
    all.setAttribute('mask', 'url(#foot)')
  }
  const stone = el(glaze, 'g', { opacity: 0.11 }) // plates and gaps: the same faintness everywhere

  // The gold is lit by the suns: bright beside them, 15% far away
  const light = el(defs, 'radialGradient', { id: 'k-light' })
  for (const [o, a] of [[0.12, 0.32], [0.4, 0.18], [0.7, 0.05], [1, 0]]) el(light, 'stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a })
  const lit = el(defs, 'mask', { id: 'k-lit', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H })
  el(lit, 'rect', { width: W, height: H, fill: 'rgb(22,22,22)' })
  const reach = desk ? W * 0.56 : H * 0.9
  for (const [sx, sy] of suns) el(lit, 'circle', { cx: r1(sx), cy: r1(sy), r: r1(reach), fill: 'url(#k-light)' })
  const shine = el(glaze, 'g', { mask: 'url(#k-lit)' })

  // 1. The plates, each its own shade of dark glaze
  const plates = el(stone, 'g')
  outline.forEach((pts) => {
    if (!pts.some(onScreen)) return
    const light = R.chance(0.5)
    el(plates, 'path', { d: path(pts) + 'Z', fill: light ? '#8b93a4' : '#000', 'fill-opacity': r1(R.range(0.2, light ? 0.9 : 3) * 10) / 100 })
  })
  el(stone, 'rect', { width: W, height: H, filter: 'url(#k-mottle)', opacity: 0.34 })

  // flecks of gold caught in the glaze, in drifts
  const drift = el(shine, 'g', { fill: '#c9a24e' })
  for (let c = 0; c < (desk ? 34 : 16); c++) {
    const cx = R.range(0, W)
    const cy = R.range(0, H)
    for (let k = 0; k < 38; k++) el(drift, 'circle', { cx: r1(cx + R.gauss() * 20), cy: r1(cy + R.gauss() * 14), r: r1(R.range(0.25, 0.7)), 'fill-opacity': r1(R.range(0.15, 0.55) * 100) / 100 })
  }

  // 2. The breaks: dark gap, gold in it, a bright lip
  const gaps = el(stone, 'g', { fill: '#020304' })
  const seams = el(shine, 'g', { fill: 'url(#k-gold)' })
  const lips = el(shine, 'g', { opacity: 0.4, fill: 'none', stroke: '#fff0bd', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  const specks = el(shine, 'g', { fill: 'url(#k-gold)' })
    const pools = []
  for (const { pts, R: own, main } of breaks.values()) {
    if (!pts.some(onScreen)) continue
    const n = pts.length
    const base = (main ? own.range(4.5, 6) : own.range(1.1, 4.4)) * scale
    const dry = !main && own.chance(0.12) // a break the gold never reached
    let w = base
    const width = pts.map((_, i) => {
      const t = i / (n - 1)
      w = clamp(w + own.gauss() * base * 0.28, base * 0.3, base * 1.7)
      const pool = Math.exp(-t / 0.09) + Math.exp(-(1 - t) / 0.09) // swells where breaks meet
      return w * (1 + pool * (0.6 + own.range(-0.3, 0.4))) // ragged, molten edges at the joints
    })
    el(gaps, 'path', { d: band(pts, width, 4.5 * scale, 1.4) })
    if (dry) continue
    el(seams, 'path', { d: band(pts, width) })
    if (rim) pools.push(...rimCrossings(pts, width, W, H, rim))
    // the lip catches the light along some stretches only
    for (let i = 0; i < n - 2; i += 2) {
      if (!own.chance(0.34)) continue
      el(lips, 'path', {
        d: path(pts.slice(i, i + 3).map(([x, y], k) => [x - width[i + k] * 0.22, y - width[i + k] * 0.22])),
        'stroke-width': r1(Math.max(0.5, width[i] * 0.22)),
        'stroke-opacity': r1(own.range(0.3, 0.9) * 100) / 100,
      })
    }
    // gold dust spilled beside the seam
    for (let s = 0; s < n; s++) {
      if (!own.chance(0.1)) continue
      const [x, y] = pts[s]
      el(specks, 'circle', { cx: r1(x + own.gauss() * 6), cy: r1(y + own.gauss() * 6), r: r1(own.range(0.3, 0.8)), 'fill-opacity': r1(own.range(0.3, 0.8) * 100) / 100 })
    }
  }

  // 3. The rim: where a seam reaches the frame its gold runs a little way along the line. The frame
  // itself fades out towards the suns, so the pools do too.
  for (const { x, y, ux, uy, w } of pools) {
    const near = Math.min(...suns.map(([sx, sy]) => Math.hypot(x - sx, y - sy)))
    const strength = clamp((near - W * 0.22) / (W * 0.3), 0, 1) * 0.3
    if (!strength) continue
    if (R.chance(0.3)) continue // not every seam reaches the line
    const run = 6 + w * R.range(2, 7)
    const lean = R.range(0.25, 1) * (R.chance(0.5) ? 1 : -1) // runs further one way than the other
    const t = [-1, -0.6, -0.25, 0, 0.2, 0.55, 1].map((v) => (v * lean > 0 ? v : v * 0.3))
    const thick = [0.4, w * 0.4, w * 0.8, w * 1.3, w * 0.9, w * 0.5, 0.4]
    el(all, 'path', {
      d: band(t.map((v) => [x + ux * v * run, y + uy * v * run]), thick.map((v) => v * R.range(0.75, 1.25))),
      fill: 'url(#k-gold)',
      'fill-opacity': r1(strength * 100) / 100,
    })
  }
}
