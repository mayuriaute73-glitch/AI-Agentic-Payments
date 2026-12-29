import { useState } from 'react';

const BASE = 'http://localhost:3000/api';
const EMPTY_SUPPLIER = { name: '', upi: '', phone: '' };
const EMPTY_PO = { poNo: '', supplier: '', amount: '' };
const INPUT = 'w-full rounded border px-2 py-1';
const BUTTON = 'rounded bg-slate-800 px-3 py-1 text-white';

export default function Suppliers({ pin }) {
  const [data, setData] = useState({ suppliers: [], pos: [] });
  const [supplier, setSupplier] = useState(EMPTY_SUPPLIER);
  const [po, setPo] = useState(EMPTY_PO);
  const [message, setMessage] = useState('');

  async function request(path, body) {
    setMessage('');
    try {
      const res = await fetch(BASE + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-owner-pin': pin.trim(), 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      const json = await res.json();
      if (res.ok) return json;
      setMessage(json.error);
    } catch {
      setMessage('Cannot reach the server.');
    }
    return null;
  }

  async function load() {
    const json = await request('/master');
    if (json) setData(json);
  }

  async function addSupplier(e) {
    e.preventDefault();
    if (await request('/suppliers', supplier)) {
      setSupplier(EMPTY_SUPPLIER);
      await load();
    }
  }

  async function addPo(e) {
    e.preventDefault();
    if (await request('/pos', po)) {
      setPo(EMPTY_PO);
      await load();
    }
  }

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-semibold">Suppliers and purchase orders</h2>
      <button onClick={load} className={BUTTON}>Show list</button>
      {message && <p className="text-red-600">{message}</p>}

      {data.suppliers.map(s => (
        <div key={s.name} className="border-t pt-2 text-sm">
          <p className="font-semibold">{s.name}</p>
          <p>{s.upi} · {s.phone || 'No phone saved'}</p>
          {data.pos.filter(p => p.supplier === s.name).map(p => (
            <p key={p.poNo}>{p.poNo}: ₹{p.amount.toLocaleString('en-IN')}</p>
          ))}
        </div>
      ))}

      <form onSubmit={addSupplier} className="space-y-2 border-t pt-3">
        <p className="font-semibold">Add supplier</p>
        <input className={INPUT} placeholder="Name" value={supplier.name}
          onChange={e => setSupplier({ ...supplier, name: e.target.value })} />
        <input className={INPUT} placeholder="UPI ID" value={supplier.upi}
          onChange={e => setSupplier({ ...supplier, upi: e.target.value })} />
        <input className={INPUT} placeholder="Mobile number" value={supplier.phone}
          onChange={e => setSupplier({ ...supplier, phone: e.target.value })} />
        <button className={BUTTON}>Save supplier</button>
      </form>

      <form onSubmit={addPo} className="space-y-2 border-t pt-3">
        <p className="font-semibold">Add purchase order</p>
        <input className={INPUT} placeholder="PO number" value={po.poNo}
          onChange={e => setPo({ ...po, poNo: e.target.value })} />
        <select className={INPUT} value={po.supplier}
          onChange={e => setPo({ ...po, supplier: e.target.value })}>
          <option value="">Choose supplier (click Show list first)</option>
          {data.suppliers.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select>
        <input className={INPUT} type="number" placeholder="Amount" value={po.amount}
          onChange={e => setPo({ ...po, amount: e.target.value })} />
        <button className={BUTTON}>Save PO</button>
      </form>
    </section>
  );
}
