import http from 'node:http';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import User from './models/User.js';
import { createApp } from './app.js';
import { startReplay, stopReplay, snapshot, replayStatus } from './services/replay.js';
import { seedLessons } from './data/lessons.js';
import { allowedOrigin } from './services/origin.js';

export async function startServer({ mongoUri = process.env.MONGO_URI, port = Number(process.env.PORT || 5000), replayEveryMs = Number(process.env.REPLAY_INTERVAL_MS || 8000) } = {}) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || !mongoUri) throw new Error('Set MONGO_URI and a JWT_SECRET of at least 32 characters');
  await mongoose.connect(mongoUri);
  await seedLessons();
  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, { allowRequest: (req, callback) => {
    callback(null, allowedOrigin(req.headers.origin, req.headers.host));
  } });
  app.set('io', io);
  io.use(async (socket, next) => {
    try {
      const match = /(?:^|;\s*)token=([^;]+)/.exec(socket.handshake.headers.cookie || '');
      const { id } = jwt.verify(match?.[1], process.env.JWT_SECRET);
      if (!await User.exists({ _id: id })) throw new Error('Missing user');
      await socket.join(`user:${id}`); next();
    } catch { next(new Error('Please log in')); }
  });
  io.on('connection', (socket) => { socket.emit('prices', snapshot()); socket.emit('replay-status', replayStatus()); });
  await startReplay(io, Math.max(500, replayEveryMs));
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, process.env.HOST || '0.0.0.0', resolve); });
  console.log(`TradeLab server on http://localhost:${server.address().port}`);
  const stop = async () => { stopReplay(); await new Promise((resolve) => io.close(resolve)); await mongoose.disconnect(); };
  return { app, server, io, stop };
}
