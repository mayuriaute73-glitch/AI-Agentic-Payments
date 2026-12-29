import { z } from 'zod';

// Accepts 8450, "8450" or "8,450.50". Anything else is rejected.
const toNumber = v =>
  typeof v === 'string' && /^\d[\d,]*(\.\d+)?$/.test(v.trim())
    ? Number(v.replaceAll(',', ''))
    : v;

// A field that fails validation becomes null instead of crashing the app
const text = z.string().trim().min(1).max(100).nullable().catch(null);
const amount = z.preprocess(toNumber, z.number().positive().max(10_000_000)).nullable().catch(null);
const confidence = z.number().min(0).max(1).catch(0);

const invoiceSchema = z.object({
  vendorName: text,
  invoiceNo: text,
  amount,
  dueDate: text,
  poNo: text,
  upi: text,
  account: text,
  ifsc: text,
  confidence
});

export const parseInvoice = data => invoiceSchema.parse(data);