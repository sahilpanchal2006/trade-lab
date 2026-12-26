import { sma } from './indicators.js';
import { charges } from './charges.js';

// Buy when the fast average crosses above the slow one. Sell when it crosses below.
// The signal comes at today's close, so the trade happens at the NEXT day's open.
export function backtest(candles, { fast = 20, slow = 50, cash = 100000 } = {}) {
  const close = candles.map((c) => c.close);
  const f = sma(close, fast);
  const s = sma(close, slow);
  const trades = [];
  let money = cash, qty = 0, entry = 0, entryDate, peak = cash, worstFall = 0;
  const sell = (exit, exitDate) => {
    const fee = charges('delivery', entry, exit, qty);
    const profit = (exit - entry) * qty - fee;
    trades.push({ entry, exit, qty, profit, entryDate, exitDate });
    money += exit * qty - fee; qty = 0;
  };
  for (let i = slow + 1; i < candles.length; i++) {
    const signal = i - 1;
    const up = f[signal] > s[signal] && f[signal - 1] <= s[signal - 1];
    const down = f[signal] < s[signal] && f[signal - 1] >= s[signal - 1];
    if (!qty && up) {
      entry = candles[i].open; entryDate = candles[i].date;
      qty = Math.floor(money / entry); money -= qty * entry;
    } else if (qty && down) sell(candles[i].open, candles[i].date);
    if (qty && i === candles.length - 1) sell(close[i], candles[i].date);
    const value = money + qty * close[i] - (qty ? charges('delivery', entry, close[i], qty) : 0);
    peak = Math.max(peak, value);
    worstFall = Math.max(worstFall, (peak - value) / peak);
  }
  const wins = trades.filter((t) => t.profit > 0).length;
  return {
    trades: trades.length,
    details: trades,
    winRate: trades.length ? (wins / trades.length) * 100 : 0,
    returnPct: (money / cash - 1) * 100,
    worstFallPct: worstFall * 100,
    buyAndHoldPct: (close.at(-1) / candles[slow + 1].open - 1) * 100,
  };
}
