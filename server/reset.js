import fs from 'fs';

const data = {
  suppliers: [{ name: 'Sharma Traders', upi: 'sharma@okaxis', phone: '9876543210' }],
  pos: [{ poNo: 'PO-55', supplier: 'Sharma Traders', amount: 17000 }],
  payments: [],
  log: [],
  settings: { minConfidence: 0.8, weeklyCap: 50000, cashBalance: 100000, cashReserve: 20000 }
};

fs.writeFileSync('data.json', JSON.stringify(data, null, 2));
console.log('Demo data reset');