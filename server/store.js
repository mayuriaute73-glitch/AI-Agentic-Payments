import 'dotenv/config';
import fs from 'fs';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
const col = client.db('munshiguard').collection('state');
const KEY = { _id: 'main-v2' };

// Load once at startup; the first run copies data.json into MongoDB
let doc = await col.findOne(KEY);
if (!doc) {
  doc = { ...JSON.parse(fs.readFileSync('data.json', 'utf8')), ...KEY };
  await col.insertOne(doc);
}
const { _id, ...data } = doc;
let cache = JSON.stringify(data);
let queue = Promise.resolve();

export const readState = () => cache;

export function writeState(text) {
  cache = text;
  queue = queue
    .then(() => col.replaceOne(KEY, JSON.parse(text), { upsert: true }))
    .catch(err => console.error('MongoDB save failed:', err.message));
}