import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false }, // hashed, never sent out
  mode: { type: String, enum: ['beginner', 'expert'], default: 'beginner' },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  riskScore: { type: Number, default: 0 },
  riskAnswers: { type: [Number], default: [] },
  language: { type: String, enum: ['en', 'hi', 'gu'], default: 'en' },
  watchlist: { type: [String], default: ['DEMO-IT'] },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  virtualCash: { type: Number, default: 10000 },
  practiceTrades: { type: Number, default: 0 },
  tradeDay: String,
  dailyTradeCount: { type: Number, default: 0 },
  recentLossAt: Date,
}, { timestamps: true });

export default mongoose.model('User', userSchema);
