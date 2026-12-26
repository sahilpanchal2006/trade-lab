import test from 'node:test';
import assert from 'node:assert/strict';
import { monthlySip, riskProfile, portfolioSummary, averageDailyMove, coolingOff, localTradingDay } from '../services/planning.js';
import { chargeBreakdown, charges, safeQty, netProfit } from '../services/charges.js';
import { normalizeNav, fundReturn } from '../services/funds.js';
import { parsePriceCsv } from '../services/csv.js';
import { validateOrder } from '../services/trades.js';
import { backtest } from '../services/backtest.js';
import { allowedOrigin } from '../services/origin.js';

test('SIP uses effective annual return and handles zero return', () => {
  assert.ok(Math.abs(monthlySip(201458, 10, 10) - 1000) < 0.02);
  assert.equal(monthlySip(120000, 10, 0), 1000);
});
test('risk score boundaries match the guide', () => {
  for (const [answers, level] of [[[1, 1, 1, 1, 1], 'low'], [[1, 1, 2, 2, 2], 'low'], [[1, 2, 2, 2, 2], 'medium'], [[2, 2, 2, 3, 3], 'medium'], [[1, 3, 3, 3, 3], 'high']]) assert.equal(riskProfile(answers).riskLevel, level);
});
test('portfolio diversification aggregates duplicate lots of the same asset', () => {
  const four = Array.from({ length: 4 }, (_, index) => ({ type: 'stock', code: String(index), sector: 'index', qty: 1, buyPrice: 80, currentPrice: 100 }));
  const result = portfolioSummary(four);
  assert.equal(result.diversificationScore, 75); assert.equal(result.totalValue, 400); assert.equal(result.profit, 80);
  assert.equal(portfolioSummary(four.map((row) => ({ ...row, code: 'same' }))).diversificationScore, 0);
  assert.equal(portfolioSummary([]).totalValue, 0);
});
test('risk sizing includes every estimated charge and is maximal', () => {
  const detail = chargeBreakdown('delivery', 500, 550, 10);
  assert.equal(detail.total, charges('delivery', 500, 550, 10));
  const qty = safeQty('intraday', 100, 95, 1000, 100000000);
  assert.ok(-netProfit('intraday', 100, 95, qty) <= 1000);
  assert.ok(-netProfit('intraday', 100, 95, qty + 1) > 1000);
});
test('fund NAV dates are normalized and sparse history never invents returns', () => {
  const rows = normalizeNav([{ date: '01-01-2024', nav: '133.1' }, { date: '01-01-2021', nav: '100.0' }, { date: 'bad', nav: 'bad' }]);
  assert.equal(rows[0].date, '2024-01-01'); assert.equal(rows[0].nav, 133.1);
  assert.ok(Math.abs(fundReturn(rows, 3) - 10) < 0.02);
  assert.equal(fundReturn(rows, 5), null);
});
test('CSV rejects impossible dates, invalid candles, and recent prices', () => {
  const result = parsePriceCsv('symbol,date,open,high,low,close,volume\nNIFTY50,2024-01-01,100,110,90,105,10\nSENSEX,2024-02-30,100,110,90,105,10\nBAD,2024-01-01,100,90,95,105,10\nNEW,2026-12-25,100,110,90,105,10', new Date('2026-12-26T12:00:00Z'));
  assert.equal(result.candles.length, 1); assert.equal(result.rejected.length, 2); assert.equal(result.tooRecent, 1);
  assert.throws(() => parsePriceCsv('wrong,header\n1,2'));
});
test('five-minute candles preserve timestamps and timezone', () => {
  const result = parsePriceCsv('symbol,date,time,open,high,low,close,volume\nNIFTY50,2024-01-01,09:15:00+05:30,100,110,90,105,10');
  assert.equal(result.candles[0].date, '2024-01-01T03:45:00.000Z');
});
test('daily range, Indian trading date and loss cooldown are calculated from data', () => {
  assert.equal(averageDailyMove([{ high: 102, low: 98, close: 100 }]), 4);
  assert.equal(localTradingDay(new Date('2026-12-25T19:00:00Z')), '2026-12-26');
  assert.equal(coolingOff(new Date(0), 60000), 240); assert.equal(coolingOff(new Date(0), 300000), 0);
});
test('beginner risk budget and mode rules also run on the server', () => {
  const beginner = { mode: 'beginner', virtualCash: 10000, riskLevel: 'low' };
  const order = { entry: 100, qty: 1, leverage: 1, product: 'delivery', stopLoss: 95, target: 110 };
  assert.doesNotThrow(() => validateOrder(beginner, order));
  assert.throws(() => validateOrder(beginner, { ...order, stopLoss: undefined }), /stop-loss/);
  assert.throws(() => validateOrder(beginner, { ...order, leverage: 2 }), /Margin/);
  assert.throws(() => validateOrder(beginner, { ...order, qty: 100 }), /risk limit/);
  assert.doesNotThrow(() => validateOrder({ ...beginner, mode: 'expert' }, { ...order, stopLoss: undefined }));
});
test('backtest enters after a signal and values equity without looking ahead', () => {
  const closes = [5, 4, 3, 2, 4, 6, 3, 2];
  const candles = closes.map((close, index) => ({ date: `2020-01-${String(index + 1).padStart(2, '0')}`, open: index === 6 ? 7 : close, high: Math.max(close, 7), low: close, close }));
  const result = backtest(candles, { fast: 2, slow: 3, cash: 1000 });
  assert.equal(result.trades, 1); assert.equal(result.details[0].entry, 7); assert.equal(result.details[0].entryDate, '2020-01-07');
  assert.equal(result.details[0].exit, 2); assert.ok(result.worstFallPct > 70);
});
test('production origins exclude the development client and unrelated sites', () => {
  const oldMode = process.env.NODE_ENV, oldOrigin = process.env.APP_ORIGIN;
  try {
    process.env.NODE_ENV = 'production'; process.env.APP_ORIGIN = 'https://tradelab.example';
    assert.equal(allowedOrigin('https://tradelab.example', 'localhost:5000'), true);
    assert.equal(allowedOrigin('http://localhost:5173', 'localhost:5000'), false);
    assert.equal(allowedOrigin('https://untrusted.example', 'tradelab.example'), false);
  } finally {
    if (oldMode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = oldMode;
    if (oldOrigin === undefined) delete process.env.APP_ORIGIN; else process.env.APP_ORIGIN = oldOrigin;
  }
});
