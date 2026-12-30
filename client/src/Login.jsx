import { useEffect, useState } from 'react';
import { apiFetch } from './api.js';

const INPUT = 'w-full rounded border px-3 py-2';

export default function Login({ onLogin }) {
  const [registered, setRegistered] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch('/auth/status')
      .then(res => res.json())
      .then(data => setRegistered(data.registered))
      .catch(() => setMessage('Cannot reach the server. Is "node index.js" running?'));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const res = await apiFetch(registered ? '/auth/login' : '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        sessionStorage.setItem('token', data.token);
        onLogin();
        return;
      }
      setMessage(data.error);
    } catch {
      setMessage('Cannot reach the server.');
    }
    setBusy(false);
  }

  const field = (key, type, placeholder) => (
    <input className={INPUT} type={type} placeholder={placeholder} value={form[key]} required
      onChange={e => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 text-slate-800">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">MunshiGuard AI</h1>
        <p className="text-sm">
          {registered === false ? 'Create the owner account' : 'Log in to your shop'}
        </p>
        {registered === false && field('name', 'text', 'Your name')}
        {field('email', 'email', 'Email')}
        {field('password', 'password', 'Password')}
        <button disabled={busy || registered === null}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
          {registered === false ? 'Register' : 'Log in'}
        </button>
        {message && <p className="text-red-600">{message}</p>}
      </form>
    </div>
  );
}
