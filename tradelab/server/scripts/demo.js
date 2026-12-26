import { randomBytes } from 'node:crypto';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { seedData } from '../services/seedData.js';
import { startServer } from '../start.js';

if (process.env.NODE_ENV === 'production') throw new Error('The temporary demo database is for local development only');
const database = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
process.env.JWT_SECRET = randomBytes(32).toString('hex');
const mongoUri = database.getUri('tradelab-demo');
await mongoose.connect(mongoUri);
await seedData({ includeAdmin: true });
await mongoose.disconnect();
const runtime = await startServer({ mongoUri });
console.log('Temporary local demo. Data resets when stopped. Accounts: beginner@tradelab.test, expert@tradelab.test, admin@tradelab.test. Password: demo-pass-123');
let stopping = false;
async function stop() { if (stopping) return; stopping = true; await runtime.stop(); await database.stop(); process.exit(0); }
process.on('SIGINT', stop); process.on('SIGTERM', stop);
