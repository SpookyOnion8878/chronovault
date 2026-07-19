import { Link } from 'react-router-dom'
import Countdown from './Countdown.jsx'
import { isUnlocked, formatDate } from '../lib/dates.js'
import { moodMeta } from '../lib/capsule.js'

export default function CapsuleCard({ capsule }) {
  const open = isUnlocked(capsule.unlockAt)
  const mood = moodMeta(capsule.mood)

  return (
    <Link to={`/capsule/${capsule.id}`} className={`card capsule${open ? '' : ' pulse'}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mood" title={mood.label}>{mood.emoji}</span>
        <span className={`status ${open ? 'unlocked' : 'locked'}`}>
          {open ? '🔓 Unlocked' : '🔒 Sealed'}
        </span>
      </div>

      <div className="title">{capsule.title}</div>

      <div className="meta">
        <span>📮 Sealed {formatDate(capsule.createdAt)}</span>
        <span>⏳ Opens {formatDate(capsule.unlockAt)}</span>
      </div>

      {!open && (
        <div>
          <Countdown unlockAt={capsule.unlockAt} />
        </div>
      )}

      {capsule.tags?.length > 0 && (
        <div className="tags">
          {capsule.tags.map((t) => (
            <span key={t} className="tag">#{t}</span>
          ))}
        </div>
      )}

      {capsule.encrypted && (
        <div className="meta"><span>🔐 Encrypted (passphrase required)</span></div>
      )}
      {capsule.hasPhoto && (
        <div className="meta"><span>📷 Photo attached</span></div>
      )}
    </Link>
  )
}
