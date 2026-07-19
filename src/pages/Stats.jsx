import { useMemo } from 'react'
import { useVault } from '../context/VaultContext.jsx'
import StatCard from '../components/StatCard.jsx'
import { computeStats, moodMeta } from '../lib/capsule.js'
import { formatDate } from '../lib/dates.js'

export default function Stats() {
  const { capsules } = useVault()
  const stats = useMemo(() => computeStats(capsules), [capsules])

  const moodEntries = Object.entries(stats.moodCounts).sort((a, b) => b[1] - a[1])
  const maxMood = moodEntries.reduce((m, [, n]) => Math.max(m, n), 0) || 1
  const maxTag = stats.topTags.reduce((m, t) => Math.max(m, t.count), 0) || 1

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">📊 Insights</h1>
          <p className="page-sub">Patterns across your messages through time.</p>
        </div>
      </div>

      {capsules.length === 0 ? (
        <div className="empty">
          <div className="big">📈</div>
          <h3>No data yet</h3>
          <p>Create some capsules to see your insights.</p>
        </div>
      ) : (
        <>
          <div className="grid cols-3" style={{ marginBottom: 28 }}>
            <StatCard label="Total capsules" value={stats.total} accent />
            <StatCard label="Sealed" value={stats.locked} />
            <StatCard label="Opened" value={stats.opened} />
          </div>

          {stats.nextUnlock && (
            <div className="banner" style={{ marginBottom: 28 }}>
              ⏳ Your next capsule unlocks on <strong>{formatDate(stats.nextUnlock)}</strong>.
            </div>
          )}

          <div className="grid cols-2">
            <div className="card">
              <h2 style={{ marginTop: 0 }}>😌 Moods</h2>
              {moodEntries.map(([key, n]) => {
                const m = moodMeta(key)
                return (
                  <div key={key} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span>{m.emoji} {m.label}</span>
                      <span className="mono">{n}</span>
                    </div>
                    <div className="bar"><span style={{ width: `${(n / maxMood) * 100}%` }} /></div>
                  </div>
                )
              })}
            </div>

            <div className="card">
              <h2 style={{ marginTop: 0 }}>🏷️ Top tags</h2>
              {stats.topTags.length === 0 ? (
                <p className="page-sub">No tags yet. Add tags when creating capsules.</p>
              ) : (
                stats.topTags.map((t) => (
                  <div key={t.tag} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span>#{t.tag}</span>
                      <span className="mono">{t.count}</span>
                    </div>
                    <div className="bar"><span style={{ width: `${(t.count / maxTag) * 100}%` }} /></div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
