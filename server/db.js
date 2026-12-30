import 'dotenv/config';
import fs from 'fs';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
const state = client.db('munshiguard').collection('state');

export async function load() {
  let doc = await state.findOne({ _id: 'main' });
  if (!doc) {
    doc = { _id: 'main', ...JSON.parse(fs.readFileSync('data.json', 'utf8')) };
    await state.insertOne(doc);
  }
  return doc;
}

export async function save(doc) {
  await state.replaceOne({ _id: 'main' }, doc);
}