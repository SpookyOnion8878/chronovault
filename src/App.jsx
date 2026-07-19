import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CreateCapsule from './pages/CreateCapsule.jsx'
import Timeline from './pages/Timeline.jsx'
import CapsuleDetail from './pages/CapsuleDetail.jsx'
import Stats from './pages/Stats.jsx'
import Settings from './pages/Settings.jsx'
import About from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreateCapsule />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/capsule/:id" element={<CapsuleDetail />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}
