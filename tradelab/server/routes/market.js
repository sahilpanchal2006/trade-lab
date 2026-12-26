import { Router } from 'express';
import { protect, expertOnly } from '../middleware/auth.js';
import { symbols, price, history } from '../services/replay.js';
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

router.post('/plan', (req, res) => {
  const money = Number(req.body?.money);
  const profit = Number(req.body?.profit);
  if (!(money >= 500 && money <= 1e8) || !(profit > 0 && profit <= money * 5)) {
    return res.status(400).json({ message: 'Enter at least ₹500 and a profit above ₹0' });
  }
  res.json(realityCheck({ money, profit }));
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
  if (!(fast >= 2 && fast < slow && slow <= 100)) return res.status(400).json({ message: 'Use fast below slow, up to 100' });
  res.json(backtest(req.candles, { fast, slow }));
});
router.get('/expert/forecast/:symbol', expertOnly, load, (req, res) => res.json(forecast(req.candles)));
router.get('/expert/optimize', expertOnly, (req, res) => {
  res.json(optimize(Object.fromEntries(symbols().map((s) => [s, history(s)])), req.user.riskLevel));
});

export default router;
