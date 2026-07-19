import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useVault } from '../context/VaultContext.jsx'
import StatCard from '../components/StatCard.jsx'
import CapsuleCard from '../components/CapsuleCard.jsx'
import { computeStats, sorters } from '../lib/capsule.js'
import { formatDate } from '../lib/dates.js'

export default function Dashboard() {
  const { capsules, settings } = useVault()
  const stats = useMemo(() => computeStats(capsules), [capsules])

  const upcoming = useMemo(
    () => [...capsules].filter((c) => Date.parse(c.unlockAt) > Date.now()).sort(sorters.unlockSoon).slice(0, 3),
    [capsules],
  )
  const recent = useMemo(() => [...capsules].sort(sorters.newest).slice(0, 6), [capsules])

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Welcome back, {settings.displayName} 👋</h1>
          <p className="page-sub">Your vault holds {stats.total} message{stats.total === 1 ? '' : 's'} across time.</p>
        </div>
        <Link to="/create" className="btn primary">✍️ New Capsule</Link>
      </div>

      <div className="grid cols-3" style={{ marginBottom: 28 }}>
        <StatCard label="Total capsules" value={stats.total} accent />
        <StatCard label="Still sealed" value={stats.locked} />
        <StatCard label="Ready to open" value={stats.unlocked} />
      </div>

      {stats.nextUnlock && (
        <div className="banner" style={{ marginBottom: 28 }}>
          ⏳ Next capsule unlocks on <strong>{formatDate(stats.nextUnlock)}</strong>.
        </div>
      )}

      {capsules.length === 0 ? (
        <div className="empty">
          <div className="big">🕰️</div>
          <h3>Your vault is empty</h3>
          <p>Write your first message to the future — a letter, a prediction, a promise.</p>
          <Link to="/create" className="btn primary" style={{ marginTop: 12 }}>Create your first capsule</Link>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section style={{ marginBottom: 32 }}>
              <h2 style={{ marginBottom: 14 }}>⏳ Opening soon</h2>
              <div className="grid cards">
                {upcoming.map((c) => (
                  <CapsuleCard key={c.id} capsule={c} />
                ))}
              </div>
            </section>
          )}

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>🗂️ Recent</h2>
              <Link to="/timeline" className="btn ghost">View all →</Link>
            </div>
            <div className="grid cards">
              {recent.map((c) => (
                <CapsuleCard key={c.id} capsule={c} />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  )
}
