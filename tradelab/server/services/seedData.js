import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Candle from '../models/Candle.js';
import { seedLessons } from '../data/lessons.js';

export function demoCandles() {
  let state = 7;
  const random = () => ((state = state * 16807 % 2147483647) / 2147483647);
  const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  const definitions = { 'DEMO-IT': [500, 0.0005, 0.013], 'DEMO-BANK': [820, 0.0004, 0.010],
    'DEMO-PHARMA': [310, 0.0003, 0.012], 'DEMO-INDEX': [18000, 0.0004, 0.008],
    'DEMO-NIFTY50': [18000, 0.0003, 0.009], 'DEMO-SENSEX': [60000, 0.0003, 0.008] };
  const candles = [];
  for (const [symbol, [start, drift, move]] of Object.entries(definitions)) {
    let close = start;
    for (let i = 0, day = new Date('2023-01-02'); i < 700; day.setUTCDate(day.getUTCDate() + 1)) {
      if ([0, 6].includes(day.getUTCDay())) continue;
      const open = close * (1 + normal() * move * 0.3);
      close = open * (1 + drift + normal() * move);
      const high = Math.max(open, close) * (1 + random() * move * 0.6);
      const low = Math.min(open, close) * (1 - random() * move * 0.6);
      const r = (number) => Math.round(number * 100) / 100;
      candles.push({ symbol, date: day.toISOString().slice(0, 10), open: r(open), high: r(high), low: r(low), close: r(close), volume: Math.round(1e5 + random() * 9e5) });
      i++;
    }
  }
  return candles;
}
export async function seedData({ includeAdmin = false } = {}) {
  const candles = demoCandles();
  await Candle.bulkWrite(candles.map((row) => ({ updateOne: { filter: { symbol: row.symbol, date: row.date }, update: { $setOnInsert: row }, upsert: true } })));
  const accounts = [
    ['Asha Beginner', 'beginner@tradelab.test', 'beginner', 10000, 'user'],
    ['Ravi Expert', 'expert@tradelab.test', 'expert', 100000, 'user'],
    ...(includeAdmin ? [['Demo Admin', 'admin@tradelab.test', 'expert', 100000, 'admin']] : []),
  ];
  for (const [name, email, mode, virtualCash, role] of accounts) {
    await User.updateOne({ email }, { $setOnInsert: { name, email, mode, virtualCash, role,
      password: await bcrypt.hash(process.env.DEMO_PASSWORD || 'demo-pass-123', 12) } }, { upsert: true });
  }
  await seedLessons();
  return { candles: candles.length, users: accounts.length };
}
