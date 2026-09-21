import type { DigestItem, ItemFilters, ItemsResponse } from './types'

export async function getItems(filters: ItemFilters = {}): Promise<ItemsResponse> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }

  const response = await fetch(`/api/items?${params}`)
  if (!response.ok) throw new Error('Unable to load your digest right now.')
  return response.json() as Promise<ItemsResponse>
}

export async function getItem(id: string): Promise<DigestItem> {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`)
  if (!response.ok) throw new Error('Unable to load this digest item.')
  return response.json() as Promise<DigestItem>
}
