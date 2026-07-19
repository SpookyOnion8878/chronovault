import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="empty" style={{ marginTop: 60 }}>
      <div className="big">🧭</div>
      <h1 style={{ fontSize: 48, margin: '0 0 8px' }}>404</h1>
      <h3>This moment does not exist</h3>
      <p>The page you are looking for is lost in time.</p>
      <Link to="/" className="btn primary" style={{ marginTop: 12 }}>Return to Dashboard</Link>
    </div>
  )
}
