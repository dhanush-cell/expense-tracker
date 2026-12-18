import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Filters from './components/Filters';
import Summary from './components/Summary';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, sum] = await Promise.all([api.list({ ...filters, page, limit: 10 }), api.summary(filters)]);
      setExpenses(list.data);
      setMeta(list.meta);
      setSummary(sum.data);
      // If the last item on a page was deleted, step back one page.
      if (list.data.length === 0 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { api.categories().then((r) => setCategories(r.data)).catch((e) => setError(e.message)); }, []);
  useEffect(() => { load(); }, [load]);

  const changeFilters = (f) => { setFilters(f); setPage(1); };

  const save = async (data) => {
    if (editing) await api.update(editing._id, data);
    else await api.create(data);
    setEditing(null);
    await load();
  };

  const remove = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.remove(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <h1>💸 Expense Tracker</h1>
      {error && <div className="banner">{error}</div>}
      <div className="layout">
        <aside>
          <ExpenseForm categories={categories} editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
          <Summary summary={summary} />
        </aside>
        <section>
          <Filters categories={categories} filters={filters} onChange={changeFilters} />
          <ExpenseList expenses={expenses} loading={loading} meta={meta} onPage={setPage} onEdit={setEditing} onDelete={remove} />
        </section>
      </div>
    </main>
  );
}
