import { sma, rsi } from './indicators.js';

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

// Own model: logistic regression that predicts "up" or "not up" for the next day
export function forecast(candles, { rounds = 400, rate = 0.1 } = {}) {
  const c = candles.map((x) => x.close);
  const s10 = sma(c, 10), s30 = sma(c, 30), r = rsi(c);
  const row = (i) => [c[i] / c[i - 1] - 1, c[i] / c[i - 5] - 1, c[i] / s10[i] - 1, s10[i] / s30[i] - 1, r[i] / 100];
  const X = [], y = [];
  for (let i = 30; i < c.length - 1; i++) { X.push(row(i)); y.push(c[i + 1] > c[i] ? 1 : 0); }

  // Oldest 80% for training, newest 20% for testing. Never shuffle dates.
  const cut = Math.floor(X.length * 0.8);
  const mean = X[0].map((_, j) => X.slice(0, cut).reduce((a, v) => a + v[j], 0) / cut);
  const sd = X[0].map((_, j) =>
    Math.sqrt(X.slice(0, cut).reduce((a, v) => a + (v[j] - mean[j]) ** 2, 0) / cut) || 1);
  const scale = (v) => v.map((x, j) => (x - mean[j]) / sd[j]);

  let w = mean.map(() => 0), b = 0;
  const train = X.slice(0, cut).map(scale);
  const predict = (v) => sigmoid(v.reduce((a, x, j) => a + x * w[j], b));
  for (let k = 0; k < rounds; k++) {
    const g = w.map(() => 0); let gb = 0;
    train.forEach((v, i) => { const e = predict(v) - y[i]; v.forEach((x, j) => { g[j] += e * x; }); gb += e; });
    w = w.map((x, j) => x - rate * (g[j] / cut + 0.01 * x));
    b -= rate * gb / cut;
  }

  const test = X.slice(cut).map(scale), ty = y.slice(cut);
  const right = test.filter((v, i) => (predict(v) >= 0.5 ? 1 : 0) === ty[i]).length;
  const upDays = ty.reduce((a, v) => a + v, 0);
  const usual = y.slice(0, cut).reduce((a, v) => a + v, 0) / cut >= 0.5 ? upDays : ty.length - upDays;
  return {
    upChance: predict(scale(row(c.length - 1))) * 100,
    accuracy: (right / ty.length) * 100,
    simpleGuess: (usual / ty.length) * 100, // always guess the more common side
    testedDays: ty.length,
  };
}
