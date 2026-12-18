const fmt = (n) => `INR ${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);
  return (
    <div className="card">
      <h2>Summary</h2>
      <p className="total">{fmt(summary.total)} <small>across {summary.count} expense(s)</small></p>
      {summary.byCategory.map((c) => (
        <div key={c.category} className="bar-row">
          <span>{c.category}</span>
          <div className="bar"><div style={{ width: `${(c.total / max) * 100}%` }} /></div>
          <span>{fmt(c.total)}</span>
        </div>
      ))}
    </div>
  );
}
