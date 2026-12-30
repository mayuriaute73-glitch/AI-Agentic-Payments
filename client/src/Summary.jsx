import { useLanguage } from './i18n.jsx';

const CARDS = [
  { label: 'Paid automatically', decision: 'PAY', style: 'bg-green-100' },
  { label: 'Approved by you', decision: 'APPROVED', style: 'bg-emerald-100' },
  { label: 'Waiting for you', decision: 'HOLD', style: 'bg-amber-100' },
  { label: 'Blocked', decision: 'BLOCK', style: 'bg-red-100' },
];

export default function Summary({ bills }) {
  const { t } = useLanguage();
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CARDS.map(card => {
        const matching = bills.filter(b => b.decision === card.decision);
        const total = matching.reduce((sum, b) => sum + (b.amount || 0), 0);
        return (
          <div key={card.decision} className={`rounded-xl p-3 shadow ${card.style}`}>
            <p className="text-sm">{t(card.label)}</p>
            <p className="text-2xl font-bold">{matching.length}</p>
            <p className="text-sm">₹{total.toLocaleString('en-IN')}</p>
          </div>
        );
      })}
    </section>
  );
}