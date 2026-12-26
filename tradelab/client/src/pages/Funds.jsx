import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, Panel, Empty, ErrorNotice } from '../components/UI.jsx';

function NavHistory({ fund }) {
  const points = fund.history.slice(0, 90).reverse().map((row) => row.nav);
  const low = Math.min(...points), high = Math.max(...points), span = high - low || 1;
  return <svg className="nav-chart" viewBox="0 0 300 100" role="img" aria-label={fund.name}><polyline fill="none" stroke="currentColor" strokeWidth="2.5"
    points={points.map((value, i) => `${i / Math.max(1, points.length - 1) * 298 + 1},${95 - (value - low) / span * 90}`).join(' ')} /></svg>;
}
export default function Funds() {
  const { t } = useTranslation(), { user } = useAuth();
  const [results, setResults] = useState(null), [funds, setFunds] = useState([]), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const limit = user.mode === 'expert' ? 3 : 1;
  async function select(code) {
    if (funds.some((fund) => fund.code === String(code))) return;
    setBusy(true); setError('');
    try { const fund = await api(`/funds/${code}`); setFunds((old) => limit === 1 ? [fund] : [...old.slice(-2), fund]); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <div className="page-stack"><PageHeader title={t('funds')} description={t(user.mode === 'expert' ? 'fundsCompareDescription' : 'fundsDescription')} />
    <Panel><form className="inline-form" onSubmit={async (event) => {
      event.preventDefault(); const query = new FormData(event.currentTarget).get('query'); setBusy(true); setError('');
      try { setResults(await api(`/funds/search?q=${encodeURIComponent(query)}`)); } catch (err) { setError(err.message); } finally { setBusy(false); }
    }}><label className="grow">{t('fundSearch')}<input className="field" name="query" minLength="2" maxLength="100" placeholder={t('fundSearchExample')} required /></label><button className="btn" disabled={busy}>{busy ? t('loading') : t('search')}</button></form>
      <ErrorNotice error={error} />{results?.length === 0 && <Empty>{t('noFunds')}</Empty>}
      {results?.length > 0 && <div className="search-results">{results.map((fund) => <button className="search-result" key={fund.schemeCode} disabled={busy || funds.some((item) => item.code === String(fund.schemeCode))} onClick={() => select(fund.schemeCode)}>
        <span>{fund.schemeName}<small className="block muted">{fund.schemeCode}</small></span><span className="text-button">{t('view')}</span></button>)}</div>}</Panel>
    {funds.length > 0 && <div className="fund-grid">{funds.map((fund) => <Panel key={fund.code}><div className="flex justify-between gap-3"><h2>{fund.name}</h2><button className="text-button" aria-label={t('remove')} onClick={() => setFunds((old) => old.filter((item) => item.code !== fund.code))}>×</button></div>
      <p className="muted text-sm">{fund.category}</p><p className="big-number mt-4">{rupees(fund.nav, 2)}</p><p className="muted text-sm">NAV · {fund.asOf}</p><NavHistory fund={fund} />
      <dl className="facts">{[['oneYear', 'oneYear'], ['threeYear', 'threeYear'], ['fiveYear', 'fiveYear']].map(([key, label]) => <div key={key}><dt>{t(label)}</dt><dd>{fund.returns[key] == null ? t('notEnoughHistory') : `${fund.returns[key].toFixed(2)}%`}</dd></div>)}</dl>
      <p className="muted text-sm mt-4">{t('schemeCode')}: {fund.code} · <a href="https://www.mfapi.in" target="_blank" rel="noreferrer">MFapi.in</a></p></Panel>)}</div>}
    <p className="notice">{t('pastReturns')}</p>
  </div>;
}
