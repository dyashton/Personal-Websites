export const CATEGORIES = ['comp-chem', 'daily-news', 'tech-radar'] as const

export type Category = (typeof CATEGORIES)[number]

export type DigestItem = {
  id: string
  category: Category
  title: string
  summary: string
  url: string
  source: string
  publishedAt: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type ItemFilters = {
  category?: Category
  q?: string
  date?: string
  page?: number
  limit?: number
}

export type ItemsResponse = {
  items: DigestItem[]
  total: number
  page: number
  limit: number
}

export const categoryLabels: Record<Category, string> = {
  'comp-chem': 'Comp chem',
  'daily-news': 'Daily news',
  'tech-radar': 'Tech radar',
}
