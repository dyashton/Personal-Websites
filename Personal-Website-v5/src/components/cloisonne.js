// <ad-cloisonne>: cracked-ice (bingliewen) cloisonné: gold wire cells filled with
// muted enamel, with an optional scatter of gold plum blossoms ("plum on cracked ice").
//   cell     target cell size in px      (default 56)
//   blossoms number of plum blossoms     (default: a few, scaled by area; 0 = none)
// Enamel colours stay in the site's blue/teal range: no red (spec §10).
import { el, r1, clamp } from '../js/util.js'
import { defineDrawn, num } from './base.js'

const ENAMEL = ['#17243d', '#1b2c4a', '#203553', '#1d3a45', '#24485a', '#142036', '#1a3140']

const area = (poly) => {
  let s = 0
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i]
    const [x2, y2] = poly[(i + 1) % poly.length]
    s += x1 * y2 - x2 * y1
  }
  return Math.abs(s) / 2
}

const centroid = (poly) => {
  let x = 0
  let y = 0
  for (const p of poly) {
    x += p[0]
    y += p[1]
  }
  return [x / poly.length, y / poly.length]
}

/** Split a convex polygon by the line through c with direction angle a. */
function split(poly, c, a) {
  const dx = Math.cos(a)
  const dy = Math.sin(a)
  const side = (p) => dx * (p[1] - c[1]) - dy * (p[0] - c[0])
  const A = []
  const B = []
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]
    const q = poly[(i + 1) % poly.length]
    const sp = side(p)
    const sq = side(q)
    if (sp >= 0) A.push(p)
    if (sp <= 0) B.push(p)
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) {
      const t = sp / (sp - sq)
      const m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      A.push(m)
      B.push(m)
    }
  }
  return A.length > 2 && B.length > 2 ? [A, B] : null
}

function blossom(parent, x, y, r) {
  const g = el(parent, 'g', { fill: 'none', stroke: '#e2bd5c', 'stroke-width': 1 })
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 72) * (Math.PI / 180)
    el(g, 'circle', { cx: r1(x + Math.cos(a) * r * 0.62), cy: r1(y + Math.sin(a) * r * 0.62), r: r1(r * 0.42) })
  }
  el(g, 'circle', { cx: r1(x), cy: r1(y), r: r1(r * 0.18), fill: '#e2bd5c', stroke: 'none' })
}

function drawCloisonne(svg, W, H, stream, host) {
  const R = stream(1)
  const cell = clamp(num(host, 'cell', 56), 20, 200)
  const target = clamp(Math.round((W * H) / (cell * cell)), 4, 600)

  let cells = [
    [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ],
  ]
  let guard = 0
  while (cells.length < target && guard++ < target * 4) {
    // Split the largest cell through (near) its centre at a random angle
    let bi = 0
    for (let i = 1; i < cells.length; i++) if (area(cells[i]) > area(cells[bi])) bi = i
    const poly = cells[bi]
    const [cx, cy] = centroid(poly)
    const j = Math.sqrt(area(poly)) * 0.15
    const parts = split(poly, [cx + R.range(-j, j), cy + R.range(-j, j)], R() * Math.PI)
    if (parts) cells.splice(bi, 1, ...parts)
  }

  const fills = el(svg, 'g')
  const toPts = (p) => p.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')
  for (const p of cells) {
    el(fills, 'polygon', { points: toPts(p), fill: ENAMEL[Math.floor(R() * ENAMEL.length)] })
  }
  // Fired-glass sheen across the whole field
  el(svg, 'rect', { width: W, height: H, fill: 'url(#g-sheen)' })

  // Gold wires: a darker body with a bright core reads as raised metal
  const wires = el(svg, 'g', { fill: 'none', 'stroke-linejoin': 'round' })
  const ww = clamp(cell / 30, 1.2, 2.4)
  for (const p of cells) {
    el(wires, 'polygon', { points: toPts(p), stroke: '#9c7329', 'stroke-width': r1(ww * 1.6 * 10) / 10 })
  }
  for (const p of cells) {
    el(wires, 'polygon', { points: toPts(p), stroke: '#e9c86a', 'stroke-width': r1(ww * 0.6 * 10) / 10 })
  }

  const n = host.hasAttribute('blossoms') ? num(host, 'blossoms', 0) : Math.round((W * H) / 60000)
  const flowers = el(svg, 'g')
  for (let i = 0; i < n; i++) blossom(flowers, R() * W, R() * H, clamp(cell * 0.22, 6, 14))
}

defineDrawn('ad-cloisonne', drawCloisonne, { animate: 'none' })
