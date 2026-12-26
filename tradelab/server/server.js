import http from 'node:http';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import tradeRoutes from './routes/trades.js';
import marketRoutes from './routes/market.js';
import { startReplay } from './services/replay.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('trust proxy', 1); // needed on hosting sites such as Render
app.use(helmet());
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api', marketRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// After "npm run build", Express also serves the React website
const dist = path.resolve(import.meta.dirname, '../client/dist');
app.use(express.static(dist));
app.get('/{*page}', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

// Socket.IO uses the same login cookie
io.use((socket, next) => {
  try {
    const token = /(?:^|;\s*)token=([^;]+)/.exec(socket.handshake.headers.cookie ?? '')[1];
    socket.join(`user:${jwt.verify(token, process.env.JWT_SECRET).id}`);
    next();
  } catch {
    next(new Error('Please log in'));
  }
});

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) throw new Error('Set MONGO_URI and JWT_SECRET');
await mongoose.connect(process.env.MONGO_URI);
await startReplay(io);
const port = process.env.PORT || 5000;
server.listen(port, () => console.log(`TradeLab server on http://localhost:${port}`));
