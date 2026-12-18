import { useEffect, useState } from 'react';

const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: '', amount: '', category: 'Food', date: today(), note: '' };

export default function ExpenseForm({ categories, editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setErrors([]);
    setForm(
      editing
        ? { title: editing.title, amount: editing.amount, category: editing.category, date: editing.date.slice(0, 10), note: editing.note || '' }
        : empty
    );
  }, [editing]);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Client-side validation for fast feedback; the server remains the source of truth.
  const validate = () => {
    const errs = [];
    if (form.title.trim().length < 2) errs.push('Title must be at least 2 characters');
    if (!(Number(form.amount) > 0)) errs.push('Amount must be greater than 0');
    if (!form.date) errs.push('Date is required');
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) return setErrors(errs);
    setSaving(true);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      setForm({ ...empty, date: today() });
      setErrors([]);
    } catch (err) {
      setErrors(err.details ? err.details.map((d) => d.message) : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <label>Title<input name="title" value={form.title} onChange={change} maxLength={100} placeholder="e.g. Groceries" /></label>
      <div className="row">
        <label>Amount (INR)<input name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={change} /></label>
        <label>Date<input name="date" type="date" value={form.date} onChange={change} /></label>
      </div>
      <label>Category
        <select name="category" value={form.category} onChange={change}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note<textarea name="note" rows="2" value={form.note} onChange={change} maxLength={300} /></label>
      {errors.length > 0 && <ul className="errors">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
