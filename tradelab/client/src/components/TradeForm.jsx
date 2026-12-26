import { useState } from 'react';
import { api, rupees } from '../api.js';

export default function TradeForm({ mode, symbol, price, onDone }) {
  const [message, setMessage] = useState(null);
  const beginner = mode === 'beginner';

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const { trade, warning } = await api('/trades', 'POST', { ...form, symbol });
      setMessage({ ok: !warning, text: warning ?? `Bought ${trade.qty} shares at ${rupees(trade.entry, 2)}` });
      onDone();
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Shares<input name="qty" type="number" min="1" defaultValue="2" required className="field mt-1" /></label>
        <label className="text-sm">Type
          <select name="product" className="field mt-1"><option value="intraday">Intraday</option><option value="delivery">Delivery</option></select>
        </label>
        <label className="text-sm">{beginner ? 'Stop-loss (needed)' : 'Stop-loss'}
          <input name="stopLoss" type="number" step="0.05" required={beginner} className="field mt-1" />
        </label>
        <label className="text-sm">Target<input name="target" type="number" step="0.05" className="field mt-1" /></label>
        {!beginner && (
          <label className="text-sm">Margin
            <select name="leverage" className="field mt-1">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}x</option>)}</select>
          </label>
        )}
        <label className={`text-sm ${beginner ? 'col-span-2' : ''}`}>{beginner ? 'Why am I buying this?' : 'Note'}
          <input name="note" maxLength={200} className="field mt-1" />
        </label>
      </div>
      <button className="btn w-full">Buy {symbol} at {price ? rupees(price, 2) : '...'}</button>
      {message && <p role="status" className={`text-sm font-medium ${message.ok ? 'text-emerald-600' : 'text-amber-600'}`}>{message.text}</p>}
    </form>
  );
}
