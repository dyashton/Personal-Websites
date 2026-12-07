// Projects: category filter → project list → detail panel (the v4 workflow).
// The selected project is kept in the URL hash (#slug) so it can be linked and survives reloads.
import '../site.js'
import { categories, projects } from '../data/projects.js'
import { h, revealWithin } from '../js/dom.js'

const filtersEl = document.getElementById('project-filters')
const listEl = document.getElementById('project-list')
const detailEl = document.getElementById('project-detail')

const fromHash = projects.find((p) => `#${p.slug}` === location.hash)
let filter = 'All'
let selectedSlug = fromHash?.slug ?? projects[0]?.slug ?? null

const inFilter = (cat) => (cat === 'All' ? projects : projects.filter((p) => p.tags.includes(cat)))

function renderFilters() {
  filtersEl.replaceChildren(
    ...categories.map((cat) => {
      const b = h('button', { type: 'button', class: 'filter', 'aria-pressed': String(cat === filter) }, cat)
      b.addEventListener('click', () => {
        filter = cat
        selectedSlug = inFilter(cat)[0]?.slug ?? null
        render()
      })
      return b
    }),
  )
}

function renderList(list, selected) {
  listEl.replaceChildren(
    ...list.map((p) => {
      const b = h(
        'button',
        { type: 'button', class: 'proj-item', 'aria-current': p.slug === selected?.slug ? 'true' : 'false' },
        p.name,
      )
      b.addEventListener('click', () => {
        selectedSlug = p.slug
        render()
        // On small screens the detail sits below the list: bring it into view
        if (matchMedia('(max-width: 979px)').matches) detailEl.closest('article').scrollIntoView({ block: 'start' })
      })
      return h('li', {}, b)
    }),
  )
  revealWithin(listEl, listEl.querySelector('[aria-current="true"]'))
}

function renderDetail(p) {
  if (!p) {
    detailEl.replaceChildren(h('div', { class: 'card-body' }, h('p', { class: 'placeholder' }, 'No projects in this category.')))
    return
  }
  const repos = p.github ? (Array.isArray(p.github) ? p.github : [p.github]) : []
  detailEl.replaceChildren(
    h(
      'div',
      { class: 'card-body' },
      h('h2', { class: 'proj-title' }, p.name),
      repos.length
        ? h(
            'p',
            { class: 'proj-repos' },
            ...repos.map((url) => h('a', { href: url, rel: 'noreferrer' }, url.replace(/^https:\/\/github\.com\//, ''))),
          )
        : null,
      h('p', { class: 'proj-desc' }, p.description),
      p.image
        ? h('div', { class: 'proj-media' }, h('img', { src: p.image, alt: `${p.name} demo`, loading: 'lazy' }))
        : null,
      p.skills?.length ? h('ul', { class: 'chips', 'aria-label': 'Skills' }, ...p.skills.map((s) => h('li', {}, s))) : null,
    ),
  )
}

function render() {
  const list = inFilter(filter)
  const selected = list.find((p) => p.slug === selectedSlug) ?? list[0] ?? null
  renderFilters()
  renderList(list, selected)
  renderDetail(selected)
  if (selected) history.replaceState(null, '', `#${selected.slug}`)
}

addEventListener('hashchange', () => {
  const p = projects.find((x) => `#${x.slug}` === location.hash)
  if (!p || p.slug === selectedSlug) return
  if (!inFilter(filter).includes(p)) filter = 'All'
  selectedSlug = p.slug
  render()
})

render()
