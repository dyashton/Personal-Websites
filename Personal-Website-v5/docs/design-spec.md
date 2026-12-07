> Source of truth for the v5 homepage design. The reference mockup it mentions
> (`homepage-mockup/index.html`) is not in this repository; the implementation in
> `index.html` + `src/` was built from this spec alone.
>
> **Change, 2026-12-04:** all molecule artwork was removed at Ashton's request: the hero caffeine model,
> the TAMALE lipid bilayer, the "Structure at scale" lattice, the marble spheres on the energy landscape,
> and the marble gradients / `#veins` filter. Those two cards (TAMALE, "Structure at scale") have no figure at all;
> the TAMALE card splits its text into two columns instead. Where the spec
> below describes molecules or marble, this note wins.
>
> **Change, 2026-12-04:** the site now follows v4's multi-page structure. The home page is the hero
> alone, sized to exactly one viewport with no scrolling; the Work, About, Publications and Contact sections
> moved to `/projects/`, `/experience/` and `/contact/`. The seigaiha pattern (§4.6) is also used as a faint
> fixed backdrop on every page, the home page included.
>
> **Change, 2026-12-04:** the hero gains kintsugi: gold-mended cracks break out from the top-left corner and spread
> across the hero, behind the rays and clear of the text; they draw in once on load. The gold-leaf strip the rays hung
> from (§4.2) was removed; the rays now enter from the top edge.
>
> **Change, 2026-12-04:** the footer was removed from every page at Ashton's request; ignore the `footer` row below.

# Ashton Dy: Portfolio Homepage Design Spec

This is a handoff spec for a coding agent. It describes the approved homepage mockup, "Modern Baroque × Modern Leiwen". The reference implementation is a single self-contained HTML file, `homepage-mockup/index.html`, in the same project folder. Read it next to this spec; where the two differ, this spec states the intent.

---

## 1. Concept

**The core idea is illumination: light revealing the hidden architecture of matter.**

Ashton Dy is a computer scientist and computational chemist. The site should feel highly stylized but stay professional and readable. It should never look costume-like.

It blends three visual sources:

1. **Baroque light.** This comes from a dark painting of Bernini's *Ecstasy of Saint Teresa*, with flat graphic gold rays streaming down from a strip at the top. On the site, gold rays fall onto marble-shaded molecules.
2. **Gold leaf on black.** Palette-knife gold feathers and wings, gold flecks scattering into the dark, and gold dripping downward. On the site this means textured metallic gold, scattered flecks, some rays that drip, and one wing accent.
3. **Modern Leiwen and Chinese ornament.** Thin gold linework only: fret (key-pattern) bands, frames with square-key corners, arrow-tipped divider rules with a central diamond and plum blossom, a seigaiha wave strip, and a circular seal medallion. Use outline linework, never the filled red-and-yellow clip-art look.

**The mood is a black lacquer altarpiece:** dark, quiet, precise, with gold used sparingly and deliberately.

---

## 2. Palette

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0a0e16` | Page ground (near-black navy) |
| `--deep` | `#0f1520` | Alternate section ground (About, Contact) |
| `--panel` | `#121a27` | Cards and link tiles |
| `--slate` | `#2a3443` | Chip borders, secondary lines |
| `--line` | `#243041` | Hairline rules and borders |
| `--marble` | `#e9ebee` | Headings, the name |
| `--ink` | `#dfe2e7` | Body text |
| `--muted` | `#9aa3b1` | Secondary text and notes |
| `--gold` | `#d6ae4a` | Primary accent |
| `--gold2` | `#f0d585` | Light gold for links and highlights |
| Lacquer red | `#6e1414` / `#8e1b1b` | **Very sparing.** Only the AD seal fill and the tiny dot at the center of the divider ornament |

