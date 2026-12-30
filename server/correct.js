import { readState, writeState } from './store.js';
import fs from 'fs';
import { z } from 'zod';
import { decide } from './policy.js';
import { audit } from './audit.js';

const clean = v => String(v ?? '').trim().toLowerCase();
const CHANGED = 'Payment details changed: call the saved number';

// Only these can be corrected. UPI, account and supplier are never editable.
const correctionSchema = z.object({
  invoiceNo: z.string().trim().min(1, 'Enter the bill number').max(100),
  amount: z.number({ error: 'Enter the amount' }).positive('Amount must be above 0').max(10_000_000),
  poNo: z.string().trim().max(30)
});

export function addCorrectionRoutes(app, requireOwner) {
  app.post('/api/corrections/:id', requireOwner, (req, res) => {
    const parsed = correctionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

    const db = JSON.parse(readState());
    const item = db.log.find(x => x.id === Number(req.params.id));
    if (!item || item.decision !== 'HOLD')
      return res.status(404).json({ error: 'No held bill with this id' });

    const supplier = db.suppliers.find(s => s.name === item.supplier);
    if (!supplier)
      return res.status(400).json({ error: 'Unknown supplier: reject, add the supplier and upload again' });

    const { invoiceNo, amount, poNo } = parsed.data;
    const sameBill = x => x.supplier === supplier.name && clean(x.invoiceNo) === clean(invoiceNo);
    if (db.payments.some(sameBill))
      return res.status(409).json({ error: 'A bill with this number is already paid' });
    if (db.log.some(x => x.id !== item.id && x.decision === 'HOLD' && sameBill(x)))
      return res.status(409).json({ error: 'A bill with this number is already waiting' });

    const po = db.pos.find(p => p.poNo === poNo && p.supplier === supplier.name);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const paidThisWeek = db.payments.filter(p => p.at > weekAgo).reduce((t, p) => t + p.amount, 0);
    const poPaid = db.payments
      .filter(p => po && p.poNo === po.poNo && p.supplier === po.supplier)
      .reduce((t, p) => t + p.amount, 0);

    // Run the same rules again. The owner has read the bill, so confidence is 1.
    const inv = { invoiceNo, amount, upi: item.billUpi, confidence: 1 };
    const result = decide({ inv, supplier, po, paidThisWeek, poPaid, s: db.settings });
    const reasons = result.decision === 'PAY'
      ? ['Corrected by owner: checks pass, waiting for your approval']
      : result.reasons;
    // A changed payment detail can never be corrected away
    if (item.reasons.includes(CHANGED) && !reasons.includes(CHANGED)) reasons.push(CHANGED);

    const before = { invoiceNo: item.invoiceNo, amount: item.amount, poNo: item.poNo };
    Object.assign(item, { invoiceNo, amount, poNo: po?.poNo, reasons });
    writeState(JSON.stringify(db, null, 2));
    audit('BILL_CORRECTED', { supplier: supplier.name, invoiceNo, amount, before });
    res.json(item); // stays on HOLD: paying still needs Approve
  });
}
