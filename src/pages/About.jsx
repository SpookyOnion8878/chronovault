import { Link } from 'react-router-dom'

export default function About() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">ℹ️ About ChronoVault</h1>
          <p className="page-sub">Messages to your future self, sealed until their time comes.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>What is this?</h2>
        <p>
          ChronoVault is a personal digital time capsule. You write a message today, choose a future
          unlock date, and optionally encrypt it with a passphrase. Until that date arrives, the
          capsule stays sealed — a small act of trust between you and your future self.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>How it works</h2>
        <ul style={{ lineHeight: 1.9 }}>
          <li>✍️ <strong>Write</strong> a letter, prediction, goal, or promise.</li>
          <li>⏳ <strong>Seal</strong> it with an unlock date (a week, a year, five years away).</li>
          <li>🔐 <strong>Encrypt</strong> it with AES-GCM so the words are unreadable until you open it.</li>
          <li>🔓 <strong>Open</strong> it when the countdown reaches zero and reflect on how you have changed.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>Privacy</h2>
        <p>
          Everything lives in your browser via <span className="mono">localStorage</span>. There is no
          server, no account, and no tracking. Encryption uses the native Web Crypto API
          (PBKDF2 + AES-256-GCM). Use <Link to="/settings">Settings → Export</Link> to back up your vault.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Tech stack</h2>
        <div className="pill-row">
          <span className="tag">React 18</span>
          <span className="tag">Vite</span>
          <span className="tag">React Router</span>
          <span className="tag">Web Crypto API</span>
          <span className="tag">Vitest</span>
        </div>
      </div>
    </>
  )
}
