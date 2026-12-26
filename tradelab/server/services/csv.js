const required = ['symbol', 'date', 'open', 'high', 'low', 'close', 'volume'];

function rowsFromCsv(input) {
  const rows = [], row = [];
  let field = '', quoted = false;
  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (char === '"') {
      if (quoted && input[index + 1] === '"') { field += '"'; index++; } else quoted = !quoted;
    } else if (!quoted && (char === ',' || char === '\n')) {
      row.push(field.trim()); field = '';
      if (char === '\n') { if (row.some(Boolean)) rows.push([...row]); row.length = 0; }
    } else if (char !== '\r') field += char;
  }
  if (quoted) throw new Error('CSV has an unclosed quoted field');
  row.push(field.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function parsePriceCsv(input, now = new Date()) {
  const [header, ...rows] = rowsFromCsv(input.replace(/^\uFEFF/, ''));
  const keys = header?.map((key) => key.toLowerCase());
  if (!keys || required.some((key) => !keys.includes(key))) throw new Error(`CSV needs these columns: ${required.join(',')}`);
  const cutoff = new Date(now.getTime() - 30 * 86400000);
  const candles = [], rejected = [];
  let tooRecent = 0;
  rows.forEach((values, index) => {
    const row = Object.fromEntries(keys.map((key, column) => [key, values[column] || '']));
    row.symbol = row.symbol.toUpperCase();
    if (row.time) row.date = `${row.date}T${row.time}`;
    const parsedDate = new Date(row.date);
    const validDay = /^\d{4}-\d{2}-\d{2}$/.test(row.date) && Number.isFinite(+parsedDate) && parsedDate.toISOString().startsWith(row.date);
    const validTime = /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(row.date) && Number.isFinite(+parsedDate);
    for (const key of ['open', 'high', 'low', 'close', 'volume']) row[key] = Number(row[key]);
    if (!/^[A-Z0-9^][A-Z0-9._^-]{0,39}$/.test(row.symbol) || !(validDay || validTime)
      || !['open', 'high', 'low', 'close'].every((key) => Number.isFinite(row[key]) && row[key] > 0)
      || !Number.isFinite(row.volume) || row.volume < 0 || row.high < Math.max(row.open, row.close)
      || row.low > Math.min(row.open, row.close) || row.high < row.low) {
      rejected.push({ row: index + 2, message: 'Invalid symbol, date, OHLC range or volume' }); return;
    }
    if (parsedDate > cutoff) { tooRecent++; return; }
    candles.push({ symbol: row.symbol, date: validDay ? row.date : parsedDate.toISOString(),
      open: row.open, high: row.high, low: row.low, close: row.close, volume: row.volume });
  });
  return { candles, rejected, tooRecent, total: rows.length, cutoff: cutoff.toISOString() };
}
