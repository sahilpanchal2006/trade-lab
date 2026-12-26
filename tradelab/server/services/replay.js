import Candle from '../models/Candle.js';
import Trade from '../models/Trade.js';
import { closeTrade } from './trades.js';
import { Alert } from '../models/Workspace.js';
import { netProfit } from './charges.js';

let series = {};  // symbol -> aligned historical candles
let step = 0;
let timer;
let busy = false;
let length = 0;

export const symbols = () => Object.keys(series);
export const price = (symbol) => series[symbol]?.[step]?.close;
export const history = (symbol) => series[symbol]?.slice(0, step + 1) ?? [];
export const snapshot = () => Object.fromEntries(symbols().map((symbol) => [symbol, series[symbol][step]]));
export const replayStatus = () => ({ date: Object.values(series)[0]?.[step]?.date, step, total: length,
  source: symbols().every((symbol) => symbol.startsWith('DEMO-')) ? 'synthetic' : 'historical', interval: 'historical candles', running: Boolean(timer) });

export function loadMarket(candles) {
  series = {};
  const grouped = {};
  for (const candle of candles) (grouped[candle.symbol] ??= []).push(candle);
  const realSymbols = Object.keys(grouped).filter((symbol) => !symbol.startsWith('DEMO-'));
  if (realSymbols.length) for (const symbol of Object.keys(grouped)) if (symbol.startsWith('DEMO-')) delete grouped[symbol];
  const groups = Object.values(grouped);
  const common = groups.length ? groups.reduce((dates, rows) => {
    const available = new Set(rows.map((row) => row.date));
    return dates.filter((date) => available.has(date));
  }, groups[0].map((row) => row.date)).sort() : [];
  for (const [symbol, rows] of Object.entries(grouped)) {
    const byDate = new Map(rows.map((row) => [row.date, row]));
    series[symbol] = common.map((date) => byDate.get(date));
  }
  length = common.length;
  step = length ? Math.min(length - 1, Math.max(119, Math.floor(length * 0.6))) : 0;
}

export async function checkAlerts(io) {
  for (const alert of await Alert.find({ done: false })) {
    const current = price(alert.symbol);
    if (!current || !(alert.direction === 'above' ? current >= alert.price : current <= alert.price)) continue;
    const triggered = await Alert.findOneAndUpdate({ _id: alert._id, done: false },
      { done: true, triggeredAt: new Date(), triggeredPrice: current }, { returnDocument: 'after' });
    if (triggered) io.to(`user:${alert.user}`).emit('price-alert', triggered);
  }
}

export async function tickReplay(io) {
  if (busy || length < 2) return;
  busy = true;
  try {
    const previous = snapshot();
    const next = step + 1 < length ? step + 1 : Math.min(length - 1, Math.max(119, Math.floor(length * 0.6)));
    const reset = next <= step;
    for (const trade of await Trade.find({ status: 'open' })) {
      const now = series[trade.symbol]?.[next];
      const old = previous[trade.symbol];
      if (!now || !old) continue;
      const sessionEnd = reset || (trade.product === 'intraday' && old.date.slice(0, 10) !== now.date.slice(0, 10));
      let reason = sessionEnd ? 'session-end' : null;
      let exit = sessionEnd ? old.close : now.close;
      if (!reason && trade.stopLoss && now.low <= trade.stopLoss) { reason = 'stop-loss'; exit = Math.min(now.open, trade.stopLoss); }
      if (!reason && trade.target && now.high >= trade.target) { reason = 'target'; exit = Math.max(now.open, trade.target); }
      if (!reason && -netProfit(trade.product, trade.entry, now.close, trade.qty) >= trade.blocked) reason = 'margin';
      if (reason) {
        const closed = await closeTrade(trade._id, exit, reason);
        if (closed) io.to(`user:${trade.user}`).emit('trade-closed', closed);
      }
    }
    step = next;
    io.emit('prices', snapshot());
    io.emit('replay-status', replayStatus());
    await checkAlerts(io);
  } finally { busy = false; }
}

export function stopReplay() { clearInterval(timer); timer = undefined; }

// Plays old prices as if they were live. Every user sees the same prices.
export async function startReplay(io, everyMs = 2000) {
  stopReplay();
  const candles = await Candle.find().sort({ date: 1 }).lean();
  loadMarket(candles);
  if (length < 2) return console.log('No aligned prices yet. Run: npm run seed');
  timer = setInterval(() => tickReplay(io).catch((err) => console.error('Replay error:', err.message)), everyMs);
  return { stop: stopReplay, tick: () => tickReplay(io) };
}
