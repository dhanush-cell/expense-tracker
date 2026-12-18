const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export default function ExpenseList({ expenses, loading, meta, onPage, onEdit, onDelete }) {
  if (loading) return <div className="card">Loading...</div>;
  if (!expenses.length) return <div className="card empty">No expenses found.</div>;
  return (
    <div className="card">
      <h2>Expenses</h2>
      <table>
        <thead><tr><th>Date</th><th>Title</th><th>Category</th><th className="num">Amount</th><th /></tr></thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e._id}>
              <td>{fmtDate(e.date)}</td>
              <td>{e.title}{e.note && <div className="note">{e.note}</div>}</td>
              <td><span className="tag">{e.category}</span></td>
              <td className="num">INR {e.amount.toLocaleString('en-IN')}</td>
              <td className="actions">
                <button className="link" onClick={() => onEdit(e)}>Edit</button>
                <button className="link danger" onClick={() => onDelete(e)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {meta.pages > 1 && (
        <div className="pager">
          <button className="secondary" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Prev</button>
          <span>Page {meta.page} of {meta.pages}</span>
          <button className="secondary" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
