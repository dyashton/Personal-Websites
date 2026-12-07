// Hero scene (spec §4.2): the ground (kintsugi cracks from the top-left corner, glow) and the rays.
// The wing and the falling gold dust are separate layers (src/js/wing.js).
import { el, r1, clamp, lerp, rad, rng } from './util.js'
import { rays } from './gold.js'
import { desktopMQ, wingGeom } from './wing.js'

// The crack layout, picked for the cracks down the whole left edge (2026-12-07): it keeps the area behind the name and
// lede quiet. Change it only to pick a different layout on purpose.
const CRACK_SEED = 910698

export function drawHero(svg, W, H) {
  const desk = desktopMQ.matches
  // Desktop: the light fans out from the gold-leaf wing's corner (top right): straight down
  // from its lower feathers, slanting down-left from its upper ones, and clear of the text.
  // Phones (no wing): it falls from the top edge, centred.
  const wing = wingGeom(W, H)
  const src = desk ? { x: wing.c.x, y: Math.max(0, wing.c.y) } : { x: 0.5 * W, y: 0 }
  const topHalf = desk ? wing.L * 0.38 : 0.16 * W

  // 0. The lacquer ground, broken from the top-left corner and mended in gold (behind the light)
  cornerCracks(svg, rng(CRACK_SEED), W, H, desk, src.x)

  // 1. Glow where the light leaves the wing
  el(svg, 'ellipse', {
    cx: r1(src.x),
    cy: r1(src.y),
    rx: r1(Math.max(topHalf * 4.2, W * 0.32)),
    ry: r1(H * 0.62),
    fill: 'url(#g-glow)',
  })
  // ...and its twin under the second sun, bottom left
  if (desk) {
    const twin = svg.lastChild.cloneNode()
    twin.setAttribute('transform', `rotate(180 ${r1(W / 2)} ${r1(H / 2)})`)
    svg.append(twin)
  }
}

/* ---------- Rays ----------
   The rays live in RAY_LAYERS stacked <svg>s, each holding every RAY_LAYERS-th ray. Each layer
   breathes (CSS: .ray-layer) by scaling about the light's source on its own rhythm, so rays seem
   to reach out and draw back at random. It's a composited transform: nothing is redrawn. The
   drawn length is the longest a ray gets, so none can breathe through the frame. */
export const RAY_LAYERS = 4

export const drawRays = (layer) => (svg, W, H, stream) => {
  const desk = desktopMQ.matches
  const wing = wingGeom(W, H)
  const src = desk ? { x: wing.c.x, y: Math.max(0, wing.c.y) } : { x: 0.5 * W, y: 0 }
  const topHalf = desk ? wing.L * 0.38 : 0.16 * W
  const botHalf = 0.52 * W
  // A sunburst from the sun's centre, across the same arc as its feathers (98-172 deg), stopping
  // short of the left so the light stays clear of the text. The fade mask hides it under the sun.
  const fromWing = (u) => {
    const phi = rad(lerp(97, 158, (u + 1) / 2))
    return [wing.px, wing.py, wing.px + ((H - wing.py) * Math.cos(phi)) / Math.sin(phi)]
  }
  svg.style.transformOrigin = desk ? `${r1(wing.px)}px ${r1(wing.py)}px` : '50% 0'

  // On desktop they fade in from nothing at the corner to full strength at the leaf tips, so the
  // light seems to gather under the wing and leave from its edge. One CSS mask on the layers' box:
  // an SVG mask in each layer made the intro stutter.
  const fade = desk
    ? `radial-gradient(circle at ${r1(wing.px)}px ${r1(wing.py)}px, transparent ${r1(wing.L * 0.5)}px, #000 ${r1(wing.L)}px)`
    : ''
  svg.parentElement.style.maskImage = fade
  svg.parentElement.style.webkitMaskImage = fade
  rays(svg, stream(3), {
    W,
    H,
    n: clamp(Math.round(W / 9), 80, 170),
    topCx: src.x,
    topHalf,
    botHalf,
    y0: src.y,
    source: desk ? fromWing : null,
    radial: desk,
    // Layered: some of the steeper ones come all the way down to the frame (faint, at the back),
    // clear of the text; a short bright tier sits in front
    longShare: 0.35,
    longMinX: 0.5 * W,
    floor: H - 34, // the frame's inner line (.hero-frame::after)
    minReach: wing.L * 1.15, // past the feather tips, where the rays are at full strength
    // Desktop: lengths from the sun's centre (past the feather tips, about halfway down the left)
    endMin: desk ? Math.max(wing.L * 1.2, 0.45 * H) : 0.3 * H,
    endMax: desk ? Math.min(1.1 * H, 0.42 * W) : 0.95 * H,
    // Soft light, no drips: the rays just thin out where they end
    opacity: 0.58,
    dripRate: 0,
  })
  // Every layer draws the same burst from the same stream, then keeps only its own share
  svg.querySelectorAll('.ray').forEach((p, i) => {
    if (i % RAY_LAYERS !== layer) p.remove()
  })
}

