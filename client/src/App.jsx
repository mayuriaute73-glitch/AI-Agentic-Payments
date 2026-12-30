import CorrectBill from './CorrectBill.jsx';
import Assistant from './Assistant.jsx';
import SpendChart from './SpendChart.jsx';
import Settings from './Settings.jsx';
import Suppliers from './Suppliers.jsx';
import Summary from './Summary.jsx';
import AuditLog from './AuditLog.jsx';
import { useEffect, useState } from 'react';
import { apiFetch } from './api.js';
import { NavLink, Navigate, Route, Routes } from 'react-router';

const API = '/invoices';

const PAGES = [
  { path: '/', label: 'Dashboard' },
  { path: '/invoices', label: 'Invoices' },
  { path: '/suppliers', label: 'Suppliers & POs' },
  { path: '/rules', label: 'Payment rules' },
  { path: '/audit', label: 'Audit log' },
  { path: '/assistant', label: 'Assistant' },
];

const STYLE = {
  PAY: 'bg-green-100 border-green-500',
  APPROVED: 'bg-green-100 border-green-500',
  HOLD: 'bg-amber-100 border-amber-500',
  BLOCK: 'bg-red-100 border-red-500',
  REJECTED: 'bg-gray-100 border-gray-400',
};

const TITLE = {
  PAY: 'Paid (mock)',
  APPROVED: 'Approved and paid (mock)',
  HOLD: 'STOP: payment paused',
  BLOCK: 'Blocked',
  REJECTED: 'Rejected',
};

export default function App({ onLogout }) {
  const [bills, setBills] = useState([]);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const res = await apiFetch(API);
      const data = await res.json();
      if (!res.ok) {
        setBills([]);
        setMessage(data.error);
      } else setBills(data.reverse());
    } catch {
      setMessage('Cannot reach the server. Is "node index.js" running?');
    }
  }

  // Load history once, when the page opens after login
  useEffect(() => { load(); }, []);

  async function upload() {
    if (!file) return setMessage('Choose a bill first');
    setBusy(true);
    setMessage('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('bill', file);
      const res = await apiFetch(API, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) setMessage(data.error);
      else setResult(data);
      await load();
    } catch {
      setMessage('Upload failed. Check that the server is running.');
    }
    setBusy(false);
  }

  async function act(id, action) {
    setMessage('');
    let url = `${API}/${id}/${action}`;
    if (action === 'approve') {
      const bill = bills.find(b => b.id === id);
      if (!window.confirm(`Did you call the supplier on the SAVED number ${bill?.savedPhone || '(not saved)'} and confirm?`)) return;
      url += '?called=yes';
    }
    try {
      const res = await apiFetch(url, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) setMessage(data.error);
      else setResult(null);
      await load();
    } catch {
      setMessage('Action failed. Check that the server is running.');
    }
  }

  const invoices = (
    <>
        <section className="space-y-3 rounded-xl bg-white p-4 shadow">
          <h2 className="font-semibold">Upload supplier bill</h2>
          <label className="block cursor-pointer rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50 p-6 text-center hover:bg-indigo-100">
            <span className="block text-lg font-semibold text-indigo-700">
              📄 {file ? file.name : 'Click here to choose a bill'}
            </span>
            <span className="block text-sm text-slate-500">
              {file ? 'Click to change the file' : 'JPG, PNG or PDF'}
            </span>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden"
              onChange={e => setFile(e.target.files[0])} />
          </label>
          <button onClick={upload} disabled={busy}
            className="block rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {busy ? 'Checking the bill...' : 'Check bill'}
          </button>
          {result && (
            <div className={`rounded-lg border-l-4 p-3 ${STYLE[result.decision]}`}>
              <p className="font-bold">{TITLE[result.decision]}</p>
              <p>{result.reasons.join(', ')}</p>
            </div>
          )}
          {message && <p className="text-red-600">{message}</p>}
        </section>

        <section className="space-y-3 rounded-xl bg-white p-4 shadow">
          <h2 className="font-semibold">History and approvals</h2>
          {bills.length === 0 && <p>No bills yet.</p>}
          {bills.map((b, i) => (
            <div key={b.id ?? i} className={`rounded-lg border-l-4 p-3 ${STYLE[b.decision]}`}>
              <p className="font-semibold">
                {b.supplier || 'Supplier not recorded'} · {b.invoiceNo}
                {b.amount ? ` · ₹${b.amount.toLocaleString('en-IN')}` : ''}
              </p>
              <p className="text-sm">{TITLE[b.decision]}: {b.reasons.join(', ')}</p>
              
              {b.decision === 'HOLD' && b.billUpi && b.savedUpi &&
                b.billUpi.toLowerCase() !== b.savedUpi.toLowerCase() && (
                <div className="mt-2 rounded bg-white p-2 text-sm">
                  <p>Verified UPI: <b>{b.savedUpi}</b></p>
                  <p className="text-red-600">UPI on this bill: <b>{b.billUpi}</b> (MISMATCH)</p>
                  <p>Call the saved number: <b>{b.savedPhone || 'not saved'}</b></p>
                </div>
              )}

              {b.decision === 'HOLD' && (
                <CorrectBill bill={b} onSaved={() => { setResult(null); load(); }} />
              )}

              {b.decision === 'HOLD' && (
                <div className="mt-2 flex gap-2">
                  <button onClick={() => act(b.id, 'approve')}
                    className="rounded bg-green-600 px-3 py-1 text-white">Approve</button>
                  <button onClick={() => act(b.id, 'reject')}
                    className="rounded bg-red-600 px-3 py-1 text-white">Reject</button>
                </div>
              )}
            </div>
          ))}
        </section>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <aside className="bg-slate-900 p-4 text-white md:min-h-screen md:w-56 md:shrink-0">
        <h1 className="text-xl font-bold">MunshiGuard AI</h1>
        <p className="mb-4 text-xs text-slate-300">Demo data. Mock payments only.</p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {PAGES.map(page => (
            <NavLink key={page.path} to={page.path} end
              className={({ isActive }) =>
                `rounded px-3 py-2 text-sm ${isActive ? 'bg-indigo-600' : 'hover:bg-slate-700'}`}>
              {page.label}
            </NavLink>
          ))}
          <button onClick={onLogout} className="rounded px-3 py-2 text-left text-sm hover:bg-slate-700">
            Log out
          </button>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          <Routes>
            <Route path="/" element={<><Summary bills={bills} /><SpendChart bills={bills} /></>} />
            <Route path="/invoices" element={invoices} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/rules" element={<Settings />} />
            <Route path="/audit" element={<AuditLog />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
