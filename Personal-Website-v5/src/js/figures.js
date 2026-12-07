// Contact rays (spec §4.8). All sizes derive from W and H.
import { clamp } from './util.js'
import { rays, flecks } from './gold.js'

/* ---------- Contact: rays fanning down from the fret band ---------- */

// Matched to the home hero's light: no drips, two evenly spread layers (long and faint behind,
// short and brighter in front) with varied lengths. CSS fades their ends out.
export function drawContactRays(svg, W, H, stream) {
  const fan = { W, H, topCx: W / 2, topHalf: W * 0.5, botHalf: W * 0.6, dripRate: 0 }
  const n = clamp(Math.round(W / 11), 34, 140)
  rays(svg, stream(1), { ...fan, n, endMin: H * 0.45, endMax: H, opacity: 0.38 })
  rays(svg, stream(3), { ...fan, n: Math.round(n * 0.6), endMin: H * 0.2, endMax: H * 0.6, opacity: 0.7 })
  flecks(svg, stream(2), Math.round(W / 24), (R) => [R() * W, R.range(0.1, 0.95) * H], { size: [0.5, 1.6], scale: 0.5 })
}
