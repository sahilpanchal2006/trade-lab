import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorNotice } from './UI.jsx';
import RiskResult from './RiskResult.jsx';
import Term from './Term.jsx';
import { localizeMessage } from './messages.js';

export default function TradeForm({ mode, symbol, price, onDone, onLevels }) {
  const { t } = useTranslation(), { user } = useAuth();
  const [message, setMessage] = useState([]), [error, setError] = useState(''), [busy, setBusy] = useState(false), [result, setResult] = useState(null);
  const formRef = useRef(null), beginner = mode === 'beginner';
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage([]);
    try {
      const { trade, warnings = [] } = await api('/trades', 'POST', { ...Object.fromEntries(new FormData(event.currentTarget)), symbol });
      setMessage(warnings.length ? warnings : [t('tradeBought', { qty: trade.qty, price: rupees(trade.entry, 2) })]);
      await onDone();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function calculate() {
    const data = Object.fromEntries(new FormData(formRef.current));
    setBusy(true); setError(''); setResult(null);
    try { setResult(await api('/calculator', 'POST', { ...data, entry: price, money: user.virtualCash, maxLoss: Number(data.maxLoss) || 100 })); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <form ref={formRef} onSubmit={submit} className="form-stack" onChange={() => {
    setResult(null);
    const data = Object.fromEntries(new FormData(formRef.current));
    onLevels?.({ stopLoss: Number(data.stopLoss), target: Number(data.target) });
  }}><div className="form-grid">
    <label>{t('qty')}<input name="qty" type="number" min="1" max="1000000" defaultValue="1" required className="field" /></label>
    <label>{t('product')}<select name="product" className="field"><option value="intraday">{t('intraday')}</option><option value="delivery">{t('delivery')}</option></select></label>
    <label><Term name="stopLoss" />{beginner && <span className="danger"> *</span>}<input name="stopLoss" type="number" step="0.01" min="0.01" required={beginner} className="field" /></label>
    <label>{t('target')}<input name="target" type="number" step="0.01" min="0.01" className="field" /></label>
    {!beginner && <label><Term name="leverage" /><select name="leverage" className="field">{[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number}x</option>)}</select></label>}
    <label>{t('maxLoss')}<input name="maxLoss" type="number" step="0.01" min="0.01" defaultValue={Math.max(1, Math.round(user.virtualCash * ({ low: 0.01, medium: 0.015, high: 0.02 }[user.riskLevel])))} className="field" /></label>
    <label className="col-span-2">{t(beginner ? 'whyBuy' : 'note')}<input name="note" maxLength="500" className="field" /></label>
  </div><button type="button" className="btn secondary" disabled={busy || !price} onClick={calculate}>{t('calculateRisk')}</button>
    <RiskResult result={result} />{result?.safeQty > 0 && <button type="button" className="text-button" onClick={() => { formRef.current.elements.qty.value = result.safeQty; setResult(null); }}>{t('useSafeQuantity', { qty: result.safeQty })}</button>}
    <button className="btn w-full" disabled={busy || !price}>{busy ? t('saving') : t('buyAt', { symbol, price: price ? rupees(price, 2) : '...' })}</button>
    <ErrorNotice error={error} />{message.length > 0 && <div role="status" className="notice">{message.map((value) => <p key={value}>{localizeMessage(value, t)}</p>)}</div>}
    <p className="muted text-sm">{t('dailyReplayNotice')}</p>
  </form>;
}
