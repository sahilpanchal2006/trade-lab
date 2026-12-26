import { useTranslation } from 'react-i18next';
import { useResource } from '../hooks/useResource.js';
import { PageHeader, Panel, Loading, ErrorNotice, Empty } from '../components/UI.jsx';

export default function News() {
  const { t } = useTranslation();
  const status = useResource('/integrations');
  const { data, error, loading, reload } = useResource(status.data?.news ? '/news' : null);
  return <div className="page-stack"><PageHeader title={t('news')} description={t('newsDescription')}><button className="btn secondary" disabled={loading || !status.data?.news} onClick={reload}>{t('refresh')}</button></PageHeader>
    <ErrorNotice error={status.error || error} />{(status.loading || loading) && <Loading />}
    {status.data && !status.data.news && <p className="notice">{t('newsNotConfigured')}</p>}
    {data?.articles.length === 0 && <Empty>{t('noNews')}</Empty>}{data?.articles.map((article) => <Panel key={article.url}><div className="flex flex-wrap gap-3 items-center mb-3"><span className={`badge badge-${{ good: 'green', bad: 'red', neutral: 'amber' }[article.sentiment]}`}>{t(article.sentiment)}</span>
      <span className="muted text-sm">{article.source} · {new Date(article.publishedAt).toLocaleString()}</span></div><h2><a href={article.url} rel="noreferrer" target="_blank">{article.title}</a></h2><p className="muted text-sm mt-3">{t('headlineTone')}</p></Panel>)}
  </div>;
}
