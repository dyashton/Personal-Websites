// <ad-makie>: sprinkled gold on black lacquer (maki-e / nashiji), thinning away
// from one edge in a soft gradation.
//   from     top | bottom | left | right | corner   (default bottom)
//   density  0.3–3                                (default 1)
//   surface  lacquer | none                       (default lacquer)
// Static: thousands of particles are batched into a few <path>s and never animate.
import { el, r1, clamp } from '../js/util.js'
import { fleck } from '../js/gold.js'
import { defineDrawn, num } from './base.js'

function drawMakie(svg, W, H, stream, host) {
  const R = stream(1)
  const from = host.getAttribute('from') ?? 'bottom'
  const density = clamp(num(host, 'density', 1), 0.3, 3)

  if ((host.getAttribute('surface') ?? 'lacquer') !== 'none') {
    el(svg, 'rect', { width: W, height: H, fill: 'url(#g-lacquer)' })
  }

  // Distance (0 at the source edge → 1 at the far edge)
  const dist = {
    top: (x, y) => y / H,
    bottom: (x, y) => 1 - y / H,
    left: (x) => x / W,
    right: (x) => 1 - x / W,
    corner: (x, y) => Math.hypot(1 - x / W, 1 - y / H) / Math.SQRT2,
  }[from] ?? ((x, y) => 1 - y / H)

  const tries = Math.min(24000, Math.round(((W * H) / 7) * density))
  const layers = [
    { d: '', o: 0.95 },
    { d: '', o: 0.6 },
    { d: '', o: 0.3 },
  ]
  for (let i = 0; i < tries; i++) {
    const x = R() * W
    const y = R() * H
    const t = dist(x, y)
    // Dense at the source, fading off quickly, with a sparse tail across the field
    const p = Math.exp(-t * 4.2) * 0.85 + 0.012
    if (R() > p) continue
    const s = R.range(0.45, 1.3) * (1 + (1 - t) * 0.35)
    const layer = layers[R() < 0.5 ? 0 : R() < 0.6 ? 1 : 2]
    layer.d += `M${r1(x)} ${r1(y)}h${r1(s)}v${r1(s)}h${r1(-s)}z`
  }
  for (const l of layers) if (l.d) el(svg, 'path', { d: l.d, fill: 'url(#g-metal)', 'fill-opacity': l.o })

  // Larger cut flakes (kirikane-like) near the source
  const flakes = el(svg, 'g')
  const nFlakes = Math.round(((W + H) / 30) * density)
  for (let i = 0; i < nFlakes; i++) {
    const x = R() * W
    const y = R() * H
    if (R() > Math.exp(-dist(x, y) * 3.5)) continue
    fleck(flakes, R, x, y, R.range(1.4, 3.2), R.range(0.6, 1), 0)
  }
}

defineDrawn('ad-makie', drawMakie, { animate: 'none' })
