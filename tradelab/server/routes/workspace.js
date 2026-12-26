import { Router } from 'express';
import { z } from 'zod';
import { protect, expertOnly, adminOnly } from '../middleware/auth.js';
import { Goal, Holding, Alert, Lesson, QuizResult } from '../models/Workspace.js';
import User from '../models/User.js';
import { importPrices } from '../services/priceImport.js';
import { monthlySip, portfolioSummary, round } from '../services/planning.js';
import { price, symbols, history, startReplay, replayStatus } from '../services/replay.js';
import { searchFunds, getFund } from '../services/funds.js';
import { chargeBreakdown, netProfit, safeQty } from '../services/charges.js';

const router = Router();
router.use(protect);
const positive = z.coerce.number().positive().max(1e10);
const goalInput = z.object({ title: z.string().trim().min(1).max(100), amount: positive,
  years: z.coerce.number().int().min(1).max(60), returnRate: z.coerce.number().min(0).max(30).default(10) });

router.get('/goals', async (req, res) => res.json(await Goal.find({ user: req.user._id }).sort({ createdAt: -1 })));
router.post('/goals', async (req, res) => {
  const input = goalInput.parse(req.body);
  if (req.user.mode === 'beginner') input.returnRate = 10;
  if (await Goal.countDocuments({ user: req.user._id }) >= 100) return res.status(400).json({ message: 'You can save up to 100 goals' });
  res.status(201).json(await Goal.create({ ...input, user: req.user._id, monthlySip: monthlySip(input.amount, input.years, input.returnRate) }));
});
router.delete('/goals/:id', async (req, res) => {
  const item = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.status(item ? 200 : 404).json(item ? { ok: true } : { message: 'Goal not found' });
});

router.get('/holdings', async (req, res) => {
  const rows = await Holding.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  const valued = await Promise.all(rows.map(async (row) => {
    if (row.type === 'fund') {
      const fund = await getFund(row.code);
      return { ...row, currentPrice: fund.nav, asOf: fund.asOf, source: fund.source };
    }
    return { ...row, currentPrice: price(row.code) ?? row.buyPrice,
      asOf: history(row.code).at(-1)?.date, source: price(row.code) ? 'Historical replay' : 'Cost basis (price unavailable)' };
  }));
  const summary = portfolioSummary(valued);
  if (req.user.mode === 'beginner') { delete summary.sectors; delete summary.diversificationScore; }
  res.json(summary);
});
router.post('/holdings', async (req, res) => {
  const input = z.object({ type: z.enum(['stock', 'fund']), code: z.string().trim().min(1).max(40),
    sector: z.string().trim().min(1).max(80), qty: positive, buyPrice: positive }).parse(req.body);
  let name;
  if (input.type === 'stock') {
    if (!symbols().includes(input.code)) return res.status(400).json({ message: 'Choose a stock from the replay list' });
    name = input.code;
  } else { name = (await getFund(input.code)).name; }
  if (await Holding.countDocuments({ user: req.user._id }) >= 100) return res.status(400).json({ message: 'You can save up to 100 holdings' });
  res.status(201).json(await Holding.create({ ...input, name, user: req.user._id }));
});
router.delete('/holdings/:id', async (req, res) => {
  const row = await Holding.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.status(row ? 200 : 404).json(row ? { ok: true } : { message: 'Holding not found' });
});

router.get('/funds/search', async (req, res) => {
  const query = z.string().trim().min(2).max(100).parse(req.query.q);
  res.json((await searchFunds(query)).slice(0, 30));
});
router.get('/funds/:code', async (req, res) => res.json(await getFund(req.params.code)));
router.post('/calculator', (req, res) => {
  const input = z.object({ product: z.enum(['intraday', 'delivery']), entry: positive, stopLoss: positive,
    target: positive, qty: z.coerce.number().int().min(1).max(1000000), money: positive,
    maxLoss: positive, leverage: z.coerce.number().int().min(1).max(5).default(1) }).parse(req.body);
  if (input.stopLoss >= input.entry || input.target <= input.entry) return res.status(400).json({ message: 'Keep stop-loss below entry and target above entry' });
  if ((req.user.mode === 'beginner' || input.product === 'delivery') && input.leverage !== 1) return res.status(403).json({ message: 'Margin is only available for Expert intraday trades' });
  const { product, entry, stopLoss, target, qty, money, leverage } = input;
  const riskPct = { low: 1, medium: 1.5, high: 2 }[req.user.riskLevel];
  const maxLoss = req.user.mode === 'beginner' ? Math.min(input.maxLoss, money * riskPct / 100) : input.maxLoss;
  const loss = -netProfit(product, entry, stopLoss, qty);
  const profit = netProfit(product, entry, target, qty);
  res.json({ safeQty: safeQty(product, entry, stopLoss, maxLoss, money * leverage), maxLoss: round(maxLoss),
    loss: round(loss), profit: round(profit), blocked: round(entry * qty / leverage),
    rewardRisk: loss > 0 ? round(profit / loss) : null,
    charges: Object.fromEntries(Object.entries(chargeBreakdown(product, entry, target, qty)).map(([key, value]) => [key, round(value)])) });
});

