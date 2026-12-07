// Credentials: resume preview + CV pager (the v4 workflow). CV pages are public/files/ashton-dy-cv-N.png.
import '../site.js'

const CV_PAGES = 4
const img = document.getElementById('cv-page')
const count = document.getElementById('cv-count')
const prev = document.getElementById('cv-prev')
const next = document.getElementById('cv-next')

let page = 1
function show(n) {
  page = Math.min(CV_PAGES, Math.max(1, n))
  img.src = `/files/ashton-dy-cv-${page}.png`
  img.alt = `CV page ${page} of ${CV_PAGES}`
  count.textContent = `${page} / ${CV_PAGES}`
  prev.disabled = page === 1
  next.disabled = page === CV_PAGES
}

prev.addEventListener('click', () => show(page - 1))
next.addEventListener('click', () => show(page + 1))

// Warm the cache so paging doesn't flash
for (let i = 2; i <= CV_PAGES; i++) new Image().src = `/files/ashton-dy-cv-${i}.png`

show(1)
