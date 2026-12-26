import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import authRoutes from './routes/auth.js';
import tradeRoutes from './routes/trades.js';
import marketRoutes from './routes/market.js';
import workspaceRoutes from './routes/workspace.js';
import intelligenceRoutes from './routes/intelligence.js';
import reportRoutes from './routes/reports.js';
import { replayStatus } from './services/replay.js';
import { allowedOrigin } from './services/origin.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (!allowedOrigin(origin, req.get('host'))) return res.status(403).json({ message: 'This request origin is not allowed' });
    }
    res.setHeader('Cache-Control', req.path.startsWith('/api') ? 'no-store' : 'no-cache');
    next();
  });
  app.get('/api/health', (req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503)
    .json({ ok: mongoose.connection.readyState === 1, replay: replayStatus() }));
  app.use('/api/auth', authRoutes);
  app.use('/api/trades', tradeRoutes);
  app.use('/api', marketRoutes);
  app.use('/api', workspaceRoutes);
  app.use('/api', intelligenceRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));
  const dist = path.resolve(import.meta.dirname, '../client/dist');
  app.use(express.static(dist));
  app.get('/{*page}', (req, res) => fs.existsSync(path.join(dist, 'index.html'))
    ? res.sendFile(path.join(dist, 'index.html'))
    : res.status(404).send('Start the Vite client with npm run dev, or build with npm run build.'));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ZodError) return res.status(400).json({ message: 'Please check the form values',
      fields: err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })) });
    if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
    if (err.code === 11000) return res.status(409).json({ message: 'This item already exists' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'Please check the form values' });
    const status = err.status >= 400 && err.status < 600 ? err.status : 500;
    if (status === 500) console.error(err.message);
    res.status(status).json({ message: status === 500 ? 'Something went wrong. Please try again.' : err.message });
  });
  return app;
}
