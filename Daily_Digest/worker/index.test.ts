import { describe, expect, it } from 'vitest'
import { validateItem } from './index'

const validItem = {
  category: 'comp-chem',
  title: 'A paper',
  summary: 'A useful summary.',
  url: 'https://example.com/paper',
  source: 'Example Journal',
  publishedAt: '2026-09-20T08:00:00Z',
  tags: ['methods'],
}

describe('digest item validation', () => {
  it('accepts a complete item', () => {
    expect(validateItem(validItem)).toBeNull()
  })

  it('rejects unsupported categories and malformed URLs', () => {
    expect(validateItem({ ...validItem, category: 'other' })).toContain('category')
    expect(validateItem({ ...validItem, url: 'not-a-url' })).toContain('url')
  })
})
