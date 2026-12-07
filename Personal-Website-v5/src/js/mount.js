// Mount a generated SVG: redraw at real pixel size on resize, and run the intro animation.
import { streams } from './util.js'

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
// Long enough for the last drip-fed kintsugi seams on the hero floor (they start by 3.8s, draw for 0.7s)
const INTRO_MS = 4600

function play(host) {
  host.classList.remove('pending')
  host.classList.add('intro')
  // Drop .intro afterwards so a resize redraw doesn't replay the animation.
  setTimeout(() => host.classList.remove('intro'), INTRO_MS)
}

const io =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue
            io.unobserve(e.target)
            play(e.target)
          }
        },
        { threshold: 0.35 },
      )
    : null

/**
 * @param {SVGSVGElement} svg   the element to draw into
 * @param {(svg, W, H, stream) => void} draw
 * @param {object} opts
 * @param {number} opts.seed
 * @param {Element} [opts.host]  element that receives .pending/.intro (defaults to svg)
 * @param {'load'|'view'|'none'} [opts.animate]
 */
export function mount(svg, draw, { seed, host = svg, animate = 'view' }) {
  let w = 0
  let h = 0
  let frame = 0

  const render = () => {
    frame = 0
    // The laid-out size, not getBoundingClientRect(): that includes CSS scaling (the breathing ray layers)
    const box = getComputedStyle(svg)
    const W = Math.round(parseFloat(box.width))
    const H = Math.round(parseFloat(box.height))
    if (!W || !H || (W === w && H === h)) return
    w = W
    h = H
    svg.replaceChildren()
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    draw(svg, W, H, streams(seed))
  }

  new ResizeObserver(() => {
    if (!frame) frame = requestAnimationFrame(render)
  }).observe(svg)

  if (reduceMotion.matches || animate === 'none') return
  if (animate === 'load' || !io) play(host)
  else {
    host.classList.add('pending')
    io.observe(host)
  }
}
