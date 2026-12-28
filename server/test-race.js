import fs from 'fs';

async function upload() {
  const form = new FormData();
  form.append('bill', new Blob([fs.readFileSync('bill.jpg')]), 'bill.jpg');
  const res = await fetch('http://localhost:3000/api/invoices', { method: 'POST', body: form });
  return res.json();
}

// Promise.all starts both uploads together
const results = await Promise.all([upload(), upload()]);
console.log(results);