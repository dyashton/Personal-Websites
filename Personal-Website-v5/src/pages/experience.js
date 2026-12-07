// Experience: section nav with scroll-spy + sections rendered from src/data/experience.js (the v4 workflow).
import '../site.js'
import { h, revealWithin } from '../js/dom.js'
import { injectCorners } from '../js/ornaments.js'
import {
  courses,
  education,
  gpa,
  honors,
  involvement,
  jobs,
  presentations,
  publications,
  research,
} from '../data/experience.js'

// Each section carries one scholar's-object / imperial icon from <ad-icon>:
// inkstone (study), armillary sphere (science), dougong (structural work), brush rest (writing),
// glory (the spotlight), endless knot (community), ruyi (honour), scholar's rock (contemplation).
const sections = [
  { id: 'education', label: 'Education', icon: 'inkstone' },
  { id: 'research', label: 'Research', icon: 'armillary' },
  { id: 'professional', label: 'Professional', icon: 'dougong' },
  { id: 'publications', label: 'Publications', icon: 'brush-rest' },
  { id: 'presentations', label: 'Presentations', icon: 'glory' },
  { id: 'involvement', label: 'Involvement', icon: 'endless-knot' },
  { id: 'honors', label: 'Honors', icon: 'ruyi' },
  { id: 'coursework', label: 'Course work', icon: 'gongshi' },
]

const bullets = (list) => (list?.length ? h('ul', { class: 'entry-bullets' }, ...list.map((b) => h('li', {}, b))) : null)

const entry = (title, meta, ...body) =>
  h(
    'article',
    { class: 'entry' },
    h('h3', { class: 'entry-title' }, title),
    meta ? h('p', { class: 'entry-meta' }, meta) : null,
    ...body,
  )

const iconFor = (id) => sections.find((x) => x.id === id)?.icon

const section = (id, title, ...children) =>
  h(
    'section',
    { id, class: 'exp-section', 'aria-labelledby': `${id}-h` },
    h('h2', { id: `${id}-h` }, iconFor(id) ? h('ad-icon', { name: iconFor(id) }) : null, title),
    ...children,
  )

/** Author list with Ashton's name emphasised. */
function authors(text) {
  return h(
    'p',
    { class: 'pub-venue' },
    ...text.split(/(Dy, A\.)/).map((part) => (part === 'Dy, A.' ? h('strong', {}, part) : part)),
  )
}

const linkLabel = (url) => (url.includes('arxiv') ? 'arXiv' : url.includes('ssrn') ? 'SSRN' : 'Link')

function coursework() {
  const byCategory = Object.groupBy(courses, (c) => c.category)
  return [
    h('p', { class: 'exp-note' }, 'Currently enrolled marked with ›. Cumulative GPA: ', h('strong', {}, gpa)),
    ...Object.entries(byCategory).map(([category, list]) =>
      h(
        'div',
        { class: 'course-group' },
        h('h3', {}, category),
        h(
          'ul',
          { class: 'course-list' },
          ...list.map((c) =>
            h(
              'li',
              { class: c.active ? 'is-active' : null },
              h('span', { class: 'course-mark', 'aria-hidden': 'true' }, c.active ? '›' : ''),
              h('span', { class: 'course-code' }, c.code),
              h('span', { class: 'course-name' }, c.name, c.active ? h('span', { class: 'sr-only' }, ' (currently enrolled)') : null),
            ),
          ),
        ),
      ),
    ),
  ]
}

const body = document.getElementById('exp-body')
body.append(
  section('education', 'Education', ...education.map((e) => entry(e.name, e.year, h('p', {}, e.description)))),
  section(
    'research',
    'Research',
    ...research.map((r) => entry(r.position ? `${r.position} · ${r.name}` : r.name, r.date, bullets(r.bullets))),
  ),
  section('professional', 'Professional', ...jobs.map((j) => entry(`${j.position} · ${j.name}`, j.date, bullets(j.bullets)))),
  section(
    'publications',
    'Publications',
    h(
      'ol',
      { class: 'pubs', reversed: '' },
      ...publications.map((p) =>
        h(
          'li',
          { class: 'pub' },
          h('span', { class: 'pub-year' }, p.year),
          h('div', { class: 'pub-main' }, h('p', { class: 'pub-title' }, p.title), authors(p.authors), h('p', { class: 'pub-venue' }, p.venue)),
          p.url ? h('a', { class: 'pub-link', href: p.url, rel: 'noreferrer' }, linkLabel(p.url)) : null,
        ),
      ),
    ),
  ),
  section(
    'presentations',
    'Presentations',
    ...presentations.map((p) => entry(p.title, p.event, p.detail ? h('p', {}, p.detail) : null)),
  ),
  section(
    'involvement',
    'Involvement',
    ...involvement.map((i) => entry(`${i.role} · ${i.name}`, i.date, bullets(i.bullets))),
  ),
  section('honors', 'Honors', ...honors.map((x) => entry(x.title, null, x.detail ? h('p', {}, x.detail) : null))),
  section('coursework', 'Course work', ...coursework()),
)

// The observatory photograph (armillary sphere: instruments of science) sits beside Research
const relic = document.getElementById('research-relic')
if (relic) document.getElementById('research-h').after(relic.content.cloneNode(true))
injectCorners(document.getElementById('research'))

// Section nav + scroll-spy
const navEl = document.getElementById('exp-nav')
const links = sections.map(({ id, label }) => {
  const a = h('a', { href: `#${id}` }, label)
  navEl.append(h('li', {}, a))
  return a
})

// After a click, the clicked section stays highlighted until that jump finishes, even if
// (near the page foot) it can never reach the top. A safety timer covers jumps that never scroll.
let pinned = false
let pinTimer = 0
function setActive(id) {
  links.forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  // Keep the active tab visible in the horizontal strip on small screens
  revealWithin(navEl, navEl.querySelector('[aria-current]'))
}

function syncActive() {
  if (pinned) return
  // Where an anchor jump lands a section: the page's scroll padding plus the section's own margin
  const first = document.getElementById(sections[0].id)
  const probe =
    (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
    (parseFloat(getComputedStyle(first).scrollMarginTop) || 0) +
    8
  let current = sections[0].id
  for (const { id } of sections) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= probe) current = id
  }
  // At the very bottom, the last section is active even if it is short
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.at(-1).id
  setActive(current)
}

links.forEach((a) =>
  a.addEventListener('click', () => {
    setActive(a.getAttribute('href').slice(1))
    pinned = true
    clearTimeout(pinTimer)
    pinTimer = setTimeout(() => (pinned = false), 3000)
  }),
)

let raf = 0
addEventListener(
  'scroll',
  () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(syncActive)
  },
  { passive: true },
)
addEventListener('scrollend', () => {
  // The jump has landed: keep its highlight, and resume tracking from the next scroll
  if (pinned) {
    pinned = false
    clearTimeout(pinTimer)
    return
  }
  syncActive()
})
// A wheel, touch or key press during a jump hands control back to the reader
for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, () => (pinned = false), { passive: true })

// Honour a deep link (/experience/#publications) now that the sections exist
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
syncActive()
