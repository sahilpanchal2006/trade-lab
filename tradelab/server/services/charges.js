// Educational estimates from the project guide. Actual broker charges can differ.
const RATE = {
  brokerage: 0.001, brokerageMax: 20,
  exchange: 0.0000307, sebi: 0.000001, gst: 0.18,
  intraday: { sttBuy: 0, sttSell: 0.00025, stamp: 0.00003, demat: 0 },
  delivery: { sttBuy: 0.001, sttSell: 0.001, stamp: 0.00015, demat: 20 },
};

export function chargeBreakdown(product, entry, exit, qty) {
  const r = RATE[product];
  const buy = entry * qty;
  const sell = exit * qty;
  const brokerage = Math.min(RATE.brokerageMax, buy * RATE.brokerage)
                  + Math.min(RATE.brokerageMax, sell * RATE.brokerage);
  const exchange = (buy + sell) * RATE.exchange;
  const sebi = (buy + sell) * RATE.sebi;
  const stt = buy * r.sttBuy + sell * r.sttSell;
  const gst = (brokerage + exchange + sebi + r.demat) * RATE.gst;
  const stamp = buy * r.stamp;
  return { brokerage, exchange, sebi, stt, stamp, demat: r.demat, gst,
    total: brokerage + exchange + sebi + stt + stamp + r.demat + gst };
}

export const charges = (product, entry, exit, qty) => chargeBreakdown(product, entry, exit, qty).total;

export const netProfit = (product, entry, exit, qty) =>
  (exit - entry) * qty - charges(product, entry, exit, qty);

// Lowest selling price that leaves the wanted profit after charges
export function priceNeeded(product, entry, qty, profit) {
  let low = entry;
  let high = entry * 10;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (netProfit(product, entry, mid, qty) < profit) low = mid;
    else high = mid;
  }
  return high;
}

// Most shares you can buy so that a stop-loss costs no more than maxLoss
export function safeQty(product, entry, stopLoss, maxLoss, money) {
  let low = 0, high = Math.floor(money / entry);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (-netProfit(product, entry, stopLoss, mid) <= maxLoss) low = mid;
    else high = mid - 1;
  }
  return low;
}