/* ---------- Kintsugi: cracks from the top-left corner ----------
   The ground breaks at the top-left corner and the cracks run out across the hero: nearly
   straight, then a kink, branching as they go. Each crack is one tapered shape (no overlapping
   pieces, so no beads where pieces meet) laid in a dark groove, with a faint lit lip. Its gold
   runs from dark, old gold to pale, lit gold: brighter near the glow of the ray fan, with its
   own tone and drift along its length, darker towards the tip. On load a soft sweep from the left
   uncovers them (CSS: .ground-wipe; drawing each crack in repainted every frame and stuttered). Keep them part of the ground: dim, never a feature. */

// Gold, from old and shadowed (0) to newly lit (1)
const GOLDS = [
  [74, 55, 20],
  [138, 104, 46],
  [201, 160, 82],
  [240, 214, 140],
]
function goldAt(v) {
  const f = clamp(v, 0, 1) * (GOLDS.length - 1)
  const k = Math.min(GOLDS.length - 2, Math.floor(f))
  const c = GOLDS[k].map((a, j) => Math.round(lerp(a, GOLDS[k + 1][j], f - k)))
  return `rgb(${c.join(',')})`
}

/**
 * The crack network, as polylines. Cracks grow like real ones: radial cracks leave the corner at
 * distinct angles, then side cracks peel off at wide angles. No crack crosses another: one that
 * meets another stops dead against it (a T-junction, `hit`), so side cracks bridging between
 * radials close the ground off into pieces, as glaze breaks.
 *
 * Pinned layout: the step is a fixed fraction of the reach (so a crack has the same number of
 * steps at any size) and every crack draws from its own RNG, seeded from its parent, so a
 * pixel's change in the hero's size only scales the pattern; it can never reshuffle it.
 */
