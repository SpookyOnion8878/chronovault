import { useRef, useState } from 'react'
import { useVault } from '../context/VaultContext.jsx'
import { exportData, importData } from '../lib/storage.js'

export default function Settings() {
  const { settings, updateSettings, refresh, capsules } = useVault()
  const [message, setMessage] = useState(null)
  const fileRef = useRef(null)

  function handleExport() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chronovault-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage({ type: 'success', text: 'Backup downloaded.' })
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const { imported } = importData(String(reader.result))
        refresh()
        setMessage({ type: 'success', text: `Imported ${imported} new capsule(s).` })
      } catch (err) {
        setMessage({ type: 'error', text: err.message || 'Import failed.' })
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">⚙️ Settings</h1>
          <p className="page-sub">Personalize ChronoVault and manage your data.</p>
        </div>
      </div>

      {message && <div className={`banner ${message.type}`}>{message.text}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>Profile</h2>
        <label className="field" style={{ maxWidth: 360 }}>
          Display name
          <input
            value={settings.displayName}
            onChange={(e) => updateSettings({ displayName: e.target.value })}
          />
        </label>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>Appearance</h2>
        <label className="field" style={{ maxWidth: 360 }}>
          Theme
          <select
            value={settings.theme}
            onChange={(e) => updateSettings({ theme: e.target.value })}
          >
            <option value="dark">🌙 Dark</option>
            <option value="light">☀️ Light</option>
          </select>
        </label>
        <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
          <input
            type="checkbox"
            checked={settings.reduceMotion}
            onChange={(e) => updateSettings({ reduceMotion: e.target.checked })}
            style={{ width: 18, height: 18 }}
          />
          Reduce motion (disable pulse animation)
        </label>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Data</h2>
        <p className="page-sub">
          You have {capsules.length} capsule(s). Everything is stored locally in your browser.
          Back it up regularly.
        </p>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button className="btn primary" onClick={handleExport}>⬇️ Export backup (JSON)</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>⬆️ Import backup</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            style={{ display: 'none' }}
          />
        </div>
      </div>
    </>
  )
}
