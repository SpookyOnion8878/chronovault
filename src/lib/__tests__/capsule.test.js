import { describe, it, expect } from 'vitest'
import { parseTags, buildCapsule, computeStats, moodMeta, sorters, MOODS, parsePayload } from '../capsule.js'

describe('capsule', () => {
  it('parseTags cleans, dedupes, lowercases and strips #', () => {
    expect(parseTags('Goals, #Health, health, ,career')).toEqual(['goals', 'health', 'career'])
  })

  it('parseTags returns [] for empty input', () => {
    expect(parseTags('')).toEqual([])
    expect(parseTags(null)).toEqual([])
  })

  it('parseTags caps at 12 tags', () => {
    const many = Array.from({ length: 20 }, (_, i) => `t${i}`).join(',')
    expect(parseTags(many)).toHaveLength(12)
  })

  it('buildCapsule fills defaults', () => {
    const c = buildCapsule({ id: 'x', unlockAt: '2030-01-01T00:00:00Z', sealed: {} })
    expect(c.id).toBe('x')
    expect(c.title).toBe('Untitled capsule')
    expect(c.mood).toBe('reflective')
    expect(c.opened).toBe(false)
    expect(Array.isArray(c.tags)).toBe(true)
  })

  it('moodMeta returns a known mood', () => {
    expect(moodMeta('hopeful').emoji).toBe('🌱')
    expect(moodMeta('unknown').label).toBe('unknown')
  })

  it('computeStats counts locked/unlocked correctly', () => {
    const now = Date.parse('2026-01-01T00:00:00Z')
    const capsules = [
      { id: '1', unlockAt: '2025-01-01T00:00:00Z', mood: 'hopeful', tags: ['a'], opened: true },
      { id: '2', unlockAt: '2030-01-01T00:00:00Z', mood: 'hopeful', tags: ['a', 'b'], opened: false },
      { id: '3', unlockAt: '2027-01-01T00:00:00Z', mood: 'excited', tags: ['b'], opened: false },
    ]
    const stats = computeStats(capsules, now)
    expect(stats.total).toBe(3)
    expect(stats.unlocked).toBe(1)
    expect(stats.locked).toBe(2)
    expect(stats.opened).toBe(1)
    expect(stats.moodCounts.hopeful).toBe(2)
    expect(stats.topTags[0]).toEqual({ tag: expect.any(String), count: expect.any(Number) })
    expect(stats.nextUnlock).toBe(Date.parse('2027-01-01T00:00:00Z'))
  })

  it('sorters.unlockSoon orders by unlock ascending', () => {
    const list = [
      { unlockAt: '2030-01-01T00:00:00Z' },
      { unlockAt: '2027-01-01T00:00:00Z' },
    ]
    const sorted = [...list].sort(sorters.unlockSoon)
    expect(sorted[0].unlockAt).toBe('2027-01-01T00:00:00Z')
  })

  it('exposes 6 moods', () => {
    expect(MOODS).toHaveLength(6)
  })

  it('parsePayload decodes the JSON bundle format', () => {
    const raw = JSON.stringify({ v: 1, message: 'hello', photo: 'data:image/jpeg;base64,xxx' })
    expect(parsePayload(raw)).toEqual({ message: 'hello', photo: 'data:image/jpeg;base64,xxx' })
  })

  it('parsePayload falls back to raw string for legacy capsules', () => {
    expect(parsePayload('just a plain message')).toEqual({ message: 'just a plain message', photo: null })
  })

  it('parsePayload handles JSON without a message key as plain text', () => {
    const raw = JSON.stringify({ foo: 'bar' })
    expect(parsePayload(raw)).toEqual({ message: raw, photo: null })
  })

  it('buildCapsule records hasPhoto and notify defaults', () => {
    const c = buildCapsule({ id: 'y', unlockAt: '2030-01-01T00:00:00Z', sealed: {}, hasPhoto: true })
    expect(c.hasPhoto).toBe(true)
    expect(c.notify).toBe(false)
  })
})
