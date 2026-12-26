import mongoose from 'mongoose';

const candleSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  open: Number, high: Number, low: Number, close: Number, volume: Number,
});
candleSchema.index({ symbol: 1, date: 1 }, { unique: true });

export default mongoose.model('Candle', candleSchema);
