import { sma } from './indicators.js';
import { netProfit } from './charges.js';

// Buy when the fast average crosses above the slow one. Sell when it crosses below.
// The signal comes at today's close, so the trade happens at the NEXT day's open.
export function backtest(candles, { fast = 20, slow = 50, cash = 100000 } = {}) {
  const close = candles.map((c) => c.close);
  const f = sma(close, fast);
  const s = sma(close, slow);
  const trades = [];
  let money = cash, qty = 0, entry = 0, peak = cash, worstFall = 0;

  for (let i = slow; i < candles.length - 1; i++) {
    const next = candles[i + 1].open;
    const up = f[i] > s[i] && f[i - 1] <= s[i - 1];
    const down = f[i] < s[i] && f[i - 1] >= s[i - 1];
    if (!qty && up) { qty = Math.floor(money / next); entry = next; }
    else if (qty && down) {
      const profit = netProfit('delivery', entry, next, qty);
      trades.push({ entry, exit: next, qty, profit });
      money += profit; qty = 0;
    }
    const value = money + qty * (close[i] - entry);
    peak = Math.max(peak, value);
    worstFall = Math.max(worstFall, (peak - value) / peak);
  }
  if (qty) { // close the last open trade
    const profit = netProfit('delivery', entry, close.at(-1), qty);
    trades.push({ entry, exit: close.at(-1), qty, profit });
    money += profit;
  }
  const wins = trades.filter((t) => t.profit > 0).length;
  return {
    trades: trades.length,
    winRate: trades.length ? (wins / trades.length) * 100 : 0,
    returnPct: (money / cash - 1) * 100,
    worstFallPct: worstFall * 100,
    buyAndHoldPct: (close.at(-1) / close[slow] - 1) * 100,
  };
}
