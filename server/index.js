import express from 'express';
import multer from 'multer';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { run } from './agent.js';

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ dest: 'uploads/' });
const read = () => JSON.parse(fs.readFileSync('data.json', 'utf8'));

app.post('/api/invoices', upload.single('bill'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No bill uploaded' });
  const file = req.file.path + path.extname(req.file.originalname);
  fs.renameSync(req.file.path, file);
  try {
    res.json(await run(file));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not read the bill. Try again.' });
  } finally {
    fs.unlinkSync(file);
  }
});

app.get('/api/invoices', (req, res) => res.json(read().log));

app.post('/api/invoices/:id/:action', (req, res) => {
  if (!process.env.OWNER_PIN || req.get('x-owner-pin') !== process.env.OWNER_PIN)
    return res.status(401).json({ error: 'Wrong PIN' });

  const db = read();
  const item = db.log.find(x => x.id === Number(req.params.id));
  if (!item || item.decision !== 'HOLD')
    return res.status(404).json({ error: 'No held bill with this id' });

  if (req.params.action === 'reject') {
    item.decision = 'REJECTED';
  } else if (req.params.action === 'approve') {
    const supplier = db.suppliers.find(s => s.name === item.supplier);
    if (!supplier || !item.invoiceNo || !(item.amount > 0))
      return res.status(400).json({ error: 'Cannot approve: supplier or bill details missing' });
    if (req.query.called !== 'yes')
      return res.status(400).json({ error: 'Call the saved number first' });
    if (db.payments.some(p => p.supplier === item.supplier && p.invoiceNo === item.invoiceNo))
      return res.status(409).json({ error: 'Already paid' });

    db.payments.push({ supplier: item.supplier, invoiceNo: item.invoiceNo, amount: item.amount,
      poNo: item.poNo, payee: supplier.upi, ref: 'MOCK-' + Date.now(), at: Date.now() });
    db.settings.cashBalance -= item.amount;
    item.decision = 'APPROVED';
  } else {
    return res.status(400).json({ error: 'Unknown action' });
  }

  fs.writeFileSync('data.json', JSON.stringify(db, null, 2));
  res.json(item);
});

app.listen(3000, () => console.log('Server on http://localhost:3000'));