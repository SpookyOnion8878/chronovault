import { useEffect, useState } from 'react'
import { formatCountdown, isUnlocked } from '../lib/dates.js'

/**
 * Live countdown that ticks every second until the unlock time.
 * Renders nothing extra once unlocked.
 */
export default function Countdown({ unlockAt }) {
  const [, setTick] = useState(0)

  useEffect(() => {
    if (isUnlocked(unlockAt)) return undefined
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [unlockAt])

  if (isUnlocked(unlockAt)) {
    return <span className="countdown">Ready to open</span>
  }
  return <span className="countdown mono">{formatCountdown(unlockAt)}</span>
}
