import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const rupees = value => `₹${Number(value).toLocaleString('en-IN')}`;

// Only money that was actually (mock) paid is counted
function totalsBySupplier(bills) {
  const totals = {};
  bills
    .filter(b => b.decision === 'PAY' || b.decision === 'APPROVED')
    .forEach(b => {
      totals[b.supplier] = (totals[b.supplier] || 0) + b.amount;
    });
  return Object.entries(totals).map(([supplier, total]) => ({ supplier, total }));
}

export default function SpendChart({ bills }) {
  const data = totalsBySupplier(bills);

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-semibold">Spending by supplier</h2>
      {data.length === 0 ? (
        <p>No payments yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data}>
            <XAxis dataKey="supplier" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={rupees} width={70} />
            <Tooltip formatter={value => [rupees(value), 'Paid']} />
            <Bar dataKey="total" fill="#4f46e5" maxBarSize={60} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