**Metallic gold gradient** (rays, flecks, wing, gold-leaf strip). Use an SVG `linearGradient` with `gradientUnits="userSpaceOnUse"`, from (0,0) to (120,900):
`#f7e1a0 0%` → `#d8b04c 18%` → `#f0d27e 40%` → `#b8892f 62%` → `#e2bd5c 80%` → `#9c7329 100%`.

**Important:** use userSpaceOnUse here. Perfectly vertical or horizontal lines have a zero-width bounding box, so an objectBoundingBox gradient won't render on them.

**Ornament gold gradient** (frames, seal), objectBoundingBox, diagonal: `#f8e3a3` → `#d4a945` → `#f2d27a` → `#8f6824`. Use **solid** `#c9a046` / `#d6ae4a` for any purely horizontal or vertical ornament line, for the same bounding-box reason.

**Primary button fill:** `linear-gradient(170deg, #f4dc95, #d2a743 45%, #f0cf78 62%, #a87e2d)` with dark text `#16120a`.

The page has a fixed dark palette (`color-scheme: dark`). There is no light theme.

---

## 3. Typography

- **Display:** *Cormorant Garamond* 500/600 (Google Fonts). Fallback: Georgia, serif. Use it for headings, the name, the nav wordmark and publication years.
- **Text:** *Inter* 400/500/600. Fallback: system-ui.
- Body is 16px/1.6. Notes are 13px, and nothing goes below 13px.
- **Hero name:** `clamp(64px, 11vw, 140px)`, line-height 0.95, letter-spacing −0.02em, in marble color.
- **Section headings (h2):** `clamp(36px, 4.4vw, 52px)`.
- **Card titles:** 34px. The featured card title is `clamp(40px, 4.4vw, 56px)`.
- **Tagline:** `clamp(19px, 2vw, 22px)`, gold.
- Labels are sentence case. Don't use tracked all-caps eyebrows, monospace labels or 01/02/03 numbering.

---

## 4. Page structure

```
nav (sticky)
header.hero           — full-bleed scene + name
.fret band            — Leiwen key band divider
section#work          — featured TAMALE card + two smaller cards
.sep .orn             — arrow-tipped ornament rule
section#about (deep)  — bio + focus list, seigaiha strip at bottom
.sep .orn             — ornament rule
section#publications  — list rows
.fret band
section#contact (deep)— short dripping rays from top, text + link tiles
footer                — seal + © + tagline
```

Content max-width is 1240px. Section padding is `clamp(48px, 7vw, 104px)` vertically and `max(5vw, 16px)` horizontally.

### 4.1 Nav
- Sticky. Background is `--bg` at 82% with `backdrop-filter: blur(10px)`, plus a bottom hairline in gold at 14% opacity.
- **Left:** the AD seal (34px) followed by the wordmark "Ashton **Dy**" in Cormorant 24px/600, with "Dy" in gold.
- **Right:** Work, About, Publications, Contact. These are 15px muted and turn marble on hover or focus. Links wrap on narrow screens.

### 4.2 Hero
- **Desktop (≥900px):** height is `max(640px, min(100svh − nav, 860px))`. The SVG scene fills the whole hero, and the text block sits at the bottom left with max-width `min(500px, 34vw)`.
- **Below 900px:** the scene is a block `min(62vh, 460px)` tall (min 340px), and the text flows underneath it.
- **Text, in order:**
  1. "Ashton Dy" (h1)
  2. The ornament rule (max 420px)
  3. Tagline: "Computational molecular science"
  4. Lede: "Computer scientist and computational chemist. I build GPU-accelerated software that brings the hidden structure of molecular simulations into view."
  5. Two buttons: **Selected work** (gold gradient fill) and **Get in touch** (gold outline). Both have a min-height of 46px.
- **Background:** a subtle radial gradient, `#141d2c` at 66% 0% fading to `--bg`.
- **Frame (desktop only):** a double hairline gold frame (insets 27px and 34px, the second at 50% opacity) with Leiwen key corners (44px) at all four corners. Hide the frame and corners below 900px so they don't collide with the text.

