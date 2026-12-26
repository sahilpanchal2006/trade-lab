import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../hooks/useLive.jsx';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, Metric, Loading, ErrorNotice, Empty } from '../components/UI.jsx';

export default function Portfolio() {
  const { t } = useTranslation(), { user } = useAuth(), { prices } = useLive();
  const { data, loading, error, reload } = useResource('/holdings');
  const [type, setType] = useState('stock'), [failure, setFailure] = useState(''), [busy, setBusy] = useState(false);
  const expert = user.mode === 'expert';
  return <div className="page-stack"><PageHeader title={t('portfolio')} description={t('portfolioDescription')}><button className="btn secondary" onClick={reload}>{t('refresh')}</button></PageHeader>
    <ErrorNotice error={error || failure} />{loading && !data && <Loading />}
    {data && <div className="stats-grid"><Metric label={t('totalValue')}>{rupees(data.totalValue, 2)}</Metric><Metric label={t('invested')}>{rupees(data.cost, 2)}</Metric>
      <Metric label={t('profitLoss')} tone={data.profit >= 0 ? 'gain' : 'danger'}>{rupees(data.profit, 2)} <small>({data.profitPct}%)</small></Metric>
      {expert && <Metric label={t('diversification')}>{data.diversificationScore} / 100</Metric>}</div>}
    <div className="two-column"><Panel title={t('addHolding')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setFailure('');
      const form = event.currentTarget;
      try { await api('/holdings', 'POST', Object.fromEntries(new FormData(form))); form.reset(); setType('stock'); await reload(); }
      catch (err) { setFailure(err.message); } finally { setBusy(false); }
    }}><label>{t('holdingType')}<select name="type" className="field" value={type} onChange={(event) => setType(event.target.value)}><option value="stock">{t('stock')}</option><option value="fund">{t('mutualFund')}</option></select></label>
      <label>{type === 'stock' ? t('symbol') : t('schemeCode')}{type === 'stock' ? <select name="code" className="field" required>{Object.keys(prices).map((symbol) => <option key={symbol}>{symbol}</option>)}</select>
        : <input className="field" name="code" inputMode="numeric" pattern="[0-9]{5,8}" required placeholder="125497" />}</label>
      <label>{t('sector')}<select className="field" name="sector">{['technology', 'banking', 'healthcare', 'index', 'diversified', 'other'].map((sector) => <option key={sector} value={sector}>{t(sector)}</option>)}</select></label>
      <div className="form-grid"><label>{t('quantity')}<input name="qty" className="field" type="number" min="0.000001" step="any" required /></label><label>{t('buyPrice')}<input name="buyPrice" className="field" type="number" min="0.000001" step="any" required /></label></div>
      <button className="btn" disabled={busy}>{busy ? t('saving') : t('addHolding')}</button><p className="muted text-sm">{t('holdingsSeparate')}</p></form></Panel>
    <Panel title={expert ? t('sectorSplit') : t('holdings')}>
      {expert && data?.sectors?.map((sector) => <div className="sector-row" key={sector.name}><div className="flex justify-between"><span>{t(sector.name, { defaultValue: sector.name })}</span><b>{sector.weight}%</b></div><div className="bar-track"><div style={{ width: `${sector.weight}%` }} /></div></div>)}
      {!data?.holdings?.length && !loading && <Empty>{t('noHoldings')}</Empty>}
      <p className="muted text-sm">{t('valuationSource')}</p></Panel></div>
    {data?.holdings?.length > 0 && <Panel title={t('holdings')}><div className="table-scroll"><table><thead><tr>{['name', 'quantity', 'buyPrice', 'currentPrice', 'totalValue', 'profitLoss', 'actions'].map((key) => <th key={key}>{t(key)}</th>)}</tr></thead><tbody>
      {data.holdings.map((holding) => <tr key={holding._id}><td><b>{holding.name}</b><small className="block muted">{t(holding.source, { defaultValue: holding.source })} · {holding.asOf || '—'}</small></td><td>{holding.qty}</td><td>{rupees(holding.buyPrice, 2)}</td><td>{rupees(holding.currentPrice, 2)}</td><td>{rupees(holding.value, 2)}</td><td className={holding.profit >= 0 ? 'gain' : 'danger'}>{rupees(holding.profit, 2)}</td><td><button className="text-button danger" disabled={busy} onClick={async () => {
        setBusy(true); setFailure(''); try { await api(`/holdings/${holding._id}`, 'DELETE'); await reload(); } catch (err) { setFailure(err.message); } finally { setBusy(false); }
      }}>{t('delete')}</button></td></tr>)}</tbody></table></div></Panel>}
  </div>;
}
