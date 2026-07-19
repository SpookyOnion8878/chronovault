import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/create', label: 'New Capsule', icon: '✍️' },
  { to: '/timeline', label: 'Timeline', icon: '🗓️' },
  { to: '/stats', label: 'Insights', icon: '📊' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
  { to: '/about', label: 'About', icon: 'ℹ️' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo">⧗</span>
        <span>
          Chrono<span className="grad-text">Vault</span>
        </span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="icon">{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div>ChronoVault v1.0</div>
        <div>Messages to your future self.</div>
      </div>
    </aside>
  )
}
