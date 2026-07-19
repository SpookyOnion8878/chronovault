/**
 * storage.js — localStorage-backed persistence for capsules and settings.
 * Offline-first: everything lives in the browser. No server required.
 */

const CAPSULES_KEY = 'chronovault.capsules.v1'
const SETTINGS_KEY = 'chronovault.settings.v1'

const DEFAULT_SETTINGS = {
  displayName: 'Traveler',
  theme: 'dark',
  reduceMotion: false,
}

function safeParse(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** Read all capsules (array). Newest first is NOT guaranteed here. */
export function loadCapsules() {
  return safeParse(localStorage.getItem(CAPSULES_KEY), [])
}

/** Persist the full capsules array. */
export function saveCapsules(capsules) {
  localStorage.setItem(CAPSULES_KEY, JSON.stringify(capsules))
}

/** Add a capsule and persist. Returns the new array. */
export function addCapsule(capsule) {
  const all = loadCapsules()
  const next = [capsule, ...all]
  saveCapsules(next)
  return next
}

/** Update a capsule by id with a partial patch. Returns the new array. */
export function updateCapsule(id, patch) {
  const next = loadCapsules().map((c) => (c.id === id ? { ...c, ...patch } : c))
  saveCapsules(next)
  return next
}

/** Delete a capsule by id. Returns the new array. */
export function deleteCapsule(id) {
  const next = loadCapsules().filter((c) => c.id !== id)
  saveCapsules(next)
  return next
}

/** Find a capsule by id. */
export function getCapsule(id) {
  return loadCapsules().find((c) => c.id === id) || null
}

/** Load settings merged with defaults. */
export function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...safeParse(localStorage.getItem(SETTINGS_KEY), {}) }
}

/** Persist settings. */
export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

/** Export all data as a JSON string (for backup). */
export function exportData() {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      capsules: loadCapsules(),
      settings: loadSettings(),
    },
    null,
    2,
  )
}

/** Import data from a JSON string. Returns { imported: number }. */
export function importData(json) {
  const parsed = JSON.parse(json)
  if (!parsed || !Array.isArray(parsed.capsules)) {
    throw new Error('Invalid backup file: missing capsules array.')
  }
  const existing = loadCapsules()
  const existingIds = new Set(existing.map((c) => c.id))
  const incoming = parsed.capsules.filter((c) => c && c.id && !existingIds.has(c.id))
  saveCapsules([...incoming, ...existing])
  if (parsed.settings) saveSettings({ ...loadSettings(), ...parsed.settings })
  return { imported: incoming.length }
}

/** Generate a reasonably-unique id. */
export function makeId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
