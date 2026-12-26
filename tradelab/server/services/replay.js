import Candle from '../models/Candle.js';
import Trade from '../models/Trade.js';
import { closeTrade } from './trades.js';

const series = {};  // symbol -> old candles
let step = 0;

export const symbols = () => Object.keys(series);
export const price = (symbol) => series[symbol]?.[step]?.close;
export const history = (symbol) => series[symbol]?.slice(0, step + 1) ?? [];

// Plays old prices as if they were live. Every user sees the same prices.
export async function startReplay(io, everyMs = 2000) {
  const candles = await Candle.find().sort({ date: 1 }).lean();
  for (const c of candles) (series[c.symbol] ??= []).push(c);
  const length = Math.min(...Object.values(series).map((s) => s.length));
  if (!Number.isFinite(length)) return console.log('No prices yet. Run: npm run seed');
  step = Math.floor(length * 0.6);

  let busy = false;
  setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      step = step + 1 < length ? step + 1 : Math.floor(length * 0.6);
      io.emit('prices', Object.fromEntries(symbols().map((s) => [s, series[s][step]])));
      for (const t of await Trade.find({ status: 'open' })) {
        const now = price(t.symbol);
        const by = t.stopLoss && now <= t.stopLoss ? 'stop-loss'
                 : t.target && now >= t.target ? 'target' : null;
        if (by) io.to(`user:${t.user}`).emit('trade-closed', await closeTrade(t._id, now, by));
      }
    } catch (err) {
      console.error('Replay error:', err.message);
    } finally {
      busy = false;
    }
  }, everyMs);
}
