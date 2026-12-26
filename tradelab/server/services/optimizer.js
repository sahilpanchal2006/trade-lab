const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const LIMIT = { low: 12, medium: 18, high: 100 }; // highest yearly ups and downs in %

// Tries many random mixes and keeps the best one inside the user's risk limit
export function optimize(series, riskLevel = 'medium', tries = 5000) {
  const names = Object.keys(series);
  const n = Math.min(...names.map((s) => series[s].length));
  const daily = names.map((s) => {
    const c = series[s].slice(-n).map((x) => x.close);
    return c.slice(1).map((x, i) => x / c[i] - 1);
  });
  const avg = daily.map(mean);
  const cov = daily.map((a, i) => daily.map((b, j) =>
    mean(a.map((x, k) => (x - avg[i]) * (b[k] - avg[j])))));

  let best = null, calm = null;
  for (let t = 0; t < tries; t++) {
    const raw = names.map(() => -Math.log(1 - Math.random()));
    const sum = raw.reduce((a, b) => a + b, 0);
    const w = raw.map((x) => x / sum);
    const yearly = w.reduce((a, x, i) => a + x * avg[i], 0) * 252 * 100;
    const variance = w.reduce((a, x, i) => a + w.reduce((z, q, j) => z + x * q * cov[i][j], 0), 0);
    const risk = Math.sqrt(variance * 252) * 100;
    const mix = { yearly, risk, score: yearly / risk,
      weights: Object.fromEntries(names.map((s, i) => [s, w[i] * 100])) };
    if (!calm || risk < calm.risk) calm = mix;
    if (risk <= LIMIT[riskLevel] && (!best || mix.score > best.score)) best = mix;
  }
  return { ...(best ?? calm), withinLimit: Boolean(best), riskLimit: LIMIT[riskLevel], riskLevel };
}
