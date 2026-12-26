import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, Panel, ErrorNotice } from '../components/UI.jsx';
import RiskResult from '../components/RiskResult.jsx';
import Term from '../components/Term.jsx';

export default function Calculator() {
  const { t } = useTranslation(), { user } = useAuth();
  const [result, setResult] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  return <div className="page-stack"><PageHeader title={t('calculator')} description={t('calculatorDescription')} />
    <div className="two-column"><Panel title={t('tradeInputs')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError(''); setResult(null);
      try { setResult(await api('/calculator', 'POST', Object.fromEntries(new FormData(event.currentTarget)))); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}><div className="form-grid">{[['entry', 500], ['stopLoss', 495], ['target', 510], ['qty', 20], ['money', user.virtualCash], ['maxLoss', 100]].map(([name, value]) => <label key={name}>{t(name)}<input className="field" name={name} type="number" step={name === 'qty' ? 1 : 'any'} min={name === 'qty' ? 1 : '0.01'} defaultValue={value} required /></label>)}
      <label>{t('product')}<select name="product" className="field"><option value="intraday">{t('intraday')}</option><option value="delivery">{t('delivery')}</option></select></label>
      <label>{t('leverage')}<select name="leverage" className="field">{(user.mode === 'expert' ? [1, 2, 3, 4, 5] : [1]).map((value) => <option key={value} value={value}>{value}x</option>)}</select></label></div>
      <button className="btn" disabled={busy}>{busy ? t('loading') : t('calculateRisk')}</button><ErrorNotice error={error} /></form></Panel>
      <Panel title={t('lossBeforeProfit')}>{result ? <RiskResult result={result} /> : <p className="muted">{t('calculatorEmpty')}</p>}<div className="term-list mt-5"><Term name="stopLoss" /><Term name="leverage" /><Term name="charges" /></div></Panel></div>
  </div>;
}
