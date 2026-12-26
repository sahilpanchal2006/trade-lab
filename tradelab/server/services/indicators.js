// Simple moving average
export const sma = (v, n) => v.map((_, i) =>
  i < n - 1 ? null : v.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n);

// Exponential moving average
export const ema = (v, n) => {
  const k = 2 / (n + 1);
  let last = v[0];
  return v.map((x) => (last = x * k + last * (1 - k)));
};

export const macd = (v) => {
  const slow = ema(v, 26);
  const line = ema(v, 12).map((x, i) => x - slow[i]);
  return { line, signal: ema(line, 9) };
};

// RSI with Wilder smoothing
export function rsi(v, n = 14) {
  const out = v.map(() => null);
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < v.length; i++) {
    const up = Math.max(v[i] - v[i - 1], 0);
    const down = Math.max(v[i - 1] - v[i], 0);
    if (i <= n) { gain += up / n; loss += down / n; }
    else { gain = (gain * (n - 1) + up) / n; loss = (loss * (n - 1) + down) / n; }
    if (i >= n) out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  }
  return out;
}
