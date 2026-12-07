import '../site.js'
import { mount } from '../js/mount.js'
import { drawHero, drawRays, RAY_LAYERS } from '../js/hero.js'
import { el } from '../js/util.js'
import { drawDust, mountWing } from '../js/wing.js'
import { mountFrame } from '../js/frame.js'

// Layers, back to front: cracks + glow, the rays (each layer breathes), the wing (each leaf breathes), the falling gold dust
mount(document.getElementById('hero-scene'), drawHero, { seed: 11, animate: 'none' }) // its intro is the CSS sweep
function mountRays(box, seed, beat) {
  for (let i = 0; i < RAY_LAYERS; i++) {
    const svg = el(box, 'svg', { class: 'ray-layer', focusable: 'false' })
    // Uneven periods and offsets, so the layers never pulse together
    svg.style.cssText = `--dur:${[6.5, 8.2, 5.4, 9.1][i]}s;--del:-${[0, 3.1, 7.4, 1.8][i] + beat}s;--in:${[0.94, 0.955, 0.93, 0.96][i]};--start:${[0.1, 0.55, 0.3, 0.8][i]}s`
    mount(svg, drawRays(i), { seed, animate: 'none' }) // their intro is CSS on the whole layer
  }
}
mountRays(document.getElementById('hero-rays'), 11, 0)
// The bottom-left sun is desktop only (on phones it would sit on the text)
if (matchMedia('(min-width: 900px)').matches) {
  mountRays(document.getElementById('hero-rays-2'), 23, 4)
  mountWing(document.getElementById('hero-wing-2'), { seed: 23 })
}
mountWing(document.getElementById('hero-wing'), { seed: 11 })
mount(document.getElementById('hero-dust'), drawDust, { seed: 11, animate: 'none' })

mountFrame(document.getElementById('frame-sides'))

// The cracks ease down to about half strength behind the name: a soft oval fade on the ground layer
// (a CSS mask, not an SVG one, which would slow the crack intro), placed from where the name sits.
const ground = document.getElementById('hero-scene')
const nameEl = document.querySelector('.hero h1')
function hushBehindName() {
  const text = document.createRange()
  text.selectNodeContents(nameEl)
  const n = text.getBoundingClientRect()
  const g = ground.getBoundingClientRect()
  const at = `${Math.round(n.left + n.width / 2 - g.left)}px ${Math.round(n.top + n.height / 2 - g.top)}px`
  // Stops follow a smooth S curve, so there is no visible edge
  const mask = `radial-gradient(${Math.round(n.width * 0.95)}px ${Math.round(n.height * 1.7)}px at ${at}, rgb(0 0 0 / 0.5) 20%, rgb(0 0 0 / 0.53) 34%, rgb(0 0 0 / 0.64) 50%, rgb(0 0 0 / 0.8) 67%, rgb(0 0 0 / 0.93) 84%, #000)`
  ground.style.maskImage = mask
  ground.style.webkitMaskImage = mask
}
new ResizeObserver(hushBehindName).observe(ground)
document.fonts.ready.then(hushBehindName)

// Hold the intro (body.loading pauses it) until the art has been built and painted once, so the
// start-up work can't make it stutter. Never held for more than a second and a half.
const go = () => {
  document.body.classList.remove('loading')
  // Once the intro is over, a resize redraw must not draw the frame in again
  setTimeout(() => document.body.classList.add('drawn'), 5400)
}
const start = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 120)))
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start)
