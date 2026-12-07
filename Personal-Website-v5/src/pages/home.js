import '../site.js'
import { mount } from '../js/mount.js'
import { drawHero } from '../js/hero.js'
import { mountStage } from '../js/stage.js'
import { mountWing } from '../js/wing.js'
import { mountFrame } from '../js/frame.js'

// Layers, back to front: cracks + glow, the canvas (rays and dust), the two suns, the frame
mount(document.getElementById('hero-scene'), drawHero, { seed: 11, animate: 'none' }) // its intro is the CSS sweep
mountStage(document.getElementById('hero-stage')) // rays and gold dust
// The bottom-left sun is desktop only (on phones it would sit on the text)
if (matchMedia('(min-width: 900px)').matches) {
  mountWing(document.getElementById('hero-wing-2'), { seed: 23 })
}
mountWing(document.getElementById('hero-wing'), { seed: 11 })

mountFrame(document.getElementById('frame-sides'))

// Hold the intro (body.loading pauses it) until the art has been built and painted once, so the
// start-up work can't make it stutter. Never held for more than a second and a half.
const go = () => {
  document.body.classList.remove('loading')
  // Once the intro is over, a resize redraw must not draw the frame in again
  setTimeout(() => document.body.classList.add('drawn'), 5400)
}
const start = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 120)))
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start)
