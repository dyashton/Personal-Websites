import { useEffect, useRef, useState } from 'react'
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
} from '../data/experience'

const sections = [
  { id: 'education', label: 'Education' },
  { id: 'research', label: 'Research' },
  { id: 'professional', label: 'Professional' },
  { id: 'publications', label: 'Publications' },
  { id: 'presentations', label: 'Presentations' },
  { id: 'involvement', label: 'Involvement' },
  { id: 'honors', label: 'Honors' },
  { id: 'coursework', label: 'Course Work' },
]

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-8 border-b border-neutral-800/80 py-10 last:border-b-0">
      <h2 className="mb-2 text-2xl font-medium tracking-tight text-neutral-100 md:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Entry({ title, meta, children }) {
  return (
    <article className="py-5 text-left">
      <h3 className="w-full text-lg text-neutral-100">{title}</h3>
      {meta ? <p className="mt-1 w-full text-sm text-neutral-500">{meta}</p> : null}
      {children ? (
        <div className="mt-3 w-full text-[15px] leading-relaxed text-neutral-300">
          {children}
        </div>
      ) : null}
    </article>
  )
}

function Authors({ authors }) {
  const parts = authors.split(/(Dy, A\.)/)
  return (
    <p className="text-neutral-400">
      {parts.map((part, i) =>
        part === 'Dy, A.' ? (
          <strong key={i} className="font-semibold text-neutral-200">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  )
}

function SectionNav({ activeId, onNavigate }) {
  return (
    <nav aria-label="Experience sections">
      <ul className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:gap-0 md:overflow-visible md:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map(({ id, label }) => {
          const active = activeId === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onNavigate(id)}
                className={`block min-h-11 shrink-0 border-b-2 px-3 py-2 text-left text-sm transition-colors md:min-h-0 md:w-full md:border-b-0 md:border-l-2 md:px-3 md:py-2 ${
                  active
                    ? 'border-[var(--accent-teal)] text-neutral-100'
                    : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default function Experience() {
  const [activeId, setActiveId] = useState(sections[0].id)
  const mainRef = useRef(null)
  const navLockRef = useRef(false)
  const navLockGenRef = useRef(0)
  const unlockTimerRef = useRef(null)

  const byCategory = courses.reduce((acc, course) => {
    ;(acc[course.category] ??= []).push(course)
    return acc
  }, {})

  useEffect(() => {
    const root = mainRef.current
    if (!root) return

    let raf = 0

    function syncActive() {
      if (navLockRef.current) return

      const probe = root.getBoundingClientRect().top + 48
      let current = sections[0].id
      for (const { id } of sections) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= probe) current = id
      }

      setActiveId((prev) => (prev === current ? prev : current))
    }

    function onScroll() {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(syncActive)
    }

    root.addEventListener('scroll', onScroll, { passive: true })
    syncActive()

    return () => {
      root.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      clearTimeout(unlockTimerRef.current)
    }
  }, [])

  function navigate(id) {
    const el = document.getElementById(id)
    const root = mainRef.current
    if (!el || !root) return

    const gen = ++navLockGenRef.current
    navLockRef.current = true
    setActiveId(id)
    clearTimeout(unlockTimerRef.current)

    const unlock = () => {
      if (navLockGenRef.current !== gen) return
      navLockRef.current = false
    }

    root.addEventListener('scrollend', unlock, { once: true })
    // Fallback when scrollend isn't fired (no-op scroll or older browsers)
    unlockTimerRef.current = setTimeout(unlock, 800)

    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="page flex min-h-0 flex-col md:flex-row">
      <aside className="z-10 shrink-0 border-b border-neutral-800/60 bg-[var(--bg)] px-4 py-3 sm:px-6 md:flex md:w-44 md:border-b-0 md:border-r md:border-neutral-800/60 md:px-6 md:py-12">
        <SectionNav activeId={activeId} onNavigate={navigate} />
      </aside>

      <div ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 md:py-12">
          <h1 className="mb-2 text-3xl font-medium tracking-tight text-neutral-100 md:text-4xl">
            Experience
          </h1>
          <p className="mb-4 max-w-xl text-[15px] leading-relaxed text-neutral-400">
            Education, research, industry work, publications, and campus involvement.
          </p>

          <Section id="education" title="Education">
            {education.map((item) => (
              <Entry key={item.name} title={item.name} meta={item.year}>
                <p>{item.description}</p>
              </Entry>
            ))}
          </Section>

          <Section id="research" title="Research">
            {research.map((lab) => (
              <Entry
                key={lab.name}
                title={lab.position ? `${lab.position} · ${lab.name}` : lab.name}
                meta={lab.date}
              >
                <ul className="list-disc space-y-2 pl-5">
                  {lab.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </Entry>
            ))}
          </Section>

          <Section id="professional" title="Professional">
            {jobs.map((job) => (
              <Entry
                key={job.name}
                title={`${job.position} · ${job.name}`}
                meta={job.date}
              >
                <ul className="list-disc space-y-2 pl-5">
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </Entry>
            ))}
          </Section>

          <Section id="publications" title="Publications">
            {publications.map((pub) => (
              <Entry key={pub.title} title={pub.title} meta={`${pub.venue}, ${pub.year}`}>
                <Authors authors={pub.authors} />
                {pub.url ? (
                  <p className="mt-2">
                    <a
                      href={pub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent-teal)] underline-offset-2 hover:underline"
                    >
                      {pub.url.includes('arxiv') ? 'arXiv' : pub.url.includes('ssrn') ? 'SSRN' : 'Link'}
                    </a>
                  </p>
                ) : null}
              </Entry>
            ))}
          </Section>

          <Section id="presentations" title="Presentations">
            {presentations.map((p) => (
              <Entry key={`${p.event}-${p.title}`} title={p.title} meta={p.event}>
                {p.detail ? <p>{p.detail}</p> : null}
              </Entry>
            ))}
          </Section>

          <Section id="involvement" title="Involvement">
            {involvement.map((item) => (
              <Entry
                key={item.name}
                title={`${item.role} · ${item.name}`}
                meta={item.date}
              >
                {item.bullets.length > 0 ? (
                  <ul className="list-disc space-y-2 pl-5">
                    {item.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : null}
              </Entry>
            ))}
          </Section>

          <Section id="honors" title="Honors">
            {honors.map((h) => (
              <Entry key={h.title} title={h.title}>
                {h.detail ? <p>{h.detail}</p> : null}
              </Entry>
            ))}
          </Section>

          <Section id="coursework" title="Course Work">
            <p className="mb-4 text-[15px] text-neutral-400">
              Currently enrolled marked with ›. Cumulative GPA:{' '}
              <span className="text-neutral-200">{gpa}</span>
            </p>
            <div className="space-y-8">
              {Object.entries(byCategory).map(([category, list]) => (
                <div key={category}>
                  <h3 className="mb-3 text-sm uppercase tracking-wider text-neutral-500">
                    {category}
                  </h3>
                  <ul className="space-y-2">
                    {list.map((c) => (
                      <li
                        key={c.code}
                        className={`flex flex-wrap gap-x-3 gap-y-1 text-[15px] ${
                          c.active ? 'text-neutral-100' : 'text-neutral-400'
                        }`}
                      >
                        <span className="w-4 shrink-0 text-neutral-500">
                          {c.active ? '›' : ''}
                        </span>
                        <span className="w-24 shrink-0 tabular-nums sm:w-28">{c.code}</span>
                        <span className="min-w-0 flex-1">{c.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </main>
  )
}
