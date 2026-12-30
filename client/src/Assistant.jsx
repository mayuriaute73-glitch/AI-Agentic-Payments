import { useState } from 'react';
import { apiFetch } from './api.js';

const EXAMPLES = ['How much did I pay this week?', 'Which bills are waiting and why?',
  'मैंने सबसे ज़्यादा पैसे किसे दिए?'];

export default function Assistant() {
  const [question, setQuestion] = useState('');
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function ask(text) {
    if (busy || !text.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const res = await apiFetch('/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text })
      });
      const data = await res.json();
      if (res.ok) {
        setChat(old => [...old, { question: text, answer: data.answer }]);
        setQuestion('');
      } else setMessage(data.error);
    } catch {
      setMessage('Cannot reach the server.');
    }
    setBusy(false);
  }

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-semibold">Ask about your shop</h2>
      <p className="text-sm text-slate-500">Read only: it cannot approve or pay. Check important figures on the Dashboard.</p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(text => (
          <button key={text} onClick={() => ask(text)} disabled={busy}
            className="rounded-full border px-3 py-1 text-sm">{text}</button>
        ))}
      </div>
      {chat.map((item, i) => (
        <div key={i} className="border-t pt-2">
          <p className="font-semibold">{item.question}</p>
          <p className="whitespace-pre-wrap">{item.answer}</p>
        </div>
      ))}
      <form onSubmit={e => { e.preventDefault(); ask(question); }} className="flex gap-2">
        <input value={question} onChange={e => setQuestion(e.target.value)} maxLength={300}
          placeholder="Type your question" className="min-w-0 flex-1 rounded border px-3 py-2" />
        <button disabled={busy} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
          {busy ? 'Thinking...' : 'Ask'}
        </button>
      </form>
      {message && <p className="text-red-600">{message}</p>}
    </section>
  );
}
