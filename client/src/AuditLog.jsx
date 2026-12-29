import { useState } from 'react';

const AUDIT_API = 'http://localhost:3000/api/audit';
const COLUMNS = ['at', 'action', 'supplier', 'invoiceNo', 'amount', 'decision', 'reasons', 'request'];

// Bill text is untrusted: stop Excel from running it as a formula
function toCell(value) {
  let text = Array.isArray(value) ? value.join('; ') : String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}

function toCsv(entries) {
  const rows = entries.map(entry => COLUMNS.map(column => toCell(entry[column])).join(','));
  return [COLUMNS.join(','), ...rows].join('\r\n');
}

export default function AuditLog({ pin }) {
  const [entries, setEntries] = useState([]);
  const [message, setMessage] = useState('');

  async function load() {
    setMessage('');
    try {
      const res = await fetch(AUDIT_API, { headers: { 'x-owner-pin': pin.trim() } });
      const data = await res.json();
      if (!res.ok) {
        setEntries([]);
        setMessage(data.error);
      } else setEntries(data.reverse());
    } catch {
      setMessage('Cannot load the audit log. Is the server running?');
    }
  }

  function download() {
    // \uFEFF helps Excel show Hindi and Marathi text correctly
    const blob = new Blob(['\uFEFF' + toCsv(entries)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'munshiguard-audit.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-semibold">Audit log</h2>
      <div className="flex gap-2">
        <button onClick={load} className="rounded bg-slate-800 px-3 py-1 text-white">Show log</button>
        <button onClick={download} disabled={entries.length === 0}
          className="rounded border px-3 py-1 disabled:opacity-50">Export CSV</button>
      </div>
      {message && <p className="text-red-600">{message}</p>}
      {entries.map((entry, i) => (
        <p key={i} className="border-t pt-2 text-sm">
          {new Date(entry.at).toLocaleString('en-IN')} · <b>{entry.action}</b>
          {entry.invoiceNo ? ` · ${entry.invoiceNo}` : ''}
          {entry.decision ? ` · ${entry.decision}` : ''}
        </p>
      ))}
    </section>
  );
}