import { Router } from 'express';
import { z } from 'zod';
import Trade from '../models/Trade.js';
import { protect } from '../middleware/auth.js';
import { price, history } from '../services/replay.js';
import { closeTrade, openTrade } from '../services/trades.js';

const router = Router();
router.use(protect);
const optionalPrice = z.preprocess((value) => value === '' || value == null ? undefined : value, z.coerce.number().positive().max(1e9).optional());
const orderSchema = z.object({
  symbol: z.string().min(1).max(40), product: z.enum(['intraday', 'delivery']).default('intraday'),
  qty: z.coerce.number().int().min(1).max(1000000), leverage: z.coerce.number().int().min(1).max(5).default(1),
  stopLoss: optionalPrice, target: optionalPrice, note: z.string().trim().max(500).default(''),
});
router.get('/', async (req, res) => res.json(await Trade.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(500)));
router.post('/', async (req, res) => {
  const order = orderSchema.parse(req.body);
  const result = await openTrade(req.user._id, { ...order, entry: price(order.symbol), replayEntryDate: history(order.symbol).at(-1)?.date });
  req.app.get('io')?.to(`user:${req.user._id}`).emit('account-updated');
  res.status(201).json(result);
});
router.post('/:id/close', async (req, res) => {
  const trade = await Trade.findOne({ _id: req.params.id, user: req.user._id, status: 'open' });
  if (!trade) return res.status(404).json({ message: 'Open trade not found' });
  const closed = await closeTrade(trade._id, price(trade.symbol), 'user', req.user._id);
  if (!closed) return res.status(409).json({ message: 'This trade is already closed' });
  req.app.get('io')?.to(`user:${req.user._id}`).emit('account-updated');
  res.json(closed);
});
router.patch('/:id/diary', async (req, res) => {
  const data = z.object({ learned: z.string().trim().max(1000) }).parse(req.body);
  const trade = await Trade.findOneAndUpdate({ _id: req.params.id, user: req.user._id, status: 'closed' }, data, { returnDocument: 'after', runValidators: true });
  if (!trade) return res.status(404).json({ message: 'Closed trade not found' });
  res.json(trade);
});
export default router;
