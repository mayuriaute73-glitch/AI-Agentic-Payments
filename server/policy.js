const clean = v => String(v ?? '').trim().toLowerCase();

export function decide({ inv, supplier, po, duplicate, pending, paidThisWeek, poPaid = 0, s }) {
  if (duplicate) return { decision: 'BLOCK', reasons: ['Invoice already submitted'] };
  if (pending) return { decision: 'BLOCK', reasons: ['Same bill is already waiting for approval'] };
  const reasons = [];
  if (!supplier) reasons.push('Unknown supplier');
  if (!inv.invoiceNo || !(inv.amount > 0) || !(inv.confidence >= s.minConfidence))
    reasons.push('Bill not read reliably');
  if (!po) reasons.push('No matching PO');
  else if (poPaid + inv.amount > po.amount) reasons.push('Total payments would exceed the PO amount');
  if (supplier && ['upi', 'account', 'ifsc'].some(k => inv[k] && clean(inv[k]) !== clean(supplier[k])))
    reasons.push('Payment details changed: call the saved number');
    if (inv.amount > (s.autoPayLimit ?? Infinity)) reasons.push('Above your auto-pay limit');
  if (paidThisWeek + inv.amount > s.weeklyCap) reasons.push('Weekly limit exceeded');
  if (s.cashBalance - inv.amount < s.cashReserve) reasons.push('Cash reserve too low');

  return reasons.length
    ? { decision: 'HOLD', reasons }
    : { decision: 'PAY', reasons: ['All checks passed'] };
}