import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useVault } from '../context/VaultContext.jsx'
import { MOODS, buildCapsule, parseTags } from '../lib/capsule.js'
import { encryptText } from '../lib/crypto.js'
import { makeId } from '../lib/storage.js'
import { isoInDays, formatDate } from '../lib/dates.js'
import { processImageFile } from '../lib/image.js'

const PRESETS = [
  { label: '1 week', days: 7 },
  { label: '1 month', days: 30 },
  { label: '6 months', days: 182 },
  { label: '1 year', days: 365 },
  { label: '5 years', days: 365 * 5 },
]

export default function CreateCapsule() {
  const navigate = useNavigate()
  const { addCapsule } = useVault()

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [mood, setMood] = useState('reflective')
  const [tags, setTags] = useState('')
  const [unlockAt, setUnlockAt] = useState(isoInDays(30))
  const [encrypt, setEncrypt] = useState(true)
  const [passphrase, setPassphrase] = useState('')
  const [passphrase2, setPassphrase2] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const applyPreset = (days) => setUnlockAt(isoInDays(days))

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setPhotoBusy(true)
    try {
      const dataURL = await processImageFile(file)
      setPhoto(dataURL)
    } catch (err) {
      setError(err.message || 'Could not process the image.')
    } finally {
      setPhotoBusy(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!message.trim()) {
      setError('Please write a message for your future self.')
      return
    }
    const unlockMs = Date.parse(unlockAt)
    if (Number.isNaN(unlockMs)) {
      setError('Please choose a valid unlock date.')
      return
    }
    if (encrypt) {
      if (passphrase.length < 4) {
        setError('Passphrase must be at least 4 characters.')
        return
      }
      if (passphrase !== passphrase2) {
        setError('Passphrases do not match.')
        return
      }
    }

    setBusy(true)
    try {
      // Bundle the message and optional photo into one payload, then seal it.
      const payload = JSON.stringify({ v: 1, message, photo: photo || null })
      let sealed
      if (encrypt) {
        sealed = await encryptText(payload, passphrase)
      } else {
        sealed = { plaintext: payload }
      }
      const capsule = buildCapsule({
        id: makeId(),
        title,
        unlockAt: new Date(unlockMs).toISOString(),
        mood,
        tags: parseTags(tags),
        sealed,
        encrypted: encrypt,
        hasPhoto: Boolean(photo),
      })
      addCapsule(capsule)
      navigate(`/capsule/${capsule.id}`)
    } catch (err) {
      setError(err.message || 'Something went wrong while sealing the capsule.')
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">✍️ New Capsule</h1>
          <p className="page-sub">Write something now that your future self will read on the unlock date.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          Title
          <span className="hint">A short name for this capsule.</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. A note before the big move"
            maxLength={120}
          />
        </label>

        <label className="field">
          Message to the future
          <span className="hint">This is what gets sealed. Be honest — no one reads it until unlock day.</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Dear future me..."
          />
        </label>

        <div className="field">
          Mood
          <div className="mood-picker">
            {MOODS.map((m) => (
              <button
                type="button"
                key={m.key}
                className={`mood-chip${mood === m.key ? ' selected' : ''}`}
                onClick={() => setMood(m.key)}
              >
                <span>{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          Tags
          <span className="hint">Comma separated. e.g. goals, health, career</span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="goals, reflection" />
        </label>

        <div className="field">
          Photo (optional)
          <span className="hint">Attach a photo to this moment. It gets encrypted with your message.</span>
          {photo ? (
            <div className="card" style={{ padding: 12 }}>
              <img
                src={photo}
                alt="capsule attachment preview"
                style={{ maxWidth: '100%', borderRadius: 10, display: 'block' }}
              />
              <button
                type="button"
                className="btn danger"
                style={{ marginTop: 10 }}
                onClick={() => setPhoto(null)}
              >
                Remove photo
              </button>
            </div>
          ) : (
            <label className="btn" style={{ width: 'fit-content' }}>
              {photoBusy ? 'Processing…' : '📷 Choose image'}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                disabled={photoBusy}
                style={{ display: 'none' }}
              />
            </label>
          )}
        </div>

        <div className="field">
          Unlock date
          <span className="hint">Choose when this capsule becomes readable: {formatDate(unlockAt)}</span>
          <input
            type="datetime-local"
            value={unlockAt}
            onChange={(e) => setUnlockAt(e.target.value)}
          />
          <div className="pill-row" style={{ marginTop: 8 }}>
            {PRESETS.map((p) => (
              <button type="button" key={p.label} className="btn ghost" onClick={() => applyPreset(p.days)}>
                +{p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <input
            type="checkbox"
            checked={encrypt}
            onChange={(e) => setEncrypt(e.target.checked)}
            style={{ width: 18, height: 18 }}
          />
          Encrypt this capsule with a passphrase
        </label>

        {encrypt && (
          <div className="grid cols-2">
            <label className="field">
              Passphrase
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Something you'll remember"
              />
            </label>
            <label className="field">
              Confirm passphrase
              <input
                type="password"
                value={passphrase2}
                onChange={(e) => setPassphrase2(e.target.value)}
                placeholder="Repeat it"
              />
            </label>
          </div>
        )}

        {encrypt && (
          <div className="banner">
            🔐 If you forget this passphrase, the capsule is <strong>permanently unreadable</strong>. That is by design.
          </div>
        )}

        <div className="btn-row">
          <button type="submit" className="btn primary" disabled={busy}>
            {busy ? 'Sealing…' : '🔒 Seal capsule'}
          </button>
          <button type="button" className="btn ghost" onClick={() => navigate('/')} disabled={busy}>
            Cancel
          </button>
        </div>
      </form>
    </>
  )
}