export function crackNetwork(R, W, H, desk) {
  const origin = [-6, -6]
  // They cover the whole hero. The step is still sized from half the width, which sets the scale
  // of the broken pieces.
  const reach = Math.hypot(W * 0.5, H)
  const STEPS = 90
  const step = reach / STEPS
  const cracks = []

  // Every laid segment, in a coarse grid, so a growing crack can find what it would run into
  const cell = step * 3
  const grid = new Map()
  const segs = []
  const cellsOf = (a, b, fn) => {
    const [i0, i1] = [Math.floor(Math.min(a[0], b[0]) / cell), Math.floor(Math.max(a[0], b[0]) / cell)]
    const [j0, j1] = [Math.floor(Math.min(a[1], b[1]) / cell), Math.floor(Math.max(a[1], b[1]) / cell)]
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) fn(`${i},${j}`)
  }
  const lay = (a, b, id) => {
    const k = segs.push({ a, b, id }) - 1
    cellsOf(a, b, (key) => (grid.get(key) || grid.set(key, []).get(key)).push(k))
  }
  // First point where a→b meets another crack (ignoring its own, and anything at its very start)
  const meet = (a, b, id) => {
    let best = null
    const seen = new Set()
    const rx = b[0] - a[0]
    const ry = b[1] - a[1]
    cellsOf(a, b, (key) => {
      for (const k of grid.get(key) || []) {
        if (seen.has(k)) continue
        seen.add(k)
        const sg = segs[k]
        if (sg.id === id) continue
        const sx = sg.b[0] - sg.a[0]
        const sy = sg.b[1] - sg.a[1]
        const den = rx * sy - ry * sx
        if (Math.abs(den) < 1e-9) continue
        const qx = sg.a[0] - a[0]
        const qy = sg.a[1] - a[1]
        const t = (qx * sy - qy * sx) / den
        const u = (qx * ry - qy * rx) / den
        if (t > 0.02 && t <= 1 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t }
      }
    })
    return best && [a[0] + rx * best.t, a[1] + ry * best.t]
  }

  // Radial cracks first, then side cracks in the order they were spawned
  const queue = []
  let nextId = 0
  const grow = ({ seed, start, h, steps, depth, w }) => {
    const C = rng(seed)
    const id = nextId++
    const pts = [start]
    let hit = false
    for (let k = 0; k < steps; k++) {
      const kink = C.chance(0.25)
      h += C.gauss() * (kink ? 0.38 : 0.035)
      const s = step * C.range(0.7, 1.3)
      const branch = C.chance(depth ? 0.13 : 0.2)
      const side = C.chance(0.5) ? 1 : -1
      const turn = C.range(0.7, 1.4)
      const share = C.range(0.3, 0.7)
      const childSeed = Math.floor(C() * 2 ** 32)
      C() // (keeps the draw order, so pinned layouts hold)
      const a = pts[pts.length - 1]
      const b = [a[0] + Math.cos(h) * s, a[1] + Math.sin(h) * s]
      const m = meet(a, b, id)
      if (m) {
        pts.push(m)
        lay(a, m, id)
        hit = true
        break
      }
      pts.push(b)
      lay(a, b, id)
      if (b[0] < -8 || b[0] > W + 8 || b[1] < -8 || b[1] > H + 8) break
      if (depth < 3 && k > 1 && branch) {
        queue.push({ seed: childSeed, start: b, h: h + side * turn, steps: Math.max(3, Math.floor(STEPS * share * (depth ? 0.55 : 1))), depth: depth + 1, w: w * 0.62 })
      }
    }
    if (pts.length >= 2) cracks.push({ pts, depth, w, seed, hit })
  }

  // Radial cracks leave the corner at distinct angles, from "along the top" to steeply down
  const mains = desk ? 7 : 5
  const w0 = desk ? 2.6 : 1.9
  for (let i = 0; i < mains; i++) {
    const h = rad(lerp(2, 86, (i + R.range(0.3, 0.7)) / mains))
    const steps = Math.round(STEPS * R.range(0.7, 1.05) * (i % 2 ? 0.75 : 1))
    queue.push({ seed: Math.floor(R() * 2 ** 32), start: origin.slice(), h, steps, depth: 0, w: w0 * R.range(0.8, 1.15) })
  }
  // ...and more break in all the way down the left edge, one in each equal stretch of it, heading
  // rightwards a little up or down. Heights are fractions of H, so a resize keeps the layout.
  const edges = desk ? 6 : 4
  for (let i = 0; i < edges; i++) {
    const y = H * lerp(0.14, 1, (i + R.range(0.2, 0.8)) / edges)
    const h = rad(R.range(-38, 38))
    const steps = Math.round(STEPS * R.range(0.35, 0.65))
    queue.push({ seed: Math.floor(R() * 2 ** 32), start: [origin[0], y], h, steps, depth: 0, w: w0 * R.range(0.6, 0.9) })
  }
  // ...and from the other three edges, so the break reaches right across
  const from = (n, at, heading) => {
    for (let i = 0; i < n; i++) {
      const t = (i + R.range(0.2, 0.8)) / n
      const h = rad(heading + R.range(-38, 38))
      const steps = Math.round(STEPS * R.range(0.4, 0.75))
      queue.push({ seed: Math.floor(R() * 2 ** 32), start: at(t), h, steps, depth: 0, w: w0 * R.range(0.55, 0.85) })
    }
  }
  from(desk ? 6 : 3, (t) => [W * lerp(0.3, 1, t), -6], 90) // top
  from(desk ? 6 : 3, (t) => [W * lerp(0.05, 1, t), H + 6], -90) // bottom
  from(desk ? 5 : 4, (t) => [W + 6, H * t], 180) // right
  while (queue.length) grow(queue.shift())
  return { cracks, origin, reach }
}

