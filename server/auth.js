import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { audit } from './audit.js';
import { MongoClient } from 'mongodb';

const users = new MongoClient(process.env.MONGODB_URI).db('munshiguard').collection('users');
let owner = await users.findOne({ _id: 'owner' });
const getUser = () => owner;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error('Add JWT_SECRET (at least 32 characters) to server/.env');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  password: z.string().min(8, 'Password needs at least 8 characters').max(72)
});

const makeToken = user => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

let wrongTries = 0;
let lockedUntil = 0;

export function requireOwner(req, res, next) {
  try {
    const token = (req.get('authorization') || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (id !== getUser()?.id) throw new Error('Unknown user');
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
}

export function addAuthRoutes(app) {
  app.get('/api/auth/status', (req, res) => res.json({ registered: Boolean(getUser()) }));

  app.post('/api/auth/register', async (req, res) => {
    // One shop, one owner: registration closes after the first account
    if (getUser()) return res.status(409).json({ error: 'An owner account already exists' });

    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

    const { name, email, password } = parsed.data;
    const user = { id: Date.now(), name, email, passwordHash: await bcrypt.hash(password, 12) };
    try {
    await users.insertOne({ ...user, _id: 'owner' });
    owner = user;
    } catch {
      return res.status(409).json({ error: 'An owner account already exists' });
    }
    audit('OWNER_REGISTERED');
    res.status(201).json({ token: makeToken(user) });
  });

  app.post('/api/auth/login', async (req, res) => {
    if (Date.now() < lockedUntil)
      return res.status(429).json({ error: 'Too many attempts. Wait one minute.' });

    const user = getUser();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const ok = Boolean(user) && email === user.email && await bcrypt.compare(password, user.passwordHash);

    if (!ok) {
      audit('LOGIN_FAILED');
      wrongTries += 1;
      if (wrongTries >= 5) {
        wrongTries = 0;
        lockedUntil = Date.now() + 60 * 1000;
      }
      return res.status(401).json({ error: 'Wrong email or password' });
    }

    wrongTries = 0;
    audit('LOGIN');
    res.json({ token: makeToken(user) });
  });
}
