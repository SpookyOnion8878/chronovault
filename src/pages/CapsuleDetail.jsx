import { useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useVault } from '../context/VaultContext.jsx'
import Countdown from '../components/Countdown.jsx'
import { isUnlocked, formatDate } from '../lib/dates.js'
import { moodMeta, parsePayload } from '../lib/capsule.js'
import { decryptText } from '../lib/crypto.js'
import {
  notificationPermission,
  requestNotificationPermission,
} from '../lib/notify.js'

export default function CapsuleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { capsules, updateCapsule, removeCapsule } = useVault()

  const capsule = useMemo(() => capsules.find((c) => c.id === id), [capsules, id])

  const [passphrase, setPassphrase] = useState('')
  const [revealed, setRevealed] = useState(null)
  const [revealedPhoto, setRevealedPhoto] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [notifPerm, setNotifPerm] = useState(notificationPermission())
  const [notifMsg, setNotifMsg] = useState('')

  async function handleEnableReminder() {
    setNotifMsg('')
    let perm = notificationPermission()
    if (perm === 'default') {
      perm = await requestNotificationPermission()
      setNotifPerm(perm)
    }
    if (perm === 'granted') {
      updateCapsule(capsule.id, { notify: true })
      setNotifMsg('You will be notified here when this capsule unlocks.')
    } else if (perm === 'denied') {
      setNotifMsg('Notifications are blocked. Enable them in your browser settings to use reminders.')
    }
  }

  function handleDisableReminder() {
    updateCapsule(capsule.id, { notify: false })
    setNotifMsg('Reminder turned off.')
  }

  if (!capsule) {
    return (
      <div className="empty">
        <div className="big">🫥</div>
        <h3>Capsule not found</h3>
        <p>It may have been deleted.</p>
        <Link to="/timeline" className="btn primary" style={{ marginTop: 12 }}>Back to timeline</Link>
      </div>
    )
  }

  const open = isUnlocked(capsule.unlockAt)
  const mood = moodMeta(capsule.mood)

  async function handleReveal(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      let raw
      if (capsule.encrypted) {
        raw = await decryptText(capsule.sealed, passphrase)
      } else {
        raw = capsule.sealed.plaintext
      }
      const { message, photo } = parsePayload(raw)
      setRevealed(message)
      setRevealedPhoto(photo)
      if (!capsule.opened) {
        updateCapsule(capsule.id, { opened: true, openedAt: new Date().toISOString() })
      }
    } catch (err) {
      setError(err.message || 'Could not open the capsule.')
    } finally {
      setBusy(false)
    }
  }

  function handleDelete() {
    removeCapsule(capsule.id)
    navigate('/timeline')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <Link to="/timeline" className="btn ghost" style={{ marginBottom: 12 }}>← Back</Link>
          <h1 className="page-title">
            <span style={{ marginRight: 10 }}>{mood.emoji}</span>
            {capsule.title}
          </h1>
          <p className="page-sub">{mood.label} · sealed {formatDate(capsule.createdAt)}</p>
        </div>
        <span className={`status ${open ? 'unlocked' : 'locked'}`}>
          {open ? '🔓 Unlocked' : '🔒 Sealed'}
        </span>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid cols-2">
          <div>
            <div className="stat">
              <span className="label">Sealed on</span>
              <strong>{formatDate(capsule.createdAt)}</strong>
            </div>
          </div>
          <div>
            <div className="stat">
              <span className="label">Unlocks on</span>
              <strong>{formatDate(capsule.unlockAt)}</strong>
            </div>
          </div>
        </div>

        {capsule.tags?.length > 0 && (
          <div className="tags" style={{ marginTop: 14 }}>
            {capsule.tags.map((t) => (
              <span key={t} className="tag">#{t}</span>
            ))}
          </div>
        )}
      </div>

      {!open ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
          <h2>This capsule is still sealed</h2>
          <p className="page-sub">It will unlock in:</p>
          <div style={{ fontSize: 26, margin: '10px 0 4px' }}>
            <Countdown unlockAt={capsule.unlockAt} />
          </div>
          <p className="page-sub">Come back on {formatDate(capsule.unlockAt)}.</p>

          <div style={{ marginTop: 20 }}>
            {notifPerm === 'unsupported' ? (
              <p className="page-sub">Your browser does not support notifications.</p>
            ) : capsule.notify ? (
              <button className="btn" onClick={handleDisableReminder}>🔔 Reminder on — tap to turn off</button>
            ) : (
              <button className="btn primary" onClick={handleEnableReminder}>
                🔔 Remind me when it unlocks
              </button>
            )}
            {notifMsg && <p className="page-sub" style={{ marginTop: 10 }}>{notifMsg}</p>}
            <p className="page-sub" style={{ marginTop: 6, fontSize: 12 }}>
              Reminders fire while ChronoVault is open in your browser.
            </p>
          </div>
        </div>
      ) : revealed !== null ? (
        <div className="card">
          <h2>💌 Your message</h2>
          <div className="reveal">{revealed}</div>
          {revealedPhoto && (
            <img
              src={revealedPhoto}
              alt="capsule attachment"
              style={{ maxWidth: '100%', borderRadius: 12, marginTop: 14, display: 'block' }}
            />
          )}
          {capsule.opened && (
            <p className="page-sub" style={{ marginTop: 12 }}>
              First opened {formatDate(capsule.openedAt)}.
            </p>
          )}
        </div>
      ) : (
        <div className="card">
          <h2>🔓 Ready to open</h2>
          {capsule.encrypted ? (
            <>
              <p className="page-sub">Enter the passphrase you set when sealing this capsule.</p>
              {error && <div className="banner error" style={{ marginTop: 12 }}>{error}</div>}
              <form onSubmit={handleReveal} style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Passphrase"
                  style={{ flex: 1, minWidth: 200 }}
                  autoFocus
                />
                <button type="submit" className="btn primary" disabled={busy}>
                  {busy ? 'Opening…' : 'Open capsule'}
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="page-sub">This capsule is not encrypted. Open it whenever you are ready.</p>
              <button className="btn primary" style={{ marginTop: 14 }} onClick={handleReveal} disabled={busy}>
                💌 Reveal message
              </button>
            </>
          )}
        </div>
      )}

      <hr className="sep" />

      <div className="btn-row">
        {!confirmDelete ? (
          <button className="btn danger" onClick={() => setConfirmDelete(true)}>🗑️ Delete capsule</button>
        ) : (
          <>
            <span style={{ alignSelf: 'center' }}>Are you sure? This cannot be undone.</span>
            <button className="btn danger" onClick={handleDelete}>Yes, delete</button>
            <button className="btn ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </>
        )}
      </div>
    </>
  )
}
