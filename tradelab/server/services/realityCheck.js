import { priceNeeded, netProfit, safeQty } from './charges.js';

const colour = (needed, normal) =>
  needed <= normal ? 'green' : needed <= 3 * normal ? 'amber' : 'red';

// money and profit in rupees, dailyMove in percent
export function realityCheck({ money, profit, price = 500, dailyMove = 2, days = 20, years = 5, maxRiskPct = 2 }) {
  const qty = Math.floor(money / price);
  if (qty < 1) return { error: 'This share costs more than your money' };

  const trade = (product, normal, stopPct, targetPct, riskPct) => {
    const sellAt = priceNeeded(product, price, qty, profit);
    const needed = (sellAt / price - 1) * 100;
    const stopLoss = price * (1 - stopPct / 100);
    const target = price * (1 + targetPct / 100);
    const safe = safeQty(product, price, stopLoss, money * Math.min(riskPct, maxRiskPct) / 100, money);
    return {
      sellAt, needed, normal, colour: colour(needed, normal),
      plan: { entry: price, stopLoss, target, qty: safe,
        win: safe && netProfit(product, price, target, safe),
        loss: safe && netProfit(product, price, stopLoss, safe) },
    };
  };

  const yearly = ((1 + profit / money) ** (1 / years) - 1) * 100;
  return {
    percent: (profit / money) * 100,
    intraday: trade('intraday', dailyMove, 1, 2, 1.5),
    stock: trade('delivery', dailyMove * Math.sqrt(days), 5, 10, 2),
    longTerm: {
      yearly, years,
      colour: yearly <= 10 && years >= 5 ? 'green' : yearly <= 14 ? 'amber' : 'red',
      results: [5, 10, 14].map((r) => ({ rate: r, value: money * (1 + r / 100) ** years })),
    },
  };
}
