function StatCard({ label, value, tone = 'default' }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <p className="stat-card-label">{label}</p>
      <p className="stat-card-value">{value}</p>
    </article>
  );
}

export default StatCard;
