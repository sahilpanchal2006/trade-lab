import fs from 'node:fs/promises';
import mongoose from 'mongoose';
import { importPrices } from '../services/priceImport.js';
const file = process.argv[2];
if (!file) throw new Error('Give the CSV file name: npm run import -- prices.csv');
if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI');
await mongoose.connect(process.env.MONGO_URI);
try {
  console.log(JSON.stringify(await importPrices(await fs.readFile(file, 'utf8')), null, 2));
  console.log('Restart the server to load the imported market.');
} finally { await mongoose.disconnect(); }