**The scene is an SVG, redrawn on resize with a ResizeObserver, using a seeded RNG for repeatable randomness. Layers from back to front:**
1. A gold glow ellipse at the top center of the ray fan.
2. **Wing (desktop only).** Palette-knife gold feathers fan from just off the top-right corner, pointing down and left. There are three rows of tapered quadratic-curve feathers (9, 7 and 5 feathers, at 100%, 66% and 40% length). Each feather has a thin dark streak down its length. The whole group gets the gold-leaf texture filter.
3. **Flecks around the wing.** About 120 tiny irregular quadrilaterals in gold, denser near the center and drifting downward.
4. **Rays.** About `W/9` lines (80–170) fan from a narrow strip at the top. On desktop the fan is centered at x = 66% of width, with a top half-width of 7.5%W and a bottom half-width of 26%W. On mobile it is centered, with half-widths of 16% and 52%. Rays end at random depths between 30% and 95% of the height. Stroke widths are 0.6–2.4px, opacity 0.5–1, and about 14% of rays use the pale gold `#f6e2a4`. **Drips:** about 14% of rays continue straight down for 8–70px as a thinner line that ends in a small elliptical droplet.
5. **Gold-leaf strip.** A rectangle at the top where the rays originate, 16px tall (11px on mobile), filled with the gold gradient and the gold-leaf texture filter.
6. **Flecks below the strip.** These scatter and fall from the strip.
7. **Marble molecule:** a caffeine ball-and-stick model.
   - It is centered at (66%W, 58%H) on desktop and (50%, 60%) on mobile. The bond length is `min(5.2%W, 8.8%H)` on desktop and `min(9.5%W, 10%H)` on mobile.
   - Turn it about 24° in depth and −10° in plane, and scale sphere sizes slightly by depth.
   - **Bonds** are a dark cylinder `#4d5665` with a thin light highlight `#aab1bc`. Double bonds are two parallel lines.
   - **Atoms** are radial-gradient marble spheres (carbon is grey, nitrogen blue-grey, oxygen near-white, hydrogen small). All the spheres share a marble-vein filter.
   - Each sphere gets a thin gold rim arc on its top edge, about 158° to 22°, where the light lands.
   - A soft dark pool ellipse sits under the molecule.

### 4.3 Work section
- The header row has "Selected work" (h2) and a small note at the right: "Mockup copy: TAMALE text is a draft, the other two projects are placeholders." Remove the note once real copy exists.

**Featured card: TAMALE.** It is a two-column grid, figure and text at `1.25fr 1fr`, and stacks below 820px.
- **Figure:** a marble **lipid bilayer**. The top and bottom leaflets have marble head spheres and two wavy slate tails each meeting at the midplane, with a faint dark midplane band. Gold rays fall from above and stop just above the top heads, with a few flecks. The top-leaflet heads get gold rims.
- **Text:**
  - Title: TAMALE.
  - Description: "A GPU-accelerated toolkit for molecular and membrane analysis. It reads simulation trajectories through MDAnalysis and moves the heavy per-frame geometry onto CUDA kernels, so large lipid systems can be analysed at the pace they are simulated, on a workstation or across an HPC cluster."
  - A definition list: Built with = Python, MDAnalysis, CUDA; Runs on = NVIDIA GPUs, HPC schedulers; For = Membrane and molecular dynamics analysis.
  - Chips: Python, MDAnalysis, CUDA, HPC.
  - Links: Repository, Documentation, Case study.

**Two smaller cards** sit side by side in two columns, which stack below 640px. Their figures are 230px tall.
1. **"Mapping energy landscapes"** (placeholder). The figure is two sets of concentric slate contour ellipses (two minima) joined by a gold curved minimum-energy path, with a gold-rimmed marble sphere at each minimum and faint rays from above.
2. **"Structure at scale"** (placeholder). The figure is an oblique 3-row marble crystal lattice with slate bonds, gold rims on the front row, and rays from above.

