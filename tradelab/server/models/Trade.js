import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  symbol: { type: String, required: true },
  product: { type: String, enum: ['intraday', 'delivery'], default: 'intraday' },
  qty: { type: Number, required: true, min: 1 },
  leverage: { type: Number, default: 1 },
  entry: { type: Number, required: true },
  stopLoss: Number,
  target: Number,
  blocked: { type: Number, required: true }, // virtual cash locked in this trade
  exit: Number,
  charges: Number,
  netProfit: Number,
  closedBy: { type: String, enum: ['user', 'stop-loss', 'target', 'session-end', 'margin'] },
  closedAt: Date,
  replayEntryDate: String,
  note: String, // trade diary
  learned: { type: String, default: '', maxlength: 1000 },
  mode: { type: String, enum: ['beginner', 'expert'] },
  status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
}, { timestamps: true });

export default mongoose.model('Trade', tradeSchema);
