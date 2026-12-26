import mongoose from 'mongoose';
import { seedData } from '../services/seedData.js';
if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI');
await mongoose.connect(process.env.MONGO_URI);
try {
  const result = await seedData();
  console.log(`Added or preserved ${result.candles} synthetic candles and ${result.users} demo accounts. Existing cash and trades were kept.`);
} finally { await mongoose.disconnect(); }
