import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false }, // hashed, never sent out
  mode: { type: String, enum: ['beginner', 'expert'], default: 'beginner' },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  virtualCash: { type: Number, default: 10000 },
  practiceTrades: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