**Card style:**
- Background `--panel`, 1px `--line` border, radius 3px. Body padding is 26px 34px 38px.
- **Frame:** an inner hairline at inset about 18px (gold at 45% opacity) plus Leiwen key corners (34px, inset 8px) at all four corners. The corner symbol's lines must line up with the hairline.
- **Chips:** 13px muted text, 1px slate border, pill shape.
- **Links:** light gold, with a gold underline on hover.

### 4.4 Ornament rule (`.orn`)
A full-width flex row:
`[arrow tip] [gradient line, flex:1] [center ornament 120×24] [gradient line, flex:1] [arrow tip, mirrored]`
- **Arrow tip:** an open chevron pointing outward, a short shaft and a small gold dot.
- **Center ornament:** short line stubs, two dots on each side, and a gold outline diamond with an inner thinner diamond. Inside it sits a five-petal plum blossom (five small gold circles) with a **tiny lacquer-red center dot**.
- **Lines:** `linear-gradient(90deg, #9c7329, #e2bd5c, #9c7329)`, 1px.
- **Used:** under the hero name, and as standalone separators between Work → About and About → Publications.

### 4.5 Fret band (`.fret`)
A 22px-tall band that repeats on x: a top rail, a bottom rail and a squared spiral key unit every 24px. Stroke `#c9a046`, 1.2px. It is a data-URI SVG background, used after the hero and before Contact.

### 4.6 About
- Background `--deep`, in two columns (`1.3fr 1fr`) that stack below 720px.
- **Left:** "About" and a two-paragraph bio (draft, labelled as such).
- **Right:** "Focus", a list of rows separated by hairlines, each with a label on the left and a muted detail on the right:
  - Molecular dynamics analysis / MDAnalysis
  - GPU computing / CUDA
  - Membrane systems / Lipid bilayers
  - High-performance computing / Clusters, schedulers
  - Scientific software / Python
- **Bottom:** a 64px **seigaiha** wave strip (concentric arcs in gold at about 28% opacity, filled with `--deep` so the rows overlap correctly), masked to fade out at both ends.

### 4.7 Publications
- The header has "Publications" and a note: "Sample entries to show the layout, not real citations."
- **Rows:** a grid of `year | title + venue | link`.
  - Year: Cormorant 28px gold.
  - Title: 17px marble.
  - Venue: 15px muted.
  - Link: PDF or arXiv, in light gold.
- Hairlines separate the rows. Below 600px the link drops under the title.
- **Replace the sample rows with real citations. Never invent publications.**

### 4.8 Contact
- Background `--deep`. Short gold rays hang down from the fret band across the full width. They are faint (opacity ×0.5), end within the top 20% of the section and well above the heading, and about 30% of them drip. Faint flecks go with them.
- **Two columns:**
  - Left: "Contact" and "Open to research collaborations, scientific software roles and conversations about GPU methods for chemistry."
  - Right: a 2×2 grid of link tiles (min-height 64px, panel background, border turns gold on hover): **Email**, **GitHub** (Code and TAMALE), **Google Scholar**, **ORCID**.
- **Real addresses and URLs still need to be filled in.**

### 4.9 Footer
A hairline on top. Left: the seal (26px) and "© 2026 Ashton Dy". Right: "Computational molecular science". 14px muted.

---

## 5. Reusable ornament symbols (SVG `<defs>`)

Define these once in a hidden SVG and reference them with `<use>`.

- **`#corner`** (viewBox 40×40). Frame lines along x=12 and y=12 overshoot to the edge (`M2 12H40 M12 2V40`), an inner line runs at 18 (`M18 40V18H40`), and two interlocking squares sit at the corner (`M2 2h12v12H2z`, `M8 8h12v12H8z`). Stroke is the ornament gold gradient, 1.3px. Place it four times per frame with `scaleX(-1)`, `scaleY(-1)` and `scale(-1)` for the other corners. The JS injects the four corners into every `.framed` element.
- **`#seal`** (viewBox 40×40). The AD medallion:
  - an outer circle r19, filled lacquer red `#6e1414` with a gold stroke;
  - an inner ring r15.6, 0.7px;
  - four small square fret notches at north, south, east and west on the outer ring;
  - "AD" in Cormorant 600, 15px, gold `#f0d585`, centered.
