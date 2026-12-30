import 'dotenv/config';
import fs from 'fs';
import jwt from 'jsonwebtoken';

// Make a short-lived token for the registered owner (register in the app first)
const { id } = JSON.parse(fs.readFileSync('users.json', 'utf8'));
const token = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '5m' });

async function upload() {
  const form = new FormData();
  form.append('bill', new Blob([fs.readFileSync('bill.jpg')]), 'bill.jpg');
  const res = await fetch('http://localhost:3000/api/invoices', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form
  });
  return res.json();
}

// Promise.all starts both uploads together
const results = await Promise.all([upload(), upload()]);
console.log(results);