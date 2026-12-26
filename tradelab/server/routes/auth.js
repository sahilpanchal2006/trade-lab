import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { z } from 'zod';
import { riskProfile } from '../services/planning.js';

const router = Router();
const MODES = ['beginner', 'expert'];
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });

export const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, mode: u.mode,
  virtualCash: u.virtualCash, practiceTrades: u.practiceTrades,
  riskLevel: u.riskLevel, riskScore: u.riskScore, role: u.role,
  language: u.language, watchlist: u.watchlist, dailyTradeCount: u.dailyTradeCount,
  tradeDay: u.tradeDay, recentLossAt: u.recentLossAt,
});

function sendLogin(res, user, status = 200) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(status).json({ user: publicUser(user) });
}

router.post('/register', limiter, async (req, res) => {
  const { name, email, password, mode, language } = z.object({
    name: z.string().trim().min(1).max(80), email: z.email().max(254),
    password: z.string().min(8).max(128), mode: z.enum(MODES).default('beginner'),
    language: z.enum(['en', 'hi', 'gu']).default('en'),
  }).parse(req.body);
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string'
      || !name.trim() || !email.includes('@') || password.length < 8) {
    return res.status(400).json({ message: 'Enter a name, an email and 8 or more characters' });
  }
  const start = MODES.includes(mode) ? mode : 'beginner';
  if (await User.exists({ email: email.toLowerCase().trim() })) {
    return res.status(409).json({ message: 'This email is already registered' });
  }
  const user = await User.create({
    name, email, mode: start, language,
    password: await bcrypt.hash(password, 12),
    virtualCash: start === 'expert' ? 100000 : 10000,
  });
  sendLogin(res, user, 201);
});

router.post('/login', limiter, async (req, res) => {
  const { email, password, mode } = z.object({
    email: z.email().max(254), password: z.string().min(1).max(128), mode: z.enum(MODES).optional(),
  }).parse(req.body);
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter email and password' });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  if (MODES.includes(mode) && mode !== user.mode) { // mode picked on the login page
    user.mode = mode;
    await user.save();
  }
  sendLogin(res, user);
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/mode', protect, async (req, res) => {
  const mode = req.body?.mode;
  if (!MODES.includes(mode)) return res.status(400).json({ message: 'Unknown mode' });
  req.user.mode = mode;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

router.post('/logout', (req, res) => res.clearCookie('token').json({ ok: true }));

router.patch('/preferences', protect, async (req, res) => {
  const settings = z.object({
    language: z.enum(['en', 'hi', 'gu']).optional(),
    watchlist: z.array(z.string().min(1).max(40)).max(30).optional(),
  }).strict().parse(req.body);
  if (settings.watchlist && req.user.mode === 'beginner' && settings.watchlist.length > 1) {
    return res.status(403).json({ message: 'Beginner Mode uses one practice stock' });
  }
  Object.assign(req.user, settings);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});
router.post('/risk-quiz', protect, async (req, res) => {
  const { answers } = z.object({ answers: z.array(z.number().int().min(1).max(3)).length(5) }).parse(req.body);
  const profile = riskProfile(answers);
  req.user.riskAnswers = answers; req.user.riskScore = profile.score; req.user.riskLevel = profile.riskLevel;
  await req.user.save();
  res.json({ user: publicUser(req.user), ...profile });
});

export default router;
