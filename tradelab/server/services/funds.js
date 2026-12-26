import { fetchJson, fail } from './errors.js';

const cache = new Map();
async function cached(path) {
  const found = cache.get(path);
  if (found && found.expires > Date.now()) return found.data;
  const data = await fetchJson(`https://api.mfapi.in${path}`);
  if (cache.size > 250) cache.delete(cache.keys().next().value);
  cache.set(path, { data, expires: Date.now() + 86400000 });
  return data;
}
export const searchFunds = (query) => cached(`/mf/search?q=${encodeURIComponent(query)}`);

export function normalizeNav(rows) {
  return rows.flatMap((row) => {
    const parts = /^(\d{2})-(\d{2})-(\d{4})$/.exec(row.date);
    const nav = Number(row.nav);
    return parts && Number.isFinite(nav) && nav > 0 ? [{ date: `${parts[3]}-${parts[2]}-${parts[1]}`, nav }] : [];
  }).sort((a, b) => b.date.localeCompare(a.date));
}
export function fundReturn(history, years) {
  if (!history.length) return null;
  const latest = history[0];
  const cutoff = new Date(`${latest.date}T00:00:00Z`);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - years);
  const previous = history.find((row) => row.date <= cutoff.toISOString().slice(0, 10));
  if (!previous) return null;
  const elapsed = (Date.parse(latest.date) - Date.parse(previous.date)) / (365.25 * 86400000);
  return ((latest.nav / previous.nav) ** (1 / elapsed) - 1) * 100;
}
export async function getFund(code) {
  if (!/^\d{5,8}$/.test(String(code))) throw fail(400, 'Enter a valid mutual fund scheme code');
  const data = await cached(`/mf/${code}`);
  const history = normalizeNav(data.data || []);
  if (!history.length || !data.meta) throw fail(404, 'Mutual fund not found');
  return { code: String(code), name: data.meta.scheme_name, category: data.meta.scheme_category,
    fundHouse: data.meta.fund_house, nav: history[0].nav, asOf: history[0].date,
    returns: { oneYear: fundReturn(history, 1), threeYear: fundReturn(history, 3), fiveYear: fundReturn(history, 5) },
    history: history.slice(0, 1000), source: 'MFapi.in', fetchedAt: new Date().toISOString() };
}
