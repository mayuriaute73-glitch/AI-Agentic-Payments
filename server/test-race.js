import 'dotenv/config';
import fs from 'fs';

async function upload() {
  const form = new FormData();
  form.append('bill', new Blob([fs.readFileSync('bill.jpg')]), 'bill.jpg');
  const res = await fetch('http://localhost:3000/api/invoices', {
    method: 'POST',
    headers: { 'x-owner-pin': process.env.OWNER_PIN },
    body: form
  });
  return res.json();
}

// Promise.all starts both uploads together
const results = await Promise.all([upload(), upload()]);
console.log(results);