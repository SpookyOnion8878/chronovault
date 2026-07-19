import { useMemo, useState } from 'react'
import { useVault } from '../context/VaultContext.jsx'
import CapsuleCard from '../components/CapsuleCard.jsx'
import { sorters } from '../lib/capsule.js'
import { isUnlocked } from '../lib/dates.js'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'sealed', label: '🔒 Sealed' },
  { key: 'unlocked', label: '🔓 Unlocked' },
]

export default function Timeline() {
  const { capsules } = useVault()
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    let list = [...capsules]
    if (filter === 'sealed') list = list.filter((c) => !isUnlocked(c.unlockAt))
    if (filter === 'unlocked') list = list.filter((c) => isUnlocked(c.unlockAt))
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          (c.tags || []).some((t) => t.includes(q)),
      )
    }
    return list.sort(sorters[sort] || sorters.newest)
  }, [capsules, filter, sort, query])

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">🗓️ Timeline</h1>
          <p className="page-sub">Every capsule you have ever sealed.</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="pill-row">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`btn${filter === f.key ? ' primary' : ' ghost'}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="spacer" />
        <input
          placeholder="Search title or tag…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ minWidth: 200 }}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="unlockSoon">Unlocks soonest</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <div className="big">🔍</div>
          <h3>No capsules match</h3>
          <p>Try a different filter or search term.</p>
        </div>
      ) : (
        <div className="grid cards">
          {visible.map((c) => (
            <CapsuleCard key={c.id} capsule={c} />
          ))}
        </div>
      )}
    </>
  )
}
