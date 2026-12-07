// Everything on the home hero that moves point by point, painted on one canvas: both suns' rays
// (each extending and retracting) and the falling gold dust. One canvas at a modest resolution
// replaced two full-size canvases and some 200 separately animated SVG flecks, which stuttered.
// The burst and the flecks are still laid out by drawRays/drawDust (as SVG, off screen).
import { drawRays } from './hero.js'
import { desktopMQ, drawDust, wingGeom } from './wing.js'
import { el, streams, rng } from './util.js'

const PALE = '#f6e2a4'
const GOLDS = ['#f0d27e', '#d8b04c', '#e2bd5c', '#c79a3c']
const MAX_DPR = 1.25 // soft light doesn't need retina pixels, and they cost four times the work

/** One sun's rays, ready to stroke. */
function burst(W, H, seed) {
  const svg = el(null, 'svg')
  drawRays(svg, W, H, streams(seed))
  const R = rng(seed * 977 + 5) // each ray's own rhythm
  return [...svg.querySelectorAll('.ray')].map((p) => {
    const [x0, y0, x1, y1] = p.getAttribute('d').match(/-?[\d.]+/g).map(Number)
    return {
      x0,
      y0,
      dx: x1 - x0,
      dy: y1 - y0,
      width: Number(p.getAttribute('stroke-width')),
      alpha: Number(p.getAttribute('stroke-opacity')),
      color: p.getAttribute('stroke') === PALE ? PALE : GOLDS[Math.floor(R() * GOLDS.length)],
      delay: R.range(0.1, 1.3), // when it first reaches out
      reach: R.range(0.07, 0.16), // how much of its length it draws back
      speed: (2 * Math.PI) / R.range(14, 26), // slow: one breath in 14-26s
      phase: R.range(0, 2 * Math.PI),
    }
  })
}

function motes(W, H, seed) {
  const svg = el(null, 'svg')
  drawDust(svg, W, H, streams(seed))
  return [...svg.querySelectorAll('.mote')].map((p) => {
    const v = (name) => parseFloat(p.style.getPropertyValue(name))
    const pts = p.getAttribute('points').split(' ').map((s) => s.split(',').map(Number))
    const path = new Path2D()
    pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
    path.closePath()
    return {
      path,
      color: p.getAttribute('fill') === PALE ? PALE : GOLDS[0],
      alpha: v('--o'),
      fall: v('--fall'),
      drift: v('--drift'),
      dur: v('--dur'),
      del: v('--del'),
    }
  })
}

export function mountStage(canvas) {
  const ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let suns = []
  let dust = []
  let size = ''
  let W = 0
  let H = 0
  let fade = null
  let started = null

  function build() {
    W = canvas.clientWidth
    H = canvas.clientHeight
    if (!W || !H || size === `${W}x${H}`) return
    size = `${W}x${H}`
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // The second sun is the first turned half round, softer; desktop only
    suns = [{ lines: burst(W, H, 11), turn: false, strength: 1 }]
    if (desktopMQ.matches) suns.push({ lines: burst(W, H, 23), turn: true, strength: 0.6 })
    dust = motes(W, H, 11)
    // Desktop: the rays fade in from nothing at each sun's centre to full strength at the leaf tips
    fade = null
    if (desktopMQ.matches) {
      const { px, py, L } = wingGeom(W, H)
      const g = ctx.createRadialGradient(px, py, L * 0.5, px, py, L)
      g.addColorStop(0, '#000')
      g.addColorStop(1, 'rgb(0 0 0 / 0)')
      fade = { g, px, py, L }
    }
    paint(still.matches ? Infinity : performance.now())
  }

  function paint(now) {
    const t = now === Infinity ? Infinity : started === null ? 0 : (now - started) / 1000
    ctx.clearRect(0, 0, W, H)
    for (const sun of suns) {
      ctx.save()
      if (sun.turn) {
        ctx.translate(W, H)
        ctx.rotate(Math.PI)
      }
      for (const l of sun.lines) {
        let k = 1 // the drawn length is the longest it gets, so none reaches past the frame
        if (t !== Infinity) {
          const arrive = Math.min(1, Math.max(0, (t - l.delay) / 2.4))
          k = (1 - (1 - arrive) ** 3) * (1 - l.reach * (0.5 + 0.5 * Math.sin(t * l.speed + l.phase)))
        }
        if (k <= 0) continue
        ctx.globalAlpha = l.alpha * sun.strength
        ctx.strokeStyle = l.color
        ctx.lineWidth = l.width
        ctx.beginPath()
        ctx.moveTo(l.x0, l.y0)
        ctx.lineTo(l.x0 + l.dx * k, l.y0 + l.dy * k)
        ctx.stroke()
      }
      if (fade) {
        // rub the rays out under the sun
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = fade.g
        ctx.beginPath()
        ctx.arc(fade.px, fade.py, fade.L, 0, 2 * Math.PI)
        ctx.fill()
      }
      ctx.restore()
    }
    for (const m of dust) {
      // each fleck drifts down, fading in and out, then starts again
      const f = t === Infinity ? 0.3 : (((t - m.del) % m.dur) + m.dur) % m.dur / m.dur
      ctx.globalAlpha = m.alpha * Math.min(1, f / 0.15, (1 - f) / 0.3)
      ctx.fillStyle = m.color
      ctx.save()
      ctx.translate(m.drift * f, m.fall * f)
      ctx.fill(m.path)
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }

  function tick(now) {
    // Wait for the intro to be released (body.loading, src/pages/home.js)
    if (!document.body.classList.contains('loading')) {
      started ??= now
      paint(now)
    }
    requestAnimationFrame(tick)
  }

  new ResizeObserver(build).observe(canvas)
  if (!still.matches) requestAnimationFrame(tick)
}
