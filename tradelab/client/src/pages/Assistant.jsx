import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api.js';
import { useResource } from '../hooks/useResource.js';
import { useLive } from '../hooks/useLive.jsx';
import { PageHeader, Panel, ErrorNotice } from '../components/UI.jsx';

export default function Assistant() {
  const { t } = useTranslation(), { prices } = useLive();
  const { data: status, error } = useResource('/integrations');
  const [question, setQuestion] = useState(''), [answer, setAnswer] = useState(null), [failure, setFailure] = useState(''), [busy, setBusy] = useState(false);
  return <div className="page-stack"><PageHeader title={t('assistant')} description={t('assistantDescription')} /><ErrorNotice error={error || failure} />
    {status && !status.ai && <p className="notice">{t('aiNotConfigured')}</p>}
    <div className="two-column"><Panel title={t('askQuestion')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setFailure(''); setAnswer(null);
      try { setAnswer(await api('/assistant', 'POST', { question, ...Object.fromEntries(new FormData(event.currentTarget)) })); }
      catch (err) { setFailure(err.message); } finally { setBusy(false); }
    }}><label>{t('symbol')}<select className="field" name="symbol">{Object.keys(prices).map((symbol) => <option key={symbol}>{symbol}</option>)}</select></label>
      <label>{t('question')}<textarea className="field" name="question" value={question} onChange={(event) => setQuestion(event.target.value)} rows="5" minLength="3" maxLength="1500" required /></label>
      <div className="flex flex-wrap gap-2">{['assistantPromptRisk', 'assistantPromptCharges', 'assistantPromptPlan'].map((key) => <button className="chip" type="button" key={key} onClick={() => setQuestion(t(key))}>{t(key)}</button>)}</div>
      <p className="muted text-sm">{t('assistantPrivacy')}</p><button className="btn" disabled={busy || !status?.ai}>{busy ? t('thinking') : t('explain')}</button></form></Panel>
      <Panel title={t('explanation')}>{answer ? <><div className="assistant-answer" role="status">{answer.answer}</div><p className="muted text-sm mt-4">{answer.source} · {answer.context.symbol} · {answer.context.asOf}</p></> : <p className="muted">{t('assistantEmpty')}</p>}</Panel></div>
  </div>;
}
