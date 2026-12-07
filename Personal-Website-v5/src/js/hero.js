// Hero scene (spec §4.2): the ground (mended kintsugi glaze, glow) and the rays.
// The wing and the falling gold dust are separate layers (src/js/wing.js).
import { el, r1, clamp, lerp, rad } from './util.js'
import { drawKintsugi } from './kintsugi.js'
import { rays } from './gold.js'
import { desktopMQ, wingGeom } from './wing.js'

export function drawHero(svg, W, H) {
  const desk = desktopMQ.matches
  // Desktop: the light fans out from the gold-leaf wing's corner (top right): straight down
  // from its lower feathers, slanting down-left from its upper ones, and clear of the text.
  // Phones (no wing): it falls from the top edge, centred.
  const wing = wingGeom(W, H)
  const src = desk ? { x: wing.c.x, y: Math.max(0, wing.c.y) } : { x: 0.5 * W, y: 0 }
  const topHalf = desk ? wing.L * 0.38 : 0.16 * W

  // 0. The ground: broken dark glaze mended with gold (src/js/kintsugi.js), behind everything.
  // It is struck and lit from the sun(s), and on desktop the frame's inner line (34px) is its rim.
  const { px, py } = wingGeom(W, H)
  const suns = desk ? [[px, py], [W - px, H - py]] : [[px, py]]
  drawKintsugi(el(svg, 'g'), W, H, desk, suns, desk ? 34 : 0)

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
   drawRays lays out the burst; src/js/rayCanvas.js paints it and makes each ray extend and retract. */

// On desktop the rays fade in from nothing at the sun's centre to full strength at the leaf tips
export function rayFade(W, H) {
  if (!desktopMQ.matches) return ''
  const { px, py, L } = wingGeom(W, H)
  return `radial-gradient(circle at ${r1(px)}px ${r1(py)}px, transparent ${r1(L * 0.5)}px, #000 ${r1(L)}px)`
}

export function drawRays(svg, W, H, stream) {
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
  rays(svg, stream(3), {
    W,
    H,
    n: desk ? clamp(Math.round(W / 15), 60, 110) : clamp(Math.round(W / 9), 80, 170),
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
    opacity: 0.52,
    dripRate: 0,
  })
}