router.get('/alerts', async (req, res) => res.json(await Alert.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200)));
router.post('/alerts', expertOnly, async (req, res) => {
  const input = z.object({ symbol: z.string().max(40), price: positive, direction: z.enum(['above', 'below']) }).parse(req.body);
  if (!symbols().includes(input.symbol)) return res.status(404).json({ message: 'Unknown stock' });
  if (await Alert.countDocuments({ user: req.user._id, done: false }) >= 50) return res.status(400).json({ message: 'You can have up to 50 active alerts' });
  res.status(201).json(await Alert.create({ ...input, user: req.user._id }));
});
router.delete('/alerts/:id', async (req, res) => {
  const alert = await Alert.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.status(alert ? 200 : 404).json(alert ? { ok: true } : { message: 'Alert not found' });
});

router.get('/lessons', async (req, res) => {
  const language = z.enum(['en', 'hi', 'gu']).parse(req.query.language || req.user.language);
  const lessons = await Lesson.find({ language }).sort({ createdAt: 1 }).lean();
  const results = await QuizResult.find({ user: req.user._id, lesson: { $in: lessons.map((row) => row._id) } }).lean();
  res.json(lessons.map((lesson) => ({ ...lesson,
    quiz: lesson.quiz.map(({ question, options }) => ({ question, options })),
    result: results.find((row) => String(row.lesson) === String(lesson._id)) || null })));
});
router.post('/lessons/:id/quiz', async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
  const { answers } = z.object({ answers: z.array(z.number().int().min(0).max(3)).length(lesson.quiz.length) }).parse(req.body);
  if (answers.some((value, i) => value >= lesson.quiz[i].options.length)) return res.status(400).json({ message: 'Choose a listed answer for every question' });
  const feedback = lesson.quiz.map((item, i) => ({ correct: answers[i] === item.answer, answer: item.answer, explanation: item.explanation }));
  const score = feedback.filter((item) => item.correct).length;
  const result = await QuizResult.findOneAndUpdate({ user: req.user._id, lesson: lesson._id },
    { $set: { score, total: lesson.quiz.length, answers }, $inc: { attempts: 1 } }, { upsert: true, returnDocument: 'after', runValidators: true });
  res.json({ score, total: lesson.quiz.length, feedback, attempts: result.attempts });
});

router.get('/admin/users', adminOnly, async (req, res) => {
  const page = z.coerce.number().int().min(1).max(10000).parse(req.query.page || 1);
  const [users, total] = await Promise.all([
    User.find().select('name email mode riskLevel role practiceTrades createdAt').sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50),
    User.countDocuments(),
  ]);
  res.json({ users, total, page, pages: Math.ceil(total / 50) });
});
export const lessonInput = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(80), language: z.enum(['en', 'hi', 'gu']),
  title: z.string().trim().min(1).max(150), text: z.string().trim().min(20).max(12000),
  quiz: z.array(z.object({ question: z.string().trim().min(1).max(300), options: z.array(z.string().trim().min(1).max(200)).min(2).max(4),
    answer: z.number().int().min(0).max(3), explanation: z.string().trim().min(1).max(500) })
    .refine((item) => item.answer < item.options.length, { message: 'The correct answer must be a listed option' })).length(3) });
router.post('/admin/lessons', adminOnly, async (req, res) => res.status(201).json(await Lesson.create(lessonInput.parse(req.body))));
router.post('/admin/prices/import', adminOnly, async (req, res) => {
  const { csv } = z.object({ csv: z.string().min(10).max(1800000) }).parse(req.body);
  const report = await importPrices(csv);
  const io = req.app.get('io');
  if (io) { await startReplay(io, Math.max(500, Number(process.env.REPLAY_INTERVAL_MS || 8000))); io.emit('prices', Object.fromEntries(symbols().map((symbol) => [symbol, history(symbol).at(-1)]))); io.emit('replay-status', replayStatus()); }
  res.json(report);
});

export default router;
