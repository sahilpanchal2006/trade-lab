import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, Panel, ErrorNotice, Metric } from '../components/UI.jsx';

export default function RiskProfile() {
  const { t } = useTranslation(), { user, riskQuiz } = useAuth();
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false);
  return <div className="page-stack"><PageHeader title={t('riskProfile')} description={t('riskDescription')} />
    <div className="two-column"><Panel title={t('fiveQuestions')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError(''); setSaved(false);
      const form = new FormData(event.currentTarget);
      try { await riskQuiz([1, 2, 3, 4, 5].map((index) => Number(form.get(`q${index}`)))); setSaved(true); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}>{[1, 2, 3, 4, 5].map((index) => <fieldset key={index} className="quiz-question"><legend>{t(`risk.q${index}`)}</legend>
      {[1, 2, 3].map((score) => <label className="radio-row" key={score}><input type="radio" name={`q${index}`} value={score} required />{t(`risk.q${index}a${score}`)}</label>)}
    </fieldset>)}<button className="btn" disabled={busy}>{busy ? t('saving') : t('saveRisk')}</button><ErrorNotice error={error} />{saved && <p className="notice notice-success" role="status">{t('profileSaved')}</p>}</form></Panel>
    <Panel title={t('yourProfile')}><div className="stats-grid"><Metric label={t('riskLevel')}>{t(user.riskLevel)}</Metric><Metric label={t('quizScore')}>{user.riskScore || '—'} / 15</Metric></div>
      <p className="mt-5">{t('riskLimitExplanation', { percent: { low: 1, medium: 1.5, high: 2 }[user.riskLevel] })}</p>
      <p className="muted mt-4">{t('riskQuizExplanation')}</p><p className="muted mt-4">{t('optimizerRiskExplanation')}</p>
    </Panel></div></div>;
}
