/**
 * capsule.js — Domain model helpers for capsules and statistics.
 */

import { isUnlocked } from './dates.js'

export const MOODS = [
  { key: 'hopeful', label: 'Hopeful', emoji: '🌱' },
  { key: 'grateful', label: 'Grateful', emoji: '🙏' },
  { key: 'anxious', label: 'Anxious', emoji: '🌫️' },
  { key: 'excited', label: 'Excited', emoji: '⚡' },
  { key: 'reflective', label: 'Reflective', emoji: '🌙' },
  { key: 'determined', label: 'Determined', emoji: '🔥' },
]

export function moodMeta(key) {
  return MOODS.find((m) => m.key === key) || { key, label: key, emoji: '📝' }
}

/**
 * Build a capsule object ready for storage.
 * `sealed` is the { salt, iv, ciphertext } payload from crypto.encryptText.
 */
export function buildCapsule({ id, title, unlockAt, mood, tags, sealed, encrypted, hasPhoto }) {
  return {
    id,
    title: title?.trim() || 'Untitled capsule',
    createdAt: new Date().toISOString(),
    unlockAt,
    mood: mood || 'reflective',
    tags: Array.isArray(tags) ? tags : parseTags(tags),
    encrypted: Boolean(encrypted),
    hasPhoto: Boolean(hasPhoto),
    sealed, // { salt, iv, ciphertext } when encrypted, or { plaintext } otherwise
    opened: false,
    openedAt: null,
    notify: false, // reminder scheduled?
  }
}

/**
 * Decode a decrypted capsule payload string into { message, photo }.
 * Supports the new JSON bundle format and legacy plain-text messages.
 */
export function parsePayload(text) {
  if (typeof text !== 'string') return { message: '', photo: null }
  try {
    const obj = JSON.parse(text)
    if (obj && typeof obj === 'object' && 'message' in obj) {
      return { message: obj.message || '', photo: obj.photo || null }
    }
  } catch {
    // legacy capsules stored the raw message string
  }
  return { message: text, photo: null }
}

/** Parse a comma/space separated tag string into a clean array. */
export function parseTags(input) {
  if (!input) return []
  return Array.from(
    new Set(
      String(input)
        .split(/[,\n]/)
        .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
        .filter(Boolean),
    ),
  ).slice(0, 12)
}

/** Compute aggregate stats over a list of capsules. */
export function computeStats(capsules, now = Date.now()) {
  const total = capsules.length
  let locked = 0
  let unlocked = 0
  let opened = 0
  const moodCounts = {}
  const tagCounts = {}
  let nextUnlock = null

  for (const c of capsules) {
    const open = isUnlocked(c.unlockAt, now)
    if (open) unlocked += 1
    else locked += 1
    if (c.opened) opened += 1

    moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1
    for (const tag of c.tags || []) {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    }

    if (!open) {
      const t = Date.parse(c.unlockAt)
      if (!Number.isNaN(t) && (nextUnlock === null || t < nextUnlock)) {
        nextUnlock = t
      }
    }
  }

  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }))

  return { total, locked, unlocked, opened, moodCounts, topTags, nextUnlock }
}

/** Sort helpers used by the timeline/list pages. */
export const sorters = {
  newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  oldest: (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  unlockSoon: (a, b) => Date.parse(a.unlockAt) - Date.parse(b.unlockAt),
}
