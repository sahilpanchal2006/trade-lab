import Candle from '../models/Candle.js';
import Trade from '../models/Trade.js';
import { parsePriceCsv } from './csv.js';
import { fail } from './errors.js';

export async function importPrices(csv) {
  if (await Trade.exists({ status: 'open' })) throw fail(409, 'Close all practice trades before changing the replay dataset');
  let parsed;
  try { parsed = parsePriceCsv(csv); } catch (error) { throw fail(400, error.message); }
  if (!parsed.candles.length) throw fail(400, 'No valid prices at least 30 days old were found');
  const existing = await Candle.find({ symbol: { $not: /^DEMO-/ } }).lean();
  const incoming = new Map([...existing, ...parsed.candles].map((row) => [`${row.symbol}:${row.date}`, row]));
  const calendars = new Map();
  for (const row of incoming.values()) {
    if (!calendars.has(row.symbol)) calendars.set(row.symbol, new Set());
    calendars.get(row.symbol).add(row.date);
  }
  const sets = [...calendars.values()];
  const common = [...sets[0]].filter((date) => sets.every((set) => set.has(date)));
  if (common.length < 300) throw fail(400, 'Provide at least 300 matching historical dates for every imported symbol');
  await Candle.bulkWrite(parsed.candles.map((row) => ({ updateOne: { filter: { symbol: row.symbol, date: row.date }, update: row, upsert: true } })));
  return { imported: parsed.candles.length, rejected: parsed.rejected.slice(0, 20), rejectedCount: parsed.rejected.length,
    tooRecent: parsed.tooRecent, total: parsed.total, symbols: [...calendars.keys()] };
}