- **`#ornA`**: the arrow tip. **`#ornC`**: the center ornament (see 4.4).

---

## 6. Filters and textures

- **Marble veins (`#veins`).** feTurbulence fractalNoise, baseFrequency `.009 .032`, 4 octaves. Map the noise to the alpha channel of a dark blue-grey, run it through an feComponentTransfer table with sharp peaks (`0 0 0 .55 0 0 0 .38 0 0 .3 0`) to make thin vein lines, clip to SourceAlpha, then merge over the source. Apply it once per **group** of spheres, never per sphere.
- **Gold leaf (`#leaf`).** Two noise layers, both clipped to the shape:
  - a horizontal, streaky dark noise (baseFrequency `.55 .09`) that gives a palette-knife crinkle;
  - a fine bright speckle noise (baseFrequency `.8`).
  Use it on the wing and the gold-leaf strip.
- Filtered elements must **stay static**. Never animate anything that has a filter, because it stalls phones.

---

## 7. Motion (restrained)

- **The rays draw in.** Each ray is a `<line pathLength="1">` with `stroke-dasharray: 1` and an animated `stroke-dashoffset` going from 1 to 0 over 1.9s with `cubic-bezier(.25,.7,.2,1)`. Each ray gets a random delay of 0–1.1s.
- **Drips** draw after their ray, with about 1.5s of extra delay. **Droplets** fade in after that.
- **Flecks** fade in at 1.2s.
- **Hero:** it animates on load. **Card figures and contact:** they start hidden (`.pending`) and animate when 35% of them is in view, using an IntersectionObserver.
- Remove the `.intro` class about 3.4s after the animation starts, so that a resize redraw doesn't replay it.
- **Nothing else moves**, apart from button and border color transitions of 0.2s.
- **`prefers-reduced-motion`:** no animation at all. Everything is shown drawn and visible straight away.

---

## 8. Responsive rules

- It must work from 360px up, with no horizontal scroll. Use `min-width: 0` on grid and flex children and `minmax(0, 1fr)` tracks.
- **Breakpoints:**
  - 900px: hero layout and hero frame
  - 820px: the featured card stacks
  - 760px: contact stacks
  - 720px: about stacks
  - 640px: the small cards stack
  - 600px: publication rows reflow
  - 400px: contact tiles go to a single column
- Every SVG figure redraws at its real pixel size through a ResizeObserver. Sizes and positions come from W and H, never from fixed coordinates.
- Touch targets are at least 44px, and focus outlines are visible: 2px gold with a 3px offset.

---

## 9. Accessibility and content rules

- Every decorative SVG has `aria-hidden="true"`. Figures that carry meaning get `role="img"` and a descriptive `aria-label`.
- Text contrast stays high: marble or ink on near-black. Never put body text on top of rays or ornaments. Keep ornaments in margins and frames, away from the text.
- **Content still to replace:**
  - copy for the two placeholder projects;
  - the bio;
  - the publications;
  - the contact URLs and email.

  Keep the small "placeholder" notes until real content arrives, and never invent credentials, results or citations.

---

## 10. Guardrails: what keeps it from becoming costume

- Gold is for light, linework and accents only. Never use large gold fills, except the small gold-leaf strip and the wing.
- Red appears only on the seal and the single blossom dot. Any further use of red is a decision for Ashton.
- Ornaments are thin outlines (1–1.3px). No floral scrollwork, zodiac animals, lanterns or bamboo, and no red-and-yellow filled clip art.
- Use one ornament family per role: corners on frames, fret bands between major zones, ornament rules between sections, and seigaiha only once.
- Keep the layout calm and the whitespace generous. The science content is the point, and the ornament frames it.
