import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, ErrorNotice, Loading } from '../components/UI.jsx';

export default function Admin() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, error, loading } = useResource(`/admin/users?page=${page}`);
  const [failure, setFailure] = useState(''), [busy, setBusy] = useState(false), [saved, setSaved] = useState(false), [result, setResult] = useState(null);
  return <div className="page-stack"><PageHeader title={t('admin')} description={t('adminDescription')} /><ErrorNotice error={error || failure} />
    <Panel title={t('users')}>{loading && <Loading />}{data && <><div className="table-scroll"><table><thead><tr>{['name', 'email', 'mode', 'riskLevel', 'role', 'practiceTrades'].map((key) => <th key={key}>{t(key)}</th>)}</tr></thead><tbody>
      {data.users.map((user) => <tr key={user._id}><td>{user.name}</td><td>{user.email}</td><td>{t(user.mode)}</td><td>{t(user.riskLevel)}</td><td>{t(user.role)}</td><td>{user.practiceTrades}</td></tr>)}</tbody></table></div>
      <div className="flex gap-4 items-center mt-4"><button className="btn secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>{t('previous')}</button><span>{page} / {data.pages || 1} · {data.total} {t('users')}</span><button className="btn secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>{t('next')}</button></div></>}</Panel>
    <Panel title={t('importPrices')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setFailure(''); setResult(null);
      const file = new FormData(event.currentTarget).get('csv');
      try { if (!file?.size || file.size > 1800000) throw new Error(t('csvSize')); setResult(await api('/admin/prices/import', 'POST', { csv: await file.text() })); }
      catch (err) { setFailure(err.message); } finally { setBusy(false); }
    }}><p className="muted">{t('csvInstructions')}</p><label>{t('csvFile')}<input name="csv" type="file" accept=".csv,text/csv" className="field" required /></label><button className="btn" disabled={busy}>{busy ? t('loading') : t('importPrices')}</button>
      {result && <p role="status" className="notice notice-success">{t('csvImported', { count: result.imported, recent: result.tooRecent, rejected: result.rejectedCount })} · {result.symbols.join(', ')}</p>}</form></Panel>
    <Panel title={t('createLesson')}><form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setFailure(''); setSaved(false);
      const formElement = event.currentTarget, form = new FormData(formElement);
      const quiz = [0, 1, 2].map((index) => ({ question: form.get(`question${index}`), options: [0, 1, 2].map((option) => form.get(`option${index}-${option}`)), answer: Number(form.get(`answer${index}`)), explanation: form.get(`explanation${index}`) }));
      try { await api('/admin/lessons', 'POST', { slug: form.get('slug'), language: form.get('language'), title: form.get('title'), text: form.get('text'), quiz }); setSaved(true); formElement.reset(); }
      catch (err) { setFailure(err.message); } finally { setBusy(false); }
    }}><div className="form-grid"><label>{t('lessonSlug')}<input className="field" name="slug" pattern="[a-z0-9-]+" maxLength="80" required /></label><label>{t('language')}<select className="field" name="language" defaultValue={i18n.language}><option value="en">English</option><option value="hi">हिन्दी</option><option value="gu">ગુજરાતી</option></select></label></div>
      <label>{t('title')}<input className="field" name="title" maxLength="150" required /></label><label>{t('lessonText')}<textarea className="field" name="text" minLength="20" maxLength="12000" rows="5" required /></label>
      {[0, 1, 2].map((index) => <fieldset className="quiz-question" key={index}><legend>{t('quizQuestion', { number: index + 1 })}</legend><label>{t('question')}<input className="field" name={`question${index}`} maxLength="300" required /></label>
        <div className="form-grid mt-3">{[0, 1, 2].map((option) => <label key={option}>{t('option', { number: option + 1 })}<input className="field" name={`option${index}-${option}`} maxLength="200" required /></label>)}
          <label>{t('correctAnswer')}<select className="field" name={`answer${index}`}>{[0, 1, 2].map((option) => <option value={option} key={option}>{t('option', { number: option + 1 })}</option>)}</select></label></div>
        <label className="mt-3">{t('explanation')}<input className="field" name={`explanation${index}`} maxLength="500" required /></label></fieldset>)}
      <button className="btn" disabled={busy}>{busy ? t('saving') : t('publishLesson')}</button>{saved && <p className="notice notice-success" role="status">{t('lessonPublished')}</p>}</form></Panel>
  </div>;
}
