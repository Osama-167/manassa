export default function StatCard({ icon, label, value, note, tone = 'purple' }) {
  return <article className={`stat-card glass-card tone-${tone}`}>
    <div className="stat-icon">{icon}</div>
    <div><span>{label}</span><h3>{value}</h3>{note && <small>{note}</small>}</div>
  </article>;
}
