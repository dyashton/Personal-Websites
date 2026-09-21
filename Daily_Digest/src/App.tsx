import { useEffect, useMemo, useState } from 'react'
import { getItems } from './api'
import './App.css'
import type { Category, DigestItem } from './types'
import { CATEGORIES, categoryLabels } from './types'

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date),
  )

const formatRelativeDate = (date: string) => {
  const days = Math.round((Date.now() - new Date(date).getTime()) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

function Mark({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" height={size} viewBox="0 0 24 24" width={size} fill="currentColor">
      <path d="M12 1.75a10.25 10.25 0 1 0 0 20.5 10.25 10.25 0 0 0 0-20.5Zm0 2a8.25 8.25 0 1 1 0 16.5 8.25 8.25 0 0 1 0-16.5Zm-1.2 3.4h2.4v5.15l3.1 1.86-1.24 2.05-4.26-2.58V7.15Z" />
    </svg>
  )
}

function ExternalArrow() {
  return (
    <svg aria-hidden="true" height="15" viewBox="0 0 16 16" width="15" fill="currentColor">
      <path d="M3.5 2A1.5 1.5 0 0 0 2 3.5v9A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5V9h-1.5v3.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5H7V2H3.5Z" />
      <path d="M9 2v1.5h2.44L6.47 8.47l1.06 1.06L12.5 4.56V7H14V2H9Z" />
    </svg>
  )
}

function App() {
  const [category, setCategory] = useState<Category | undefined>()
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [items, setItems] = useState<DigestItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getItems({ category, q: query, date, limit: 50 })
      .then((result) => {
        if (!active) return
        setItems(result.items)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load your digest.')
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [category, query, date])

  const groupedItems = useMemo(
    () =>
      items.reduce<Record<string, DigestItem[]>>((groups, item) => {
        const key = formatDate(item.publishedAt)
        groups[key] = [...(groups[key] ?? []), item]
        return groups
      }, {}),
    [items],
  )

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Daily Digest home">
          <span className="brand-mark"><Mark /></span>
          <span>daily digest</span>
        </a>
        <div className="header-meta">
          <span className="status-dot" aria-hidden="true" />
          <span>Updated daily</span>
        </div>
      </header>

      <main>
        <nav className="category-nav" aria-label="Digest categories">
          <button className={!category ? 'active' : ''} onClick={() => { setError(''); setLoading(true); setCategory(undefined) }} type="button">
            All updates
          </button>
          {CATEGORIES.map((itemCategory) => (
            <button
              className={category === itemCategory ? 'active' : ''}
              key={itemCategory}
              onClick={() => { setError(''); setLoading(true); setCategory(itemCategory) }}
              type="button"
            >
              {categoryLabels[itemCategory]}
            </button>
          ))}
        </nav>

        <section className="toolbar" aria-label="Filter digest">
          <label className="search-field">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              aria-label="Search digest"
              onChange={(event) => { setError(''); setLoading(true); setQuery(event.target.value) }}
              placeholder="Search your digest"
              type="search"
              value={query}
            />
            <kbd>⌘ K</kbd>
          </label>
          <label className="date-field">
            <span>From</span>
            <input aria-label="Filter by date" onChange={(event) => { setError(''); setLoading(true); setDate(event.target.value) }} type="date" value={date} />
          </label>
          {(query || date) && (
            <button className="clear-button" onClick={() => { setError(''); setLoading(true); setQuery(''); setDate('') }} type="button">
              Clear filters
            </button>
          )}
        </section>

        <section className="feed-section" aria-live="polite">
          <div className="feed-heading">
            <div>
              <h2>{category ? categoryLabels[category] : 'Latest updates'}</h2>
            </div>
            {items[0] && <span className="latest-label">Latest · {formatRelativeDate(items[0].publishedAt)}</span>}
          </div>

          {loading && <div className="state-message"><span className="loading-bar" /> Loading your digest…</div>}
          {!loading && error && <div className="state-message error-state"><strong>Couldn’t load the digest.</strong><span>{error}</span></div>}
          {!loading && !error && !items.length && (
            <div className="empty-state">
              <span className="empty-mark"><Mark size={24} /></span>
              <h3>No updates here yet</h3>
              <p>When your Grokbot sends a new digest item, it will appear in this stream.</p>
            </div>
          )}
          {!loading && !error && Object.entries(groupedItems).map(([day, dayItems]) => (
            <div className="day-group" key={day}>
              <div className="item-list">
                {dayItems.map((item) => (
                  <article className="digest-item" key={item.id}>
                    <div className="item-body">
                      <div className="item-info">
                        <div className="item-stamp">
                          <div className={`category-dot ${item.category}`} aria-hidden="true" />
                          <time className="row-date" dateTime={item.publishedAt}>{day}</time>
                        </div>
                        <div className="item-meta">
                          <span className="item-category">{categoryLabels[item.category]}</span>
                          <span className="item-source">{item.source}</span>
                        </div>
                      </div>
                      <div className="item-primary">
                        <h3><a href={item.url} rel="noreferrer" target="_blank">{item.title}</a></h3>
                        <div className="tag-list">
                          {item.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
                        </div>
                      </div>
                      <p>{item.summary}</p>
                      <a aria-label={`Open source for ${item.title}`} className="read-link" href={item.url} rel="noreferrer" target="_blank" title="Open source">
                        <ExternalArrow />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
      <footer><span>Built for a better reading habit.</span><span>Private by default.</span></footer>
    </div>
  )
}

export default App
