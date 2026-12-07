// 404: served by Cloudflare for any unknown path (wrangler.jsonc: not_found_handling = 404-page).
// Shows the address that was typed, cracked and mended in gold, and points to the nearest real page.
import '../site.js'
import { projects } from '../data/projects.js'
import { h } from '../js/dom.js'
import { mount } from '../js/mount.js'
import { el, r1 } from '../js/util.js'

/* ---------- What was asked for ---------- */

let raw = location.pathname
try {
  raw = decodeURIComponent(raw)
} catch {
  /* keep the encoded form */
}
const shown = raw.length > 34 ? `${raw.slice(0, 33)}…` : raw
document.getElementById('nf-path').textContent = shown

const words = raw
  .toLowerCase()
  .replace(/\.html?$|\/index$/g, '')
  .split('/')
  .map((s) => s.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
  .filter(Boolean)

/* ---------- Nearest real page ---------- */

// Words people actually try on a personal site, mapped to where that lives here.
// The home button says "Resume" but the page is /credentials/, so résumé guesses matter most.
const ALIASES = [
  [['resume', 'cv', 'vitae', 'credentials', 'resumes'], '/credentials/', 'Credentials', 'the résumé or CV'],
  [['projects', 'project', 'work', 'portfolio', 'code'], '/projects/', 'Projects', 'the projects'],
  [['experience', 'about', 'jobs', 'work-experience'], '/experience/', 'Experience', 'education, research and jobs'],
  [['research', 'lab'], '/experience/#research', 'Research', 'the research'],
  [['publications', 'papers', 'pubs', 'publication'], '/experience/#publications', 'Publications', 'the publications'],
  [['presentations', 'posters', 'talks'], '/experience/#presentations', 'Presentations', 'the posters and talks'],
  [['education', 'school'], '/experience/#education', 'Education', 'education'],
  [['honors', 'awards'], '/experience/#honors', 'Honors', 'honors and awards'],
  [['courses', 'coursework', 'classes', 'gpa'], '/experience/#coursework', 'Course work', 'coursework and GPA'],
  [['contact', 'email', 'mail', 'links', 'socials'], '/contact/', 'Contact', 'a way to get in touch'],
]

function distance(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return d[b.length]
}

const close = (w, target) => w === target || (w.length >= 4 && distance(w, target) <= (target.length > 7 ? 2 : 1))

function guess() {
  // A project by name (/tamale, /projects/notex, /kd-tree)
  for (const w of [...words].reverse()) {
    const p = projects.find(
      (x) => close(w, x.slug) || (w.length >= 4 && x.slug.startsWith(`${w}-`)) || close(w, x.slug.split('-')[0]),
    )
    if (p && w.length >= 3) return { href: `/projects/#${p.slug}`, label: 'Open it in Projects', what: p.name }
  }
  // A page by any of its everyday names, typos allowed (/projcts, /resme)
  for (const w of [...words].reverse()) {
    for (const [names, href, label, what] of ALIASES) {
      if (names.some((n) => close(w, n))) return { href, label, what }
    }
  }
  return null
}

const g = guess()
if (g) {
  const box = document.getElementById('nf-guess')
  box.append(
    h('p', { class: 'nf-guess-lead' }, `Looking for ${g.what}?`),
    h('a', { class: 'btn btn-gold', href: g.href }, g.label),
  )
  box.hidden = false
  document.getElementById('nf-index').querySelector('h2').textContent = 'Or any other page'
}

/* ---------- The seam ---------- */

// Seed from the address, so each wrong URL breaks its own way, and the same way every visit.
let seed = 7
for (const ch of raw) seed = (Math.imul(seed, 31) + ch.codePointAt(0)) >>> 0

function drawSeam(svg, W, H, stream) {
  const R = stream(1)
  const w = Math.max(1.6, H * 0.045)
  const pts = []
  let y = H * R.range(0.38, 0.62)
  const step = Math.max(10, H * 0.16)
  for (let x = -4; x <= W + step; x += step * R.range(0.6, 1.3)) {
    pts.push([r1(x), r1(y)])
    y = Math.min(H * 0.68, Math.max(H * 0.34, y + R.gauss() * H * 0.05))
  }
  const d = `M${pts.map((p) => p.join(' ')).join('L')}`

  // Two short branches split off the main crack
  const branches = []
  for (let i = 0; i < 2; i++) {
    const [bx, by] = pts[1 + Math.floor(R() * Math.max(1, pts.length - 3))]
    const up = R.chance(0.5) ? -1 : 1
    const len = H * R.range(0.18, 0.34)
    branches.push(`M${bx} ${by}l${r1(R.range(-0.4, 0.4) * len)} ${r1(up * len * 0.6)}l${r1(R.range(0.1, 0.5) * len)} ${r1(up * len * 0.4)}`)
  }

  // The break: a ground-coloured cut through the letters, then gold laid into it
  const g1 = el(svg, 'g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })
  el(g1, 'path', { d, stroke: '#0a0e16', 'stroke-width': r1(w + 3.2) })
  for (const b of branches) el(g1, 'path', { d: b, stroke: '#0a0e16', 'stroke-width': r1(w * 0.6 + 2) })
  el(g1, 'path', { d, stroke: '#e2bd5c', 'stroke-width': r1(w) })
  for (const b of branches) el(g1, 'path', { d: b, stroke: '#d6ae4a', 'stroke-width': r1(w * 0.6) })
}

mount(document.getElementById('nf-seam'), drawSeam, {
  seed,
  host: document.querySelector('.nf-break'),
  animate: 'none',
})
