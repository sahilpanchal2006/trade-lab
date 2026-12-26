import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, Loading, ErrorNotice, Empty } from '../components/UI.jsx';

function Lesson({ lesson, reload }) {
  const { t } = useTranslation();
  const [result, setResult] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  return <Panel title={lesson.title}><p className="lesson-text">{lesson.text}</p><h3 className="mt-6 mb-4">{t('checkUnderstanding')}</h3>
    <form className="form-stack" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError(''); setResult(null);
      const form = new FormData(event.currentTarget);
      try { setResult(await api(`/lessons/${lesson._id}/quiz`, 'POST', { answers: lesson.quiz.map((_, index) => Number(form.get(`q${index}`))) })); await reload(); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}>{lesson.quiz.map((question, index) => <fieldset className="quiz-question" key={index}><legend>{question.question}</legend>{question.options.map((option, optionIndex) => <label className="radio-row" key={optionIndex}>
      <input type="radio" name={`q${index}`} value={optionIndex} required />{option}</label>)}
      {result && <p className={`notice ${result.feedback[index].correct ? 'notice-success' : ''}`}>{t(result.feedback[index].correct ? 'correct' : 'reviewAnswer')} · {question.options[result.feedback[index].answer]}<span className="block text-sm mt-2">{result.feedback[index].explanation}</span></p>}
    </fieldset>)}<button className="btn" disabled={busy}>{busy ? t('saving') : t('checkAnswers')}</button><ErrorNotice error={error} />
      {result && <p role="status" className="notice notice-success">{t('quizResult', { score: result.score, total: result.total, attempts: result.attempts })}</p>}</form>
  </Panel>;
}
export default function Lessons() {
  const { t, i18n } = useTranslation();
  const { data, error, loading, reload } = useResource(`/lessons?language=${i18n.language}`);
  const [selected, setSelected] = useState('');
  const lesson = data?.find((item) => item._id === selected) || data?.[0];
  return <div className="page-stack"><PageHeader title={t('lessons')} description={t('lessonsDescription')} /><ErrorNotice error={error} />{loading && !data && <Loading />}
    {data?.length === 0 && <Empty>{t('noLessons')}</Empty>}{lesson && <div className="lesson-layout"><nav aria-label={t('lessons')} className="lesson-menu">
      {data.map((item) => <button key={item._id} className={lesson._id === item._id ? 'selected' : ''} onClick={() => setSelected(item._id)}>{item.title}<small>{item.result ? `${item.result.score}/${item.result.total}` : t('notTaken')}</small></button>)}</nav>
      <Lesson key={lesson._id} lesson={lesson} reload={reload} /></div>}
  </div>;
}
