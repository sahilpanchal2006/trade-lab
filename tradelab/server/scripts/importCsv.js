// Usage: npm run import -- prices.csv
// First line of the file: symbol,date,open,high,low,close,volume
import fs from 'node:fs';
import mongoose from 'mongoose';
import Candle from '../models/Candle.js';

const file = process.argv[2];
if (!file) throw new Error('Give the CSV file name');

// SEBI rule for education: use prices that are at least 30 days old
const newest = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
const [head, ...lines] = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
const keys = head.split(',').map((k) => k.trim().toLowerCase());

const candles = lines.map((line) => {
  const v = line.split(',');
  const row = Object.fromEntries(keys.map((k, i) => [k, v[i]?.trim()]));
  for (const k of ['open', 'high', 'low', 'close', 'volume']) row[k] = Number(row[k]);
  return row;
}).filter((c) => c.symbol && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && c.close > 0 && c.date <= newest);

await mongoose.connect(process.env.MONGO_URI);
for (const c of candles) {
  await Candle.updateOne({ symbol: c.symbol, date: c.date }, c, { upsert: true });
}
console.log(`Saved ${candles.length} of ${lines.length} rows. Newest date allowed: ${newest}`);
await mongoose.disconnect();
