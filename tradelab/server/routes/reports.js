import { Router } from 'express';
import { z } from 'zod';
import { protect } from '../middleware/auth.js';
import Trade from '../models/Trade.js';
import { history, symbols } from '../services/replay.js';
import { realityCheck } from '../services/realityCheck.js';
import { averageDailyMove } from '../services/planning.js';
import { planPdf, tradesPdf } from '../services/reports.js';

const router = Router();
router.use(protect);
router.get('/plan.pdf', (req, res) => {
  const input = z.object({ money: z.coerce.number().min(500).max(1e8), profit: z.coerce.number().positive().max(5e8),
    years: z.coerce.number().int().min(1).max(60).default(5), days: z.coerce.number().int().min(1).max(252).default(20),
    symbol: z.string().max(40).optional(), asOf: z.string().max(40).optional() }).parse(req.query);
  const symbol = input.symbol || symbols()[0];
  const candles = history(symbol);
  const index = input.asOf ? candles.findIndex((row) => row.date === input.asOf) : candles.length - 1;
  if (index < 0) return res.status(404).json({ message: 'This plan date is unavailable in the current replay. Refresh your plan.' });
  const plan = realityCheck({ ...input, price: candles[index].close, dailyMove: averageDailyMove(candles.slice(0, index + 1)), maxRiskPct: { low: 1, medium: 1.5, high: 2 }[req.user.riskLevel] });
  if (plan.error) return res.status(400).json({ message: plan.error });
  planPdf(res, req.user, { ...plan, ...input, symbol, asOf: candles[index].date });
});
router.get('/trades.pdf', async (req, res) => tradesPdf(res, req.user, await Trade.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(500).lean()));
export default router;
