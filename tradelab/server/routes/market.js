import { Router } from 'express';
import { protect, expertOnly } from '../middleware/auth.js';
import { symbols, price, history, replayStatus } from '../services/replay.js';
import { averageDailyMove } from '../services/planning.js';
import { z } from 'zod';
import { realityCheck } from '../services/realityCheck.js';
import { sma, rsi, macd } from '../services/indicators.js';
import { backtest } from '../services/backtest.js';
import { forecast } from '../services/forecast.js';
import { optimize } from '../services/optimizer.js';

const router = Router();
router.use(protect);

// Both modes
router.get('/stocks', (req, res) => res.json(symbols().map((s) => ({ symbol: s, price: price(s) }))));
router.get('/stocks/:symbol/candles', (req, res) => res.json(history(req.params.symbol).slice(-250)));
router.get('/replay', (req, res) => res.json(replayStatus()));

router.post('/plan', (req, res) => {
  const money = Number(req.body?.money);
  const profit = Number(req.body?.profit);
  if (!(money >= 500 && money <= 1e8) || !(profit > 0 && profit <= money * 5)) {
    return res.status(400).json({ message: 'Enter at least ₹500 and a profit above ₹0' });
  }
  const symbol = req.body?.symbol || symbols()[0];
  const currentPrice = price(symbol);
  if (!currentPrice) return res.status(404).json({ message: 'No replay data. Import prices or run the demo seed.' });
  const { years, days } = z.object({ years: z.coerce.number().int().min(1).max(60).default(5), days: z.coerce.number().int().min(1).max(252).default(20) }).parse(req.body);
  const dailyMove = averageDailyMove(history(symbol));
  res.json({ ...realityCheck({ money, profit, price: currentPrice, dailyMove, years, days, maxRiskPct: { low: 1, medium: 1.5, high: 2 }[req.user.riskLevel] }),
    symbol, price: currentPrice, dailyMove, money, profit, asOf: history(symbol).at(-1)?.date });
});

// Expert Mode only
const load = (req, res, next) => {
  req.candles = history(req.params.symbol);
  if (req.candles.length < 120) return res.status(404).json({ message: 'Not enough price data' });
  next();
};
router.get('/expert/indicators/:symbol', expertOnly, load, (req, res) => {
  const close = req.candles.map((c) => c.close);
  res.json({ sma20: sma(close, 20), sma50: sma(close, 50), rsi: rsi(close), macd: macd(close) });
});
router.get('/expert/backtest/:symbol', expertOnly, load, (req, res) => {
  const fast = Number(req.query.fast) || 20;
  const slow = Number(req.query.slow) || 50;
  if (!(Number.isInteger(fast) && Number.isInteger(slow) && fast >= 2 && fast < slow && slow <= 100)) return res.status(400).json({ message: 'Use fast below slow, up to 100' });
  res.json(backtest(req.candles, { fast, slow }));
});
router.get('/expert/forecast/:symbol', expertOnly, load, (req, res) => res.json(forecast(req.candles)));
router.get('/expert/optimize', expertOnly, (req, res) => {
  if (!symbols().length || symbols().some((symbol) => history(symbol).length < 2)) return res.status(404).json({ message: 'Not enough price data' });
  res.json(optimize(Object.fromEntries(symbols().map((s) => [s, history(s)])), req.user.riskLevel));
});
router.get('/expert/dashboard/:symbol', expertOnly, load, (req, res) => {
  const close = req.candles.map((candle) => candle.close);
  res.json({ candles: req.candles.slice(-250), sma20: sma(close, 20).slice(-250), sma50: sma(close, 50).slice(-250),
    rsi: rsi(close).at(-1), macd: macd(close).line.at(-1), signal: macd(close).signal.at(-1),
    test: backtest(req.candles, { fast: 20, slow: 50 }), guess: forecast(req.candles) });
});

export default router;
