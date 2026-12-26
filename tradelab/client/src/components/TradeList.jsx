import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { ErrorNotice, Empty } from './UI.jsx';

export default function TradeList({ trades, prices, onDone }) {
  const { t } = useTranslation();
  const [pending, setPending] = useState(''), [error, setError] = useState('');
  if (!trades.length) return <Empty>{t('noTrades')}</Empty>;
  return <><ErrorNotice error={error} /><div className="table-scroll"><table><thead><tr>{['stock', 'qty', 'entry', 'stopLoss', 'profitLoss', 'actions'].map((key) => <th key={key}>{t(key)}</th>)}</tr></thead><tbody>
    {trades.slice(0, 30).map((trade) => {
      const open = trade.status === 'open';
      const result = open ? ((prices[trade.symbol]?.close ?? trade.entry) - trade.entry) * trade.qty : trade.netProfit;
      return <tr key={trade._id}><td><b>{trade.symbol}</b><small className="block muted">{t(trade.product)}</small></td><td>{trade.qty}{trade.leverage > 1 && ` (${trade.leverage}x)`}</td>
        <td>{rupees(trade.entry, 2)}</td><td>{trade.stopLoss ? rupees(trade.stopLoss, 2) : t('none')}</td>
        <td className={result >= 0 ? 'gain' : 'danger'}>{rupees(result, 2)}<small className="block muted">{t(open ? 'unrealized' : 'afterCharges')}</small></td>
        <td>{open ? <button disabled={pending === trade._id} className="text-button" onClick={async () => {
          setPending(trade._id); setError('');
          try { await api(`/trades/${trade._id}/close`, 'POST'); await onDone(); } catch (err) { setError(err.message); } finally { setPending(''); }
        }}>{pending === trade._id ? t('saving') : t('sell')}</button> : t(`closedBy.${trade.closedBy}`)}</td></tr>;
    })}</tbody></table></div></>;
}
