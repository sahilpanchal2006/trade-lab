import mongoose from 'mongoose';

const owner = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true };
const goalSchema = new mongoose.Schema({
  user: owner, title: { type: String, required: true, maxlength: 100 },
  amount: { type: Number, required: true, min: 1 }, years: { type: Number, required: true, min: 1, max: 60 },
  returnRate: { type: Number, required: true, min: 0, max: 30 }, monthlySip: { type: Number, required: true },
}, { timestamps: true });
const holdingSchema = new mongoose.Schema({
  user: owner, type: { type: String, enum: ['stock', 'fund'], required: true },
  code: { type: String, required: true }, name: { type: String, required: true, maxlength: 200 },
  sector: { type: String, required: true, maxlength: 80 },
  qty: { type: Number, required: true, min: 0.000001 }, buyPrice: { type: Number, required: true, min: 0.000001 },
}, { timestamps: true });
const alertSchema = new mongoose.Schema({
  user: owner, symbol: { type: String, required: true }, price: { type: Number, required: true, min: 0.01 },
  direction: { type: String, enum: ['above', 'below'], required: true },
  done: { type: Boolean, default: false, index: true }, triggeredAt: Date, triggeredPrice: Number,
}, { timestamps: true });
const quizQuestion = new mongoose.Schema({
  question: { type: String, required: true }, options: { type: [String], required: true },
  answer: { type: Number, required: true, min: 0, max: 3 }, explanation: { type: String, required: true },
}, { _id: false });
const lessonSchema = new mongoose.Schema({
  slug: { type: String, required: true }, language: { type: String, enum: ['en', 'hi', 'gu'], required: true },
  title: { type: String, required: true }, text: { type: String, required: true },
  quiz: { type: [quizQuestion], required: true },
}, { timestamps: true });
lessonSchema.index({ slug: 1, language: 1 }, { unique: true });
const resultSchema = new mongoose.Schema({
  user: owner, lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  score: Number, total: Number, answers: [Number], attempts: { type: Number, default: 0 },
}, { timestamps: true });
resultSchema.index({ user: 1, lesson: 1 }, { unique: true });

export const Goal = mongoose.model('Goal', goalSchema);
export const Holding = mongoose.model('Holding', holdingSchema);
export const Alert = mongoose.model('Alert', alertSchema);
export const Lesson = mongoose.model('Lesson', lessonSchema);
export const QuizResult = mongoose.model('QuizResult', resultSchema);
