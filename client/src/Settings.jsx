import { useState } from 'react';

const API = 'http://localhost:3000/api/settings';
const FIELDS = [
  { key: 'autoPayLimit', label: 'Auto-pay bills up to (₹)' },
  { key: 'weeklyCap', label: 'Weekly payment limit (₹)' },
  { key: 'cashReserve', label: 'Minimum cash to keep (₹)' },
  { key: 'cashBalance', label: 'Current cash, demo value (₹)' },
];

export default function Settings({ pin }) {
  const [values, setValues] = useState(null);
  const [message, setMessage] = useState('');

  async function request(body) {
    setMessage('');
    try {
      const res = await fetch(API, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-owner-pin': pin.trim(), 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await res.json();
      if (res.ok) {
        setValues(data);
        if (body) setMessage('Settings saved');
      } else setMessage(data.error);
    } catch {
      setMessage('Cannot reach the server.');
    }
  }

  function save(e) {
    e.preventDefault();
    const body = {};
    // An empty box is sent as null so the server rejects it instead of saving 0
    FIELDS.forEach(({ key }) => {
      const value = values[key] ?? '';
      body[key] = value === '' ? null : Number(value);
    });
    request(body);
  }

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-semibold">Payment rules</h2>
      <button onClick={() => request()} className="rounded bg-slate-800 px-3 py-1 text-white">
        Show rules
      </button>
      {values && (
        <form onSubmit={save} className="space-y-2">
          {FIELDS.map(({ key, label }) => (
            <label key={key} className="block text-sm">
              {label}
              <input type="number" min="0" value={values[key] ?? ''}
                onChange={e => setValues({ ...values, [key]: e.target.value })}
                className="w-full rounded border px-2 py-1" />
            </label>
          ))}
          <button className="rounded bg-slate-800 px-3 py-1 text-white">Save rules</button>
        </form>
      )}
      {message && <p className="text-sm font-semibold">{message}</p>}
    </section>
  );
}
