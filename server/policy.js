const clean = v => String(v ?? '').trim().toLowerCase();

export function decide({ inv, supplier, po, duplicate, paidThisWeek, s }) {
  if (duplicate) return { decision: 'BLOCK', reasons: ['Invoice already submitted'] };

  const reasons = [];
  if (!supplier) reasons.push('Unknown supplier');
  if (!inv.invoiceNo || !(inv.amount > 0) || !(inv.confidence >= s.minConfidence))
    reasons.push('Bill not read reliably');
  if (!po || inv.amount > po.amount) reasons.push('No PO, or amount exceeds PO');
  if (supplier && ['upi', 'account', 'ifsc'].some(k => inv[k] && clean(inv[k]) !== clean(supplier[k])))
    reasons.push('Payment details changed: call the saved number');
  if (paidThisWeek + inv.amount > s.weeklyCap) reasons.push('Weekly limit exceeded');
  if (s.cashBalance - inv.amount < s.cashReserve) reasons.push('Cash reserve too low');

  return reasons.length
    ? { decision: 'HOLD', reasons }
    : { decision: 'PAY', reasons: ['All checks passed'] };
}