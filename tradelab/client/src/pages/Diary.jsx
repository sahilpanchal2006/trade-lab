import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useLive } from '../hooks/useLive.jsx';
import { PageHeader, Panel, ErrorNotice, Empty, DownloadButton } from '../components/UI.jsx';

function Entry({ trade, reload }) {
  const { t } = useTranslation();
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [saved, setSaved] = useState(false);
  return <Panel><div className="flex flex-wrap justify-between gap-3"><div><h2>{trade.symbol}</h2><p className="muted text-sm">{new Date(trade.closedAt || trade.updatedAt).toLocaleString()} · {t(`closedBy.${trade.closedBy}`)}</p></div>
    <strong className={trade.netProfit >= 0 ? 'gain' : 'danger'}>{rupees(trade.netProfit, 2)}</strong></div>
    <p className="mt-4"><b>{t('whyBuy')}: </b>{trade.note || t('noNote')}</p>
    <p className="muted text-sm mt-2">{t('qty')}: {trade.qty} · {t('entry')}: {rupees(trade.entry, 2)} · {t('exit')}: {rupees(trade.exit, 2)} · {t('charges')}: {rupees(trade.charges, 2)}</p>
    <form className="form-stack mt-4" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError(''); setSaved(false);
      try { await api(`/trades/${trade._id}/diary`, 'PATCH', { learned: new FormData(event.currentTarget).get('learned') }); setSaved(true); await reload(); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}><label>{t('whatLearned')}<textarea className="field" name="learned" defaultValue={trade.learned} maxLength="1000" rows="3" /></label>
      <div><button className="btn secondary" disabled={busy}>{busy ? t('saving') : t('saveReflection')}</button>{saved && <span className="gain ml-3" role="status">{t('saved')}</span>}</div><ErrorNotice error={error} /></form>
  </Panel>;
}
export default function Diary() {
  const { t } = useTranslation(), { trades, reload } = useLive();
  const [query, setQuery] = useState('');
  const closed = trades.filter((trade) => trade.status === 'closed' && trade.symbol.toLowerCase().includes(query.toLowerCase()));
  return <div className="page-stack"><PageHeader title={t('diary')} description={t('diaryDescription')}><DownloadButton path="/reports/trades.pdf" filename="tradelab-trades.pdf">{t('tradeReport')}</DownloadButton></PageHeader>
    <label className="max-w-sm">{t('filterSymbol')}<input className="field" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
    {closed.length === 0 && <Empty>{t('noClosedTrades')}</Empty>}{closed.map((trade) => <Entry key={trade._id} trade={trade} reload={reload} />)}
  </div>;
}
