import { useState } from 'react';
import { apiFetch } from './api.js';

const INPUT = 'w-full rounded border bg-white px-2 py-1';

export default function CorrectBill({ bill, onSaved }) {
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');

  function open() {
    setForm({ invoiceNo: bill.invoiceNo || '', amount: bill.amount || '', poNo: bill.poNo || '' });
  }

  async function save(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = await apiFetch(`/corrections/${bill.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: form.amount === '' ? null : Number(form.amount) })
      });
      const data = await res.json();
      if (!res.ok) return setMessage(data.error);
      setForm(null);
      onSaved();
    } catch {
      setMessage('Cannot reach the server.');
    }
  }

  const field = (key, label, type = 'text') => (
    <label className="block text-sm">
      {label}
      <input className={INPUT} type={type} step="any" value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  if (!form) {
    return <button onClick={open} className="mt-2 text-sm underline">Correct bill details</button>;
  }

  return (
    <form onSubmit={save} className="mt-2 space-y-2">
      {field('invoiceNo', 'Bill number')}
      {field('amount', 'Amount (₹)', 'number')}
      {field('poNo', 'PO number')}
      <div className="flex gap-2">
        <button className="rounded bg-slate-800 px-3 py-1 text-sm text-white">Save and recheck</button>
        <button type="button" onClick={() => setForm(null)} className="text-sm underline">Cancel</button>
      </div>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </form>
  );
}
