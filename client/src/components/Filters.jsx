export default function Filters({ categories, filters, onChange }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  return (
    <div className="card filters">
      <select name="category" value={filters.category} onChange={set} aria-label="Filter by category">
        <option value="">All categories</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input type="date" name="from" value={filters.from} onChange={set} aria-label="From date" />
      <input type="date" name="to" value={filters.to} onChange={set} aria-label="To date" />
      <button className="secondary" onClick={() => onChange({ category: '', from: '', to: '' })}>Clear</button>
    </div>
  );
}