function cornerCracks(svg, R, W, H, desk, lightX) {
  const { cracks } = crackNetwork(R, W, H, desk)

  const root = el(svg, 'g', { opacity: 0.5 }) // background: it sits well behind everything
  const defs = el(root, 'defs')
  // Opacity is set on whole layers, never on single shapes, so where cracks cross or a branch
  // leaves its parent the gold and the groove never double up into bright or dark dots.
  const grooves = el(root, 'g', { fill: '#04060a', opacity: 0.6 })
  const gold = el(root, 'g', { opacity: 0.92 })
  const lipCap = { fill: 'none', stroke: '#f3dc9a', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
  // How much of the fan's light reaches a point: strong under the glow, a low floor elsewhere
  const spread = Math.max(W, H) * 0.42
  const near = (x, y) => Math.exp(-((Math.hypot(x, y) / spread) ** 2))
  const lit = (x, y) => 0.32 + 0.68 * Math.max(near(x - lightX, y), desk ? near(x - (W - lightX), H - y) : 0)
  const o2 = (v) => r1(v * 100) / 100
  const line = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')

  cracks.forEach((c, ci) => {
    const n = c.pts.length
    const L = rng(c.seed ^ 0x5bd1e995) // the crack's look: width and colour, apart from its shape

    // Width: tapers along the crack to a fine tip and wavers a little, as a real seam does
    const knots = Array.from({ length: Math.ceil(n / 4) + 2 }, () => L.range(0.72, 1.22))
    const waver = (i) => {
      const f = i / 4
      const k = Math.floor(f)
      return lerp(knots[k], knots[k + 1], f - k)
    }
    const width = (i) => {
      const t = i / (n - 1)
      const tip = c.hit ? 1 : Math.min(1, (n - 1 - i) / 2.5) // a free end closes to a point; one that met a crack stops square against it
      const swell = c.depth ? Math.min(1, 0.55 + i * 0.25) : 1 // branches swell out of the parent
      return Math.max(0.35, c.w * 0.8 * (1 - 0.6 * t) * waver(i) * tip * swell)
    }

    // Normals at each vertex (mitred, capped so a sharp kink can't spike)
    const norm = c.pts.map((p, i) => {
      const a = c.pts[Math.max(0, i - 1)]
      const b = c.pts[Math.min(n - 1, i + 1)]
      const seg = (u, v) => {
        const dx = v[0] - u[0]
        const dy = v[1] - u[1]
        const l = Math.hypot(dx, dy) || 1
        return [-dy / l, dx / l]
      }
      const n1 = seg(a, p[0] === a[0] && p[1] === a[1] ? b : p)
      const n2 = seg(p[0] === b[0] && p[1] === b[1] ? a : p, b)
      let nx = n1[0] + n2[0]
      let ny = n1[1] + n2[1]
      const l = Math.hypot(nx, ny) || 1
      nx /= l
      ny /= l
      const m = 1 / Math.max(0.6, nx * n1[0] + ny * n1[1])
      return [nx * m, ny * m]
    })
    const ribbon = (extra) => {
      const left = []
      const right = []
      c.pts.forEach(([x, y], i) => {
        const hw = (width(i) + extra) / 2
        left.push([x + norm[i][0] * hw, y + norm[i][1] * hw])
        right.push([x - norm[i][0] * hw, y - norm[i][1] * hw])
      })
      return line([...left, ...right.reverse()]) + 'Z'
    }

    // The groove: the dark split the gold sits in (always there; the gold runs into it)
    el(grooves, 'path', { d: ribbon(1.5) })

    // Colour: dark old gold to pale new gold, following the light, with its own variation
    // along the crack (some stretches catch the light, some sit in shadow), darker at the tip
    const [x0, y0] = c.pts[0]
    const [x1, y1] = c.pts[n - 1]
    const gid = `kc${ci}`
    const grad = el(defs, 'linearGradient', {
      id: gid,
      gradientUnits: 'userSpaceOnUse',
      x1: r1(x0),
      y1: r1(y0),
      x2: r1(x1),
      y2: r1(y1),
    })
    // Each crack has its own tone (some freshly lit, some old and dark), and it drifts along its length
    const tone = L.range(0.55, 1.5)
    const STOPS = 8
    for (let k = 0; k <= STOPS; k++) {
      const t = k / STOPS
      const [px, py] = c.pts[Math.round(t * (n - 1))]
      const v = clamp((0.3 + lit(px, py)) * tone * L.range(0.55, 1.35) * (1 - 0.4 * t) - c.depth * 0.08, 0, 1)
      el(grad, 'stop', { offset: o2(t), 'stop-color': goldAt(v) })
    }

    // The gold, and its lit lip on the lower edge
    const g = el(gold, 'g')
    el(g, 'path', { d: ribbon(0), fill: `url(#${gid})` })
    const glow = lit((x0 + x1) / 2, (y0 + y1) / 2)
    el(g, 'path', {
      ...lipCap,
      d: line(c.pts.slice(0, Math.max(2, n - 2)).map(([x, y], i) => [x - norm[i][0] * width(i) * 0.35, y - norm[i][1] * width(i) * 0.35])),
      'stroke-width': 0.5,
      'stroke-opacity': o2(0.08 + 0.22 * glow),
    })
  })
}
