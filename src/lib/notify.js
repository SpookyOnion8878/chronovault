/**
 * notify.js — Browser notification reminders for capsules that unlock.
 *
 * The browser cannot wake up a closed tab, so this works while ChronoVault is
 * open: a lightweight scheduler checks every minute for capsules whose unlock
 * time has just passed and fires a Notification (once per capsule).
 */

import { isUnlocked } from './dates.js'

/** Is the Notification API available in this environment? */
export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

/** Current permission: 'granted' | 'denied' | 'default' | 'unsupported'. */
export function notificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.permission
}

/** Ask the user for notification permission. Returns the resulting permission. */
export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

/** Fire a single notification (no-op if not permitted). */
export function fireNotification(title, body) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false
  try {
    const n = new Notification(title, { body, icon: `${import.meta.env.BASE_URL}favicon.svg` })
    return Boolean(n) || true
  } catch {
    return false
  }
}

/**
 * Start a reminder loop. `getCapsules` returns the current capsule array;
 * `onFired(id)` is called after a capsule's reminder fires so the caller can
 * mark it as notified. Returns a stop() function.
 *
 * A capsule fires a reminder when:
 *   - it has notify === true (user opted in), and
 *   - it is now unlocked, and
 *   - it has not been opened yet, and
 *   - we have not already fired for it this session.
 */
export function startReminderLoop(getCapsules, onFired, intervalMs = 60_000) {
  const firedThisSession = new Set()

  const check = () => {
    if (notificationPermission() !== 'granted') return
    const capsules = getCapsules() || []
    for (const c of capsules) {
      if (!c.notify || c.opened) continue
      if (firedThisSession.has(c.id)) continue
      if (isUnlocked(c.unlockAt)) {
        const ok = fireNotification(
          '🔓 A ChronoVault capsule just unlocked',
          `"${c.title}" is ready to open.`,
        )
        if (ok) {
          firedThisSession.add(c.id)
          if (onFired) onFired(c.id)
        }
      }
    }
  }

  check()
  const id = setInterval(check, intervalMs)
  return () => clearInterval(id)
}
