/**
 * dates.js — Date & countdown helpers for capsules.
 */

export const MS = {
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
}

/** Is the capsule unlockable now? (unlockAt is an ISO string or ms) */
export function isUnlocked(unlockAt, now = Date.now()) {
  const t = typeof unlockAt === 'number' ? unlockAt : Date.parse(unlockAt)
  if (Number.isNaN(t)) return true
  return now >= t
}

/** Milliseconds remaining until unlock (0 if already unlocked). */
export function msUntil(unlockAt, now = Date.now()) {
  const t = typeof unlockAt === 'number' ? unlockAt : Date.parse(unlockAt)
  if (Number.isNaN(t)) return 0
  return Math.max(0, t - now)
}

/** Human-readable countdown like "3d 04h 12m 09s" (empty when unlocked). */
export function formatCountdown(unlockAt, now = Date.now()) {
  let ms = msUntil(unlockAt, now)
  if (ms <= 0) return ''
  const days = Math.floor(ms / MS.day)
  ms -= days * MS.day
  const hours = Math.floor(ms / MS.hour)
  ms -= hours * MS.hour
  const minutes = Math.floor(ms / MS.minute)
  ms -= minutes * MS.minute
  const seconds = Math.floor(ms / MS.second)
  const pad = (n) => String(n).padStart(2, '0')
  const parts = []
  if (days > 0) parts.push(`${days}d`)
  parts.push(`${pad(hours)}h`, `${pad(minutes)}m`, `${pad(seconds)}s`)
  return parts.join(' ')
}

/** Nicely formatted absolute date, e.g. "Jul 19, 2027, 14:30". */
export function formatDate(value) {
  if (value === undefined || value === null || value === '') return '-'
  const t = typeof value === 'number' ? value : Date.parse(value)
  if (Number.isNaN(t)) return '-'
  return new Date(t).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** ISO string for an <input type="datetime-local"> default (now + N days). */
export function isoInDays(days) {
  const d = new Date(Date.now() + days * MS.day)
  // datetime-local needs "YYYY-MM-DDTHH:mm" in local time
  const pad = (n) => String(n).padStart(2, '0')
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  )
}
