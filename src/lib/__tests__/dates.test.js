import { describe, it, expect } from 'vitest'
import {
  isUnlocked,
  msUntil,
  formatCountdown,
  formatDate,
  isoInDays,
  MS,
} from '../dates.js'

describe('dates', () => {
  const now = Date.parse('2026-01-01T00:00:00Z')

  it('isUnlocked returns true when now >= unlockAt', () => {
    expect(isUnlocked('2025-12-31T00:00:00Z', now)).toBe(true)
    expect(isUnlocked('2026-06-01T00:00:00Z', now)).toBe(false)
  })

  it('isUnlocked treats invalid dates as unlocked', () => {
    expect(isUnlocked('not-a-date', now)).toBe(true)
  })

  it('msUntil never goes negative', () => {
    expect(msUntil('2025-01-01T00:00:00Z', now)).toBe(0)
    expect(msUntil('2026-01-02T00:00:00Z', now)).toBe(MS.day)
  })

  it('formatCountdown returns empty string once unlocked', () => {
    expect(formatCountdown('2025-01-01T00:00:00Z', now)).toBe('')
  })

  it('formatCountdown includes days when far away', () => {
    const target = now + 3 * MS.day + 4 * MS.hour
    const out = formatCountdown(target, now)
    expect(out).toContain('3d')
    expect(out).toContain('04h')
  })

  it('formatDate returns a sentinel for empty/invalid input', () => {
    expect(formatDate('')).toBe('-')
    expect(formatDate(null)).toBe('-')
    expect(formatDate('garbage')).toBe('-')
  })

  it('formatDate renders a real timestamp', () => {
    expect(formatDate('2026-07-19T14:30:00Z')).not.toBe('-')
  })

  it('isoInDays returns a datetime-local compatible string', () => {
    expect(isoInDays(30)).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  })
})
