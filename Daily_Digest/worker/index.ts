import type { D1Database, Fetcher } from '@cloudflare/workers-types'

const categories = new Set(['comp-chem', 'daily-news', 'tech-radar'])

type Env = {
  DB: D1Database
  INGEST_TOKEN: string
  ASSETS: Fetcher
}

type ItemInput = {
  category?: string
  title?: string
  summary?: string
  url?: string
  source?: string
  publishedAt?: string
  tags?: string[]
}

function json(data: unknown, init?: ResponseInit) {
  return Response.json(data, {
    headers: { 'Cache-Control': 'no-store', ...init?.headers },
    ...init,
  })
}

function error(message: string, status = 400) {
  return json({ error: message }, { status })
}

function isValidDate(value: string) {
  return !Number.isNaN(Date.parse(value))
}

export function validateItem(input: ItemInput) {
  if (!input.category || !categories.has(input.category)) {
    return 'category must be comp-chem, daily-news, or tech-radar'
  }
  if (!input.title?.trim()) return 'title is required'
  if (!input.summary?.trim()) return 'summary is required'
  if (!input.source?.trim()) return 'source is required'
  if (!input.url) return 'url is required'
  try {
    new URL(input.url)
  } catch {
    return 'url must be a valid URL'
  }
  if (!input.publishedAt || !isValidDate(input.publishedAt)) {
    return 'publishedAt must be a valid date'
  }
  if (input.tags && (!Array.isArray(input.tags) || input.tags.some((tag) => typeof tag !== 'string'))) {
    return 'tags must be an array of strings'
  }
  return null
}

function serialize(row: Record<string, unknown>) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    summary: row.summary,
    url: row.url,
    source: row.source,
    publishedAt: row.published_at,
    tags: JSON.parse(String(row.tags ?? '[]')),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function authorized(request: Request, env: Env) {
  const expected = env.INGEST_TOKEN
  const received = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  return Boolean(expected && received && received === expected)
}

async function listItems(request: Request, env: Env) {
  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  const query = url.searchParams.get('q')?.trim()
  const date = url.searchParams.get('date')
  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1)
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') ?? 20) || 20))
  const conditions: string[] = []
  const bindings: string[] = []

  if (category && categories.has(category)) {
    conditions.push('category = ?')
    bindings.push(category)
  }
  if (query) {
    conditions.push('(title LIKE ? OR summary LIKE ? OR source LIKE ?)')
    const search = `%${query}%`
    bindings.push(search, search, search)
  }
  if (date && isValidDate(date)) {
    conditions.push('date(published_at) = date(?)')
    bindings.push(date)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const count = await env.DB.prepare(`SELECT COUNT(*) as total FROM digest_items ${where}`)
    .bind(...bindings)
    .first<{ total: number }>()
  const rows = await env.DB.prepare(
    `SELECT * FROM digest_items ${where} ORDER BY published_at DESC, created_at DESC LIMIT ? OFFSET ?`,
  )
    .bind(...bindings, limit, (page - 1) * limit)
    .all()

  return json({ items: rows.results.map(serialize), total: count?.total ?? 0, page, limit })
}

async function createItem(request: Request, env: Env) {
  if (!authorized(request, env)) return error('Unauthorized', 401)
  let input: ItemInput
  try {
    input = (await request.json()) as ItemInput
  } catch {
    return error('Request body must be valid JSON')
  }
  const validationError = validateItem(input)
  if (validationError) return error(validationError)

  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  try {
    await env.DB.prepare(
      `INSERT INTO digest_items
       (id, category, title, summary, url, source, published_at, tags, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.category,
        input.title?.trim(),
        input.summary?.trim(),
        input.url,
        input.source?.trim(),
        new Date(input.publishedAt as string).toISOString(),
        JSON.stringify(input.tags ?? []),
        now,
        now,
      )
      .run()
  } catch (cause) {
    if (String(cause).includes('UNIQUE')) return error('An item with this URL already exists', 409)
    throw cause
  }
  return json({ id }, { status: 201 })
}

async function updateItem(request: Request, env: Env, id: string) {
  if (!authorized(request, env)) return error('Unauthorized', 401)
  let input: ItemInput
  try {
    input = (await request.json()) as ItemInput
  } catch {
    return error('Request body must be valid JSON')
  }
  const validationError = validateItem(input)
  if (validationError) return error(validationError)
  const result = await env.DB.prepare(
    `UPDATE digest_items SET category = ?, title = ?, summary = ?, url = ?, source = ?,
     published_at = ?, tags = ?, updated_at = ? WHERE id = ?`,
  )
    .bind(
      input.category,
      input.title?.trim(),
      input.summary?.trim(),
      input.url,
      input.source?.trim(),
      new Date(input.publishedAt as string).toISOString(),
      JSON.stringify(input.tags ?? []),
      new Date().toISOString(),
      id,
    )
    .run()
  return result.meta.changes ? json({ ok: true }) : error('Item not found', 404)
}

async function deleteItem(request: Request, env: Env, id: string) {
  if (!authorized(request, env)) return error('Unauthorized', 401)
  const result = await env.DB.prepare('DELETE FROM digest_items WHERE id = ?').bind(id).run()
  return result.meta.changes ? json({ ok: true }) : error('Item not found', 404)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS?.fetch(request) ?? error('Not found', 404)

    try {
      if (url.pathname === '/api/items' && request.method === 'GET') return await listItems(request, env)
      if (url.pathname === '/api/items' && request.method === 'POST') return await createItem(request, env)

      const match = url.pathname.match(/^\/api\/items\/([^/]+)$/)
      if (match && request.method === 'PATCH') return await updateItem(request, env, match[1])
      if (match && request.method === 'DELETE') return await deleteItem(request, env, match[1])
      if (match && request.method === 'GET') {
        const row = await env.DB.prepare('SELECT * FROM digest_items WHERE id = ?').bind(match[1]).first()
        return row ? json(serialize(row)) : error('Item not found', 404)
      }
      return error('Not found', 404)
    } catch (cause) {
      console.error(cause)
      return error('Unexpected server error', 500)
    }
  },
}
