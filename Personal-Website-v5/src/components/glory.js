// <ad-glory>: a Bernini-style glory, gilded rays bursting from a halo.
//   origin  center | top | bottom   (default center; top/bottom draw a half burst)
//   rays    number of major rays     (default 28)
import { el, r1, rad } from '../js/util.js'
import { flecks } from '../js/gold.js'
import { defineDrawn, num } from './base.js'

function drawGlory(svg, W, H, stream, host) {
  const R = stream(1)
  const origin = host.getAttribute('origin') ?? 'center'
  const n = Math.max(8, Math.round(num(host, 'rays', 28)))
  const cx = W / 2
  const cy = origin === 'top' ? 0 : origin === 'bottom' ? H : H / 2
  const reach = origin === 'center' ? Math.min(W, H) / 2 : Math.min(W / 2, H)
  const core = reach * 0.16
  // Half bursts only fan into the visible half
  const a0 = origin === 'top' ? 0 : origin === 'bottom' ? 180 : 0
  const span = origin === 'center' ? 360 : 180
  const angleOf = (t) => rad(a0 + t * span)

  // Halo
  el(svg, 'circle', { cx: r1(cx), cy: r1(cy), r: r1(reach * 0.62), fill: 'url(#g-glow)' })

  // Major rays: tapered gilded spikes, alternating long and short like cast bronze
  const spikes = el(svg, 'g', { fill: 'url(#g-metal)' })
  const count = origin === 'center' ? n : Math.round(n / 2) + 1
  for (let i = 0; i < count; i++) {
    const t = origin === 'center' ? i / n : i / (count - 1)
    const a = angleOf(t) + R.range(-0.012, 0.012)
    const long = i % 2 === 0
    const len = reach * (long ? R.range(0.86, 0.98) : R.range(0.58, 0.7))
    const half = reach * (long ? 0.028 : 0.018)
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    const bx = cx + ca * core
    const by = cy + sa * core
    el(spikes, 'polygon', {
      class: 'fade',
      points: [
        `${r1(bx - sa * half)},${r1(by + ca * half)}`,
        `${r1(cx + ca * len)},${r1(cy + sa * len)}`,
        `${r1(bx + sa * half)},${r1(by - ca * half)}`,
      ].join(' '),
      'fill-opacity': long ? 0.95 : 0.75,
      style: `--d:${r1((0.1 + R() * 0.6) * 100) / 100}s`,
    })
  }

  // Fine rays between the spikes: thin lines that draw outward
  const lines = el(svg, 'g', { fill: 'none', stroke: 'url(#g-metal)' })
  const fine = count * 3
  for (let i = 0; i < fine; i++) {
    const t = (i + 0.5) / fine
    const a = angleOf(t) + R.range(-0.02, 0.02)
    const len = reach * R.range(0.4, 0.92)
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    el(lines, 'path', {
      class: 'ray',
      pathLength: 1,
      d: `M${r1(cx + ca * core * 1.1)} ${r1(cy + sa * core * 1.1)}L${r1(cx + ca * len)} ${r1(cy + sa * len)}`,
      'stroke-width': r1(R.range(0.5, 1.4) * 10) / 10,
      'stroke-opacity': r1(R.range(0.45, 0.9) * 100) / 100,
      style: `--d:${r1(R() * 1.1 * 100) / 100}s`,
    })
  }

  // Core: bright disc with a double gold ring
  el(svg, 'circle', { cx: r1(cx), cy: r1(cy), r: r1(core * 1.25), fill: 'url(#g-halo)' })
  el(svg, 'circle', { cx: r1(cx), cy: r1(cy), r: r1(core), fill: 'none', stroke: '#e2bd5c', 'stroke-width': 1.2 })
  el(svg, 'circle', { cx: r1(cx), cy: r1(cy), r: r1(core * 0.82), fill: 'none', stroke: '#e2bd5c', 'stroke-width': 0.6, 'stroke-opacity': 0.7 })

  flecks(svg, stream(2), Math.round(reach / 5), (R) => {
    const a = angleOf(R())
    const d = reach * (0.3 + Math.pow(R(), 0.7) * 0.75)
    const x = cx + Math.cos(a) * d
    const y = cy + Math.sin(a) * d
    return x > 0 && x < W && y > 0 && y < H ? [x, y] : null
  })
}

defineDrawn('ad-glory', drawGlory, { animate: 'view' })
