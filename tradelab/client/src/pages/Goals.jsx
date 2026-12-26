import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, Loading, ErrorNotice, Empty } from '../components/UI.jsx';
import Term from '../components/Term.jsx';

export default function Goals() {
  const { t } = useTranslation(), { user } = useAuth();
  const { data, loading, error, reload } = useResource('/goals');
  const [busy, setBusy] = useState(false), [failure, setFailure] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setFailure('');
    try { await api('/goals', 'POST', Object.fromEntries(new FormData(event.currentTarget))); await reload(); }
    catch (err) { setFailure(err.message); } finally { setBusy(false); }
  }
  return <div className="page-stack"><PageHeader title={t('goals')} description={t('goalsDescription')} />
    <div className="two-column"><Panel title={t('newGoal')}><form onSubmit={submit} className="form-stack">
      <label>{t('goalTitle')}<input className="field" name="title" maxLength="100" placeholder={t('goalExample')} required /></label>
      <label>{t('targetAmount')}<input className="field" name="amount" type="number" min="1" max="10000000000" defaultValue="201458" required /></label>
      <div className="form-grid"><label>{t('years')}<input className="field" name="years" type="number" min="1" max="60" defaultValue="10" required /></label>
        <label>{t('returnRate')}<input className="field" name="returnRate" type="number" min="0" max="30" step="0.1" defaultValue="10" readOnly={user.mode === 'beginner'} required /></label></div>
      <p className="muted text-sm">{t('sipAssumption')} <Term name="sip" /></p><button className="btn" disabled={busy}>{busy ? t('saving') : t('calculateAndSave')}</button>
    </form><ErrorNotice error={failure} /></Panel>
    <Panel title={t('savedGoals')}><ErrorNotice error={error} />{loading && <Loading />}
      {data?.length === 0 && <Empty>{t('noGoals')}</Empty>}
      {data?.map((goal) => <article className="list-card" key={goal._id}><div className="flex justify-between gap-3"><h3>{goal.title}</h3>
        <button className="text-button danger" disabled={busy} onClick={async () => { setBusy(true); setFailure(''); try { await api(`/goals/${goal._id}`, 'DELETE'); await reload(); } catch (err) { setFailure(err.message); } finally { setBusy(false); } }}>{t('delete')}</button></div>
        <p className="big-number mt-2">{rupees(goal.monthlySip)}<span className="muted text-sm"> / {t('month')}</span></p>
        <p className="muted mt-2">{t('goalSummary', { amount: rupees(goal.amount), years: goal.years, rate: goal.returnRate })}</p>
        <p className="muted text-sm mt-1">{t('contributions')}: {rupees(goal.monthlySip * goal.years * 12)}</p></article>)}
    </Panel></div></div>;
}
