// <ad-kintsugi>: gold-mended cracks: hidden structure, revealed in gold.
//   surface  lacquer | celadon | none   (none = transparent overlay; add class="overlay")
//   density  0.5–2, how many cracks     (default 1)
import { el, r1, clamp } from '../js/util.js'
import { fleck } from '../js/gold.js'
import { defineDrawn, num } from './base.js'

/** A wandering crack from `start`, with occasional branches. Returns a list of polylines. */
function grow(R, start, heading, steps, step, W, H, depth, density, out) {
  const pts = [start]
  let h = heading
  for (let k = 0; k < steps; k++) {
    h += R.gauss() * 0.24
    const [x, y] = pts[pts.length - 1]
    const s = step * R.range(0.6, 1.3)
    const nx = x + Math.cos(h) * s
    const ny = y + Math.sin(h) * s
    pts.push([nx, ny])
    if (nx < -2 || nx > W + 2 || ny < -2 || ny > H + 2) break
    if (depth < 2 && k > 1 && R.chance(0.07 * density)) {
      const side = R.chance(0.5) ? 1 : -1
      grow(R, [nx, ny], h + side * R.range(0.5, 1.2), Math.floor((steps - k) * R.range(0.3, 0.7)), step * 0.85, W, H, depth + 1, density, out)
    }
  }
  if (pts.length > 2) out.push({ pts, depth })
  return out
}

/** Outline a polyline as a filled seam whose width wavers and tapers at the free end. */
function seamPolygon(R, pts, w0, fromEdge) {
  const left = []
  const right = []
  const phase = R() * 10
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const t = i / (n - 1)
    const taperEnd = t > 0.75 ? 1 - ((t - 0.75) / 0.25) * 0.8 : 1
    const taperStart = fromEdge ? 1 : Math.min(1, 0.2 + t * 4)
    const wobble = 0.6 + 0.4 * Math.sin(phase + i * 0.9) + R.range(-0.12, 0.12)
    const w = (w0 * wobble * taperEnd * taperStart) / 2
    left.push(`${r1(pts[i][0] + nx * w)},${r1(pts[i][1] + ny * w)}`)
    right.push(`${r1(pts[i][0] - nx * w)},${r1(pts[i][1] - ny * w)}`)
  }
  return [...left, ...right.reverse()].join(' ')
}

function drawKintsugi(svg, W, H, stream, host) {
  const R = stream(1)
  const surface = host.getAttribute('surface') ?? 'lacquer'
  const density = clamp(num(host, 'density', 1), 0.2, 3)

  if (surface !== 'none') {
    el(svg, 'rect', { width: W, height: H, fill: surface === 'celadon' ? 'url(#g-celadon)' : 'url(#g-lacquer)' })
    el(svg, 'ellipse', { cx: r1(W * 0.3), cy: r1(H * 0.2), rx: r1(W * 0.45), ry: r1(H * 0.3), fill: 'url(#g-sheen)' })
  }

  const step = clamp(Math.min(W, H) / 26, 6, 22)
  const mains = clamp(Math.round(2 + (density * W * H) / 70000), 2, 14)
  const cracks = []
  for (let i = 0; i < mains; i++) {
    // Start on an edge (like a crack running in from a rim) or, sometimes, inside
    const edge = Math.floor(R() * 5)
    const starts = [
      [[R() * W, 0], Math.PI / 2],
      [[W, R() * H], Math.PI],
      [[R() * W, H], -Math.PI / 2],
      [[0, R() * H], 0],
      [[R.range(0.25, 0.75) * W, R.range(0.25, 0.75) * H], R() * Math.PI * 2],
    ]
    const [start, heading] = starts[edge]
    const found = grow(R, start, heading + R.range(-0.5, 0.5), Math.round(((W + H) / step) * R.range(0.35, 0.7)), step, W, H, 0, density, [])
    for (const c of found) cracks.push({ ...c, fromEdge: edge < 4 && c.depth === 0 })
  }

  const w0 = clamp(Math.min(W, H) / 110, 1.6, 4.2)
  const fills = el(svg, 'g', { fill: 'url(#g-metal)' })
  const lines = el(svg, 'g', { fill: 'none', stroke: '#f7e1a0', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
  cracks.forEach((c, i) => {
    const d = Math.min(1.2, i * 0.09)
    el(fills, 'polygon', {
      class: 'fade',
      points: seamPolygon(R, c.pts, w0 * Math.pow(0.62, c.depth), c.fromEdge),
      style: `--d:${r1((d + 0.8) * 100) / 100}s`,
    })
    el(lines, 'path', {
      class: 'seam',
      pathLength: 1,
      d: 'M' + c.pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L'),
      'stroke-width': r1(Math.max(0.5, w0 * 0.22 * Math.pow(0.7, c.depth)) * 10) / 10,
      'stroke-opacity': 0.75,
      style: `--d:${r1(d * 100) / 100}s`,
    })
  })

  // A few small gold-filled losses where the ceramic chipped at a seam
  const patches = el(svg, 'g')
  const nPatches = Math.round(3 * density + mains * 0.6)
  for (let i = 0; i < nPatches && cracks.length; i++) {
    const c = cracks[Math.floor(R() * cracks.length)]
    const [x, y] = c.pts[Math.floor(R() * c.pts.length)]
    fleck(patches, R, x, y, w0 * R.range(1.1, 2.4), 0.95, 1.5 + R() * 0.5)
  }
}

defineDrawn('ad-kintsugi', drawKintsugi, { animate: 'view' })
