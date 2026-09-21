CREATE TABLE IF NOT EXISTS digest_items (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('comp-chem', 'daily-news', 'tech-radar')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,
  published_at TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_digest_items_category_date
  ON digest_items (category, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_digest_items_published_at
  ON digest_items (published_at DESC);
