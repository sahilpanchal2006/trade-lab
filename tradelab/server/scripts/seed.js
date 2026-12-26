import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Candle from '../models/Candle.js';
import Trade from '../models/Trade.js';

await mongoose.connect(process.env.MONGO_URI);

// Made-up prices for testing. Replace them with real old prices later.
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
const demo = { 'DEMO-IT': [500, 0.0005, 0.013], 'DEMO-BANK': [820, 0.0004, 0.010],
  'DEMO-PHARMA': [310, 0.0003, 0.012], 'DEMO-INDEX': [18000, 0.0004, 0.008] };

const candles = [];
for (const [symbol, [start, drift, move]] of Object.entries(demo)) {
  let close = start;
  for (let i = 0, day = new Date('2023-01-02'); i < 700; day.setUTCDate(day.getUTCDate() + 1)) {
    if ([0, 6].includes(day.getUTCDay())) continue;
    const open = close * (1 + normal() * move * 0.3);
    close = open * (1 + drift + normal() * move);
    const high = Math.max(open, close) * (1 + random() * move * 0.6);
    const low = Math.min(open, close) * (1 - random() * move * 0.6);
    const r = (n) => Math.round(n * 100) / 100;
    candles.push({ symbol, date: day.toISOString().slice(0, 10), open: r(open), high: r(high),
      low: r(low), close: r(close), volume: Math.round(1e5 + random() * 9e5) });
    i++;
  }
}
await Candle.deleteMany({ symbol: /^DEMO-/ });
await Candle.insertMany(candles);

for (const [name, email, mode, virtualCash] of [
  ['Asha Beginner', 'beginner@tradelab.test', 'beginner', 10000],
  ['Ravi Expert', 'expert@tradelab.test', 'expert', 100000],
]) {
  await User.updateOne({ email }, { name, email, mode, virtualCash, practiceTrades: 0,
    password: await bcrypt.hash(process.env.DEMO_PASSWORD || 'demo-pass-123', 12) }, { upsert: true });
  await Trade.deleteMany({ user: await User.findOne({ email }) }); // start clean each time
}
console.log(`Added ${candles.length} candles and 2 demo users`);
await mongoose.disconnect();
