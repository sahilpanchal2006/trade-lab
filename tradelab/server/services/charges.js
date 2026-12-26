// Rates checked in December 2026. Brokers differ, so keep them in one place.
const RATE = {
  brokerage: 0.001, brokerageMax: 20,
  exchange: 0.0000307, sebi: 0.000001, gst: 0.18,
  intraday: { sttBuy: 0, sttSell: 0.00025, stamp: 0.00003, demat: 0 },
  delivery: { sttBuy: 0.001, sttSell: 0.001, stamp: 0.00015, demat: 20 },
};

export function charges(product, entry, exit, qty) {
  const r = RATE[product];
  const buy = entry * qty;
  const sell = exit * qty;
  const brokerage = Math.min(RATE.brokerageMax, buy * RATE.brokerage)
                  + Math.min(RATE.brokerageMax, sell * RATE.brokerage);
  const exchange = (buy + sell) * RATE.exchange;
  const sebi = (buy + sell) * RATE.sebi;
  const stt = buy * r.sttBuy + sell * r.sttSell;
  const gst = (brokerage + exchange + sebi + r.demat) * RATE.gst;
  return brokerage + exchange + sebi + stt + buy * r.stamp + r.demat + gst;
}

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
  let qty = Math.floor(money / entry);
  while (qty > 0 && -netProfit(product, entry, stopLoss, qty) > maxLoss) qty--;
  return qty;
}
