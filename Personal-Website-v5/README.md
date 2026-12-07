# Personal Website v5

Portfolio site for Ashton Dy, in the "Modern Baroque × Modern Leiwen" style: gold light
falling through the dark, framed by thin Leiwen linework. The design spec lives in
[`docs/design-spec.md`](docs/design-spec.md).

A static multi-page site: plain HTML, CSS and ES modules, bundled by Vite and served from
Cloudflare Workers static assets. No framework. The page structure follows v4:

| Route | What it does |
| --- | --- |
| `/` | Hero only, exactly one viewport with no scrolling. Buttons: Projects, Experience, Resume |
| `/projects/` | Category filter → project list → detail panel. The selected project is in the URL hash (`/projects/#tamale`) |
| `/experience/` | Section menu (sticky; a strip on phones) that tracks the section on screen, over Education … Course work. Each section heading has an icon; the Beijing observatory photo sits beside Research |
| `/credentials/` | Resume preview + PDF; CV with Prev / Next pages + PDF |
| `/contact/` | Email, Instagram, LinkedIn, GitHub, beside the maki-e writing box |
| `404.html` | Not-found page: the typed address, cracked and mended in gold, plus the nearest real page (`/resume` → Credentials, `/tamale` → that project, typos allowed) and a list of every page. Cloudflare serves it for unknown paths; `npm run dev` does too |

## Editing content

- Projects: `src/data/projects.js` (demo GIFs in `src/assets/projects/`)
- Experience, publications, coursework, GPA: `src/data/experience.js`
- Resume and CV: replace the files in `public/files/` (keep the names; CV pages are `ashton-dy-cv-N.png`,
  and `CV_PAGES` in `src/pages/credentials.js` is the page count)
- Nav and `<head>` are shared partials in `partials/`, inserted at `<!-- @include file -->` by
  the small plugin in `vite.config.js`, which also marks the current page's nav link

## Dev

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint
```

## Build and deploy

```bash
npm run build     # outputs dist/
npm run preview
npm run deploy    # build + wrangler deploy
```

## Component library

Reusable pieces in the lacquer / gold-leaf / dramatic-light idiom, with live demos and usage at
`/components.html`:

- `<ad-glory>`: Bernini-style gilded glory burst
- `<ad-kintsugi>`: gold-mended cracks on lacquer, celadon, or as an overlay
- `<ad-makie>`: sprinkled gold dust on black lacquer
- `<ad-cloisonne>`: cracked-ice cloisonné band with plum blossoms
- `<ad-brushstroke>`: gold-leaf brushstroke accent
- `<ad-icon>`: ruyi, cloud collar, endless knot, armillary sphere, dougong, scholar's rock, inkstone, brush rest, glory
- `<ad-rule>`: the ornament divider
- `<ad-seigaiha>`: seigaiha waves as a strip, or `variant="backdrop"` behind a whole page
- `.framed`, `.silk`, `.candlelit`, `.relic`: CSS frames, silk damask, candlelight and the museum-photo frame

Museum photographs (CC0 / public domain) live in `public/relics/`; sources and licences in [`docs/assets.md`](docs/assets.md).

## Layout

```
index.html            home (hero only)
projects/, experience/, credentials/, contact/   one index.html per route
components.html       component gallery
partials/             shared head, nav
src/data/             projects + experience content (from v4)
src/pages/            one entry module per route; all import src/site.js (components + nav menu)
src/defs.svg          shared SVG defs: gradients, filters, ornament symbols, icons (injected at load)
src/components/       custom elements + registry (index.js)
src/styles/main.css   tokens, nav, hero, cards, ornaments, motion
src/styles/pages.css  mobile menu, home viewport lock, per-page layouts
src/js/util.js        seeded RNG, SVG element helper
src/js/mount.js       ResizeObserver redraw + intro / scroll-in animation
src/js/gold.js        rays, drips, flecks, gold-leaf strip
src/js/hero.js        hero scene: glow, wing, ray fan, gold-leaf strip
src/js/dom.js         safe element builder h(), revealWithin()
src/js/figures.js     contact rays
src/js/ornaments.js   frame corners, seigaiha pattern
src/styles/components.css, gallery.css
```

## Content still to fill in

- TAMALE repository link and final TAMALE copy (`src/data/projects.js`)
