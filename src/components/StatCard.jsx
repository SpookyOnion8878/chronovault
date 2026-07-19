export default function StatCard({ label, value, accent = false }) {
  return (
    <div className={`card stat${accent ? ' accent' : ''}`}>
      <span className="num">{value}</span>
      <span className="label">{label}</span>
    </div>
  )
}
