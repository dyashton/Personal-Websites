import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import RotatingBackground from '../components/RotatingBackground'
import headshot from '../assets/HeadshotIcon.png'

const titles = [
  'Software Development',
  'Machine Learning',
  'Data Science',
  'Computational Chemistry',
]

const accents = ['#4C8C8A', '#A78BFA', '#8B6F61']

const ctas = [
  { to: '/projects', label: 'Projects' },
  { to: '/experience', label: 'Experience' },
  { to: '/credentials', label: 'Resume' },
]

export default function Home() {
  const [index, setIndex] = useState(0)
  const [color, setColor] = useState(accents[0])

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % titles.length)
      setColor(accents[Math.floor(Math.random() * accents.length)])
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="page relative min-h-[calc(100dvh-4rem)] overflow-hidden">
      <div className="absolute inset-0 z-0">
        <RotatingBackground />
      </div>

      <section className="relative z-10 flex min-h-[calc(100dvh-4rem)] w-full max-w-2xl flex-col justify-center gap-5 px-4 py-12 sm:px-8 md:px-10 lg:px-14 pointer-events-none">
        <img
          src={headshot}
          alt="Ashton Dy"
          className="h-40 w-40 object-cover object-top sm:h-48 sm:w-48 md:h-56 md:w-56"
        />

        <h1 className="text-4xl font-medium tracking-tight text-neutral-100 sm:text-5xl md:text-6xl">
          Ashton Dy
        </h1>

        <div className="min-h-[2.5rem] sm:min-h-[3rem]">
          <AnimatePresence mode="wait">
            <motion.p
              key={titles[index]}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="text-xl sm:text-2xl md:text-3xl"
              style={{ color }}
            >
              {titles[index]}
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="max-w-md text-[15px] leading-relaxed text-neutral-400 sm:text-base">
          CS student at UTK building software, ML systems, and computational chemistry tools.
        </p>

        <nav
          aria-label="Primary"
          className="pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] sm:text-base"
        >
          {ctas.map((cta, i) => (
            <span key={cta.to} className="contents">
              {i > 0 ? <span className="text-neutral-600" aria-hidden>·</span> : null}
              <Link
                to={cta.to}
                className="text-neutral-200 underline-offset-4 transition-colors hover:text-neutral-100 hover:underline"
              >
                {cta.label}
              </Link>
            </span>
          ))}
        </nav>
      </section>
    </main>
  )
}
