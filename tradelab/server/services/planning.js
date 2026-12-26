export const round = (number) => Math.round((number + Number.EPSILON) * 100) / 100;

// Beginning-of-month contributions, with an effective annual return assumption.
export function monthlySip(amount, years, returnRate) {
  const months = Math.round(years * 12);
  const rate = (1 + returnRate / 100) ** (1 / 12) - 1;
  return round(rate === 0 ? amount / months : amount * rate / (((1 + rate) ** months - 1) * (1 + rate)));
}

export function riskProfile(answers) {
  const score = answers.reduce((sum, value) => sum + value, 0);
  const riskLevel = score <= 8 ? 'low' : score <= 12 ? 'medium' : 'high';
  return { score, riskLevel, maxRiskPct: { low: 1, medium: 1.5, high: 2 }[riskLevel] };
}

export function portfolioSummary(holdings) {
  const cost = holdings.reduce((sum, row) => sum + row.qty * row.buyPrice, 0);
  const totalValue = holdings.reduce((sum, row) => sum + row.qty * row.currentPrice, 0);
  const sectors = {};
  const assets = {};
  for (const row of holdings) {
    const value = row.qty * row.currentPrice;
    sectors[row.sector] = (sectors[row.sector] || 0) + value;
    const key = `${row.type}:${row.code}`;
    assets[key] = (assets[key] || 0) + value;
  }
  return {
    cost: round(cost), totalValue: round(totalValue), profit: round(totalValue - cost),
    profitPct: cost ? round((totalValue / cost - 1) * 100) : 0,
    diversificationScore: totalValue ? round(100 * (1 - Object.values(assets).reduce((sum, value) => sum + (value / totalValue) ** 2, 0))) : 0,
    sectors: Object.entries(sectors).map(([name, value]) => ({ name, value: round(value), weight: round(value / totalValue * 100) })),
    holdings: holdings.map((row) => ({ ...row, value: round(row.qty * row.currentPrice),
      profit: round(row.qty * (row.currentPrice - row.buyPrice)), weight: totalValue ? round(row.qty * row.currentPrice / totalValue * 100) : 0 })),
  };
}

export function averageDailyMove(candles) {
  const recent = candles.slice(-20);
  return recent.length ? recent.reduce((sum, row) => sum + (row.high - row.low) / row.close * 100, 0) / recent.length : 2;
}

export function localTradingDay(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function coolingOff(recentLossAt, now = Date.now()) {
  if (!recentLossAt) return 0;
  return Math.max(0, Math.ceil((new Date(recentLossAt).getTime() + 300000 - now) / 1000));
}
