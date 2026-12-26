import { api, rupees } from '../api.js';

export default function TradeList({ trades, prices, onDone }) {
  if (!trades.length) return <p className="text-sm">No trades yet. Your first trade will show here.</p>;
  const close = async (id) => { await api(`/trades/${id}/close`, 'POST').catch(() => {}); onDone(); };
  return (
    <table className="w-full text-left text-sm">
      <thead><tr className="border-b border-current/20"><th className="py-1">Stock</th><th>Shares</th><th>Entry</th><th>Stop-loss</th><th>Result</th><th /></tr></thead>
      <tbody>
        {trades.slice(0, 6).map((t) => {
          const open = t.status === 'open';
          const result = open ? ((prices[t.symbol]?.close ?? t.entry) - t.entry) * t.qty : t.netProfit;
          return (
            <tr key={t._id} className="border-b border-current/10 tabular-nums">
              <td className="py-2">{t.symbol}</td><td>{t.qty}{t.leverage > 1 && ` (${t.leverage}x)`}</td>
              <td>{rupees(t.entry, 2)}</td><td>{t.stopLoss ? rupees(t.stopLoss, 2) : 'None'}</td>
              <td className={result >= 0 ? 'text-emerald-600' : 'text-red-500'}>{rupees(result, 2)}</td>
              <td>{open ? <button onClick={() => close(t._id)} className="underline">Sell</button> : `Closed by ${t.closedBy}`}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
