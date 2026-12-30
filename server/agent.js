import { readState, writeState } from './store.js';
import fs from 'fs';
import { extract } from './extract.js';
import { decide } from './policy.js';
import { parseInvoice } from './validate.js';
import { audit } from './audit.js';

const clean = v => String(v ?? '').trim().toLowerCase();

export async function run(file) {
  const inv = parseInvoice(await extract(file));
  // Read after the AI call so we always have the latest data
  const db = JSON.parse(readState());

  const supplier = db.suppliers.find(x => clean(x.name) === clean(inv.vendorName));
  const po = db.pos.find(p => p.poNo === inv.poNo && p.supplier === supplier?.name);
  const duplicate = db.payments.some(p =>
    p.supplier === supplier?.name && clean(p.invoiceNo) === clean(inv.invoiceNo));
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const paidThisWeek = db.payments.filter(p => p.at > weekAgo).reduce((t, p) => t + p.amount, 0);
  const poPaid = db.payments
    .filter(p => po && p.poNo === po.poNo && p.supplier === po.supplier)
    .reduce((t, p) => t + p.amount, 0);
  const pending = Boolean(supplier && inv.invoiceNo) && db.log.some(x =>
    x.decision === 'HOLD' && x.supplier === supplier.name &&
    clean(x.invoiceNo) === clean(inv.invoiceNo));

  const result = decide({ inv, supplier, po, duplicate, pending, paidThisWeek, poPaid, s: db.settings });

  if (result.decision === 'PAY') {
    db.payments.push({ supplier: supplier.name, invoiceNo: inv.invoiceNo, amount: inv.amount,
      poNo: po.poNo, payee: supplier.upi, ref: 'MOCK-' + Date.now(), at: Date.now() });
    db.settings.cashBalance -= inv.amount;
  }
  db.log.push({ id: Date.now(), supplier: supplier?.name, invoiceNo: inv.invoiceNo,
    amount: inv.amount, poNo: po?.poNo, billUpi: inv.upi, savedUpi: supplier?.upi,
    savedPhone: supplier?.phone, ...result });
  writeState(JSON.stringify(db, null, 2));
  audit('BILL_CHECKED', { supplier: supplier?.name, invoiceNo: inv.invoiceNo,
    amount: inv.amount, ...result });
  return result;
}
