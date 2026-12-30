import { readState, writeState } from './store.js';
import fs from 'fs';
import { z } from 'zod';
import { audit } from './audit.js';

const read = () => JSON.parse(readState());
const save = db => writeState(JSON.stringify(db, null, 2));
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

const supplierSchema = z.object({
  name: z.string().trim().min(2, 'Enter the supplier name').max(60),
  upi: z.string().trim().regex(/^[\w.-]{2,}@[a-zA-Z]{2,}$/, 'Enter a valid UPI ID'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number')
});

const poSchema = z.object({
  poNo: z.string().trim().min(1, 'Enter the PO number').max(30),
  supplier: z.string().min(1, 'Choose a supplier'),
  amount: z.coerce.number().positive('Enter an amount above 0').max(10_000_000)
});

export function addMasterRoutes(app, requireOwner) {
  app.get('/api/master', requireOwner, (req, res) => {
    const { suppliers, pos } = read();
    res.json({ suppliers, pos });
  });

  app.post('/api/suppliers', requireOwner, (req, res) => {
    const parsed = supplierSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

    const db = read();
    // Saved payment details are never overwritten from this form
    if (db.suppliers.some(s => same(s.name, parsed.data.name)))
      return res.status(409).json({ error: 'Supplier already exists' });
    if (db.suppliers.some(s => same(s.upi, parsed.data.upi)))
      return res.status(409).json({ error: 'This UPI ID belongs to another supplier' });

    db.suppliers.push(parsed.data);
    save(db);
    audit('SUPPLIER_ADDED', { supplier: parsed.data.name });
    res.status(201).json(parsed.data);
  });

  app.post('/api/pos', requireOwner, (req, res) => {
    const parsed = poSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

    const db = read();
    if (!db.suppliers.some(s => s.name === parsed.data.supplier))
      return res.status(400).json({ error: 'Unknown supplier' });
    if (db.pos.some(p => same(p.poNo, parsed.data.poNo)))
      return res.status(409).json({ error: 'PO number already exists' });

    db.pos.push(parsed.data);
    save(db);
    audit('PO_ADDED', { supplier: parsed.data.supplier, amount: parsed.data.amount });
    res.status(201).json(parsed.data);
  });
}
