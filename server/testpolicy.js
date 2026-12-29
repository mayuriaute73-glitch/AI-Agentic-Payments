import { decide } from './policy.js';

const inv = { invoiceNo: 'ST-101', amount: 8450, upi: 'sharma@okaxis', confidence: 0.98 };
const base = {
  inv,
  supplier: { upi: 'sharma@okaxis' },
  po: { amount: 9000 },
  duplicate: false,
  paidThisWeek: 0,
  s: { minConfidence: 0.8, weeklyCap: 50000, cashBalance: 100000, cashReserve: 20000 }
};

console.log('Clean:', decide(base));
console.log('Changed UPI:', decide({ ...base, inv: { ...inv, upi: 'sharma.pay@okaxis' } }));
console.log('Duplicate:', decide({ ...base, duplicate: true }));
console.log('PO already used:', decide({ ...base, poPaid: 8450 }));
console.log('Already held:', decide({ ...base, pending: true }));