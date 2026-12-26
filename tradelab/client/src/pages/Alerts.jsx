import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../hooks/useLive.jsx';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, Loading, ErrorNotice, Empty } from '../components/UI.jsx';

export default function Alerts() {
  const { t } = useTranslation(), { user, preferences } = useAuth(), { prices } = useLive();
  const { data, loading, error, reload } = useResource('/alerts');
  const [busy, setBusy] = useState(false), [failure, setFailure] = useState(''), [saved, setSaved] = useState(false);
  const expert = user.mode === 'expert';
  return <div className="page-stack"><PageHeader title={t('alerts')} description={t('alertsDescription')} /><ErrorNotice error={error || failure} />
    <div className="two-column"><Panel title={t('watchlist')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setFailure(''); setSaved(false);
      try { await preferences({ watchlist: new FormData(event.currentTarget).getAll('symbol') }); setSaved(true); }
      catch (err) { setFailure(err.message); } finally { setBusy(false); }
    }}><p className="muted">{t(expert ? 'watchlistExpert' : 'watchlistBeginner')}</p>
      {Object.keys(prices).map((symbol) => <label className="check-row" key={symbol}><input type={expert ? 'checkbox' : 'radio'} name="symbol" value={symbol} defaultChecked={expert ? user.watchlist?.includes(symbol) : user.watchlist?.[0] === symbol} />
        <span>{symbol}</span><b className="ml-auto">{rupees(prices[symbol].close, 2)}</b></label>)}
      <button className="btn secondary" disabled={busy}>{t('saveWatchlist')}</button>{saved && <p className="gain" role="status">{t('saved')}</p>}</form></Panel>
      <Panel title={t('newAlert')}>{expert ? <form className="form-stack" onSubmit={async (event) => {
        event.preventDefault(); setBusy(true); setFailure('');
        try { await api('/alerts', 'POST', Object.fromEntries(new FormData(event.currentTarget))); await reload(); }
        catch (err) { setFailure(err.message); } finally { setBusy(false); }
      }}><label>{t('symbol')}<select className="field" name="symbol">{Object.keys(prices).map((symbol) => <option key={symbol}>{symbol}</option>)}</select></label>
        <div className="form-grid"><label>{t('direction')}<select className="field" name="direction"><option value="above">{t('above')}</option><option value="below">{t('below')}</option></select></label>
          <label>{t('alertPrice')}<input className="field" name="price" type="number" min="0.01" step="0.01" required /></label></div><button className="btn" disabled={busy}>{t('createAlert')}</button><p className="muted text-sm">{t('alertDelivery')}</p></form>
        : <p className="notice">{t('alertsExpertOnly')}</p>}</Panel></div>
    <Panel title={t('savedAlerts')}><button className="text-button mb-3" onClick={reload}>{t('refresh')}</button>{loading && <Loading />}{data?.length === 0 && <Empty>{t('noAlerts')}</Empty>}
      {data?.map((alert) => <div className="list-card flex flex-wrap items-center gap-3" key={alert._id}><b>{alert.symbol}</b><span>{t(alert.direction)} {rupees(alert.price, 2)}</span>
        <span className={`badge ${alert.done ? 'badge-green' : ''}`}>{t(alert.done ? 'triggered' : 'active')}</span>{alert.done && <span className="muted text-sm">{rupees(alert.triggeredPrice, 2)} · {new Date(alert.triggeredAt).toLocaleString()}</span>}
        <button className="text-button danger ml-auto" disabled={busy} onClick={async () => { setBusy(true); setFailure(''); try { await api(`/alerts/${alert._id}`, 'DELETE'); await reload(); } catch (err) { setFailure(err.message); } finally { setBusy(false); } }}>{t('delete')}</button></div>)}
    </Panel></div>;
}
