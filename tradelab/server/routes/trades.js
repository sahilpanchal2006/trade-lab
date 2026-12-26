import { Router } from 'express';
import Trade from '../models/Trade.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { price } from '../services/replay.js';
import { closeTrade } from '../services/trades.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  res.json(await Trade.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100));
});

router.post('/', async (req, res) => {
  const { symbol, product = 'intraday', note } = req.body ?? {};
  const qty = Number(req.body?.qty);
  const leverage = Number(req.body?.leverage ?? 1);
  const stopLoss = Number(req.body?.stopLoss) || undefined;
  const target = Number(req.body?.target) || undefined;
  const entry = price(symbol);
  const fail = (message, code = 400) => res.status(code).json({ message });

  if (!entry) return fail('Unknown stock', 404);
  if (!['intraday', 'delivery'].includes(product)) return fail('Unknown product');
  if (!Number.isInteger(qty) || qty < 1) return fail('Enter a whole number of shares');

  // Mode rules are checked here on the server, not only in React
  if (req.user.mode === 'beginner') {
    if (!stopLoss) return fail('Beginner Mode needs a stop-loss');
    if (leverage !== 1) return fail('Margin is off in Beginner Mode', 403);
  }
  if (![1, 2, 3, 4, 5].includes(leverage)) return fail('Margin must be 1 to 5');
  if (product === 'delivery' && leverage !== 1) return fail('Margin is only for intraday');
  if (stopLoss && stopLoss >= entry) return fail('Stop-loss must be below the entry price');
  if (target && target <= entry) return fail('Target must be above the entry price');

  // Take the cash only if enough is left, in one safe step
  const blocked = Math.round((entry * qty / leverage) * 100) / 100;
  const paid = await User.updateOne(
    { _id: req.user._id, virtualCash: { $gte: blocked } },
    { $inc: { virtualCash: -blocked } });
  if (!paid.modifiedCount) return fail('Not enough virtual cash');

  const trade = await Trade.create({
    user: req.user._id, symbol, product, qty, leverage, entry,
    stopLoss, target, blocked, note, mode: req.user.mode,
  });
  res.status(201).json({ trade, warning: stopLoss ? null : 'This trade has no stop-loss' });
});

router.post('/:id/close', async (req, res) => {
  const trade = await Trade.findOne({ _id: req.params.id, user: req.user._id, status: 'open' });
  if (!trade) return res.status(404).json({ message: 'Open trade not found' });
  const closed = await closeTrade(trade._id, price(trade.symbol), 'user');
  if (!closed) return res.status(409).json({ message: 'This trade is already closed' });
  res.json(closed);
});

export default router;
