import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { download } from '../api.js';
import { localizeMessage } from './messages.js';

export function ErrorNotice({ error }) {
  const { t } = useTranslation();
  return error ? <p className="notice notice-error" role="alert">{localizeMessage(error, t)}</p> : null;
}
export function Loading() { const { t } = useTranslation(); return <p className="muted py-6" role="status">{t('loading')}</p>; }
export function Empty({ children }) { return <div className="empty-state">{children}</div>; }
export function PageHeader({ title, description, children }) {
  return <div className="page-header"><div><h1>{title}</h1>{description && <p className="muted mt-2">{description}</p>}</div>{children}</div>;
}
export function Panel({ title, children, className = '' }) {
  return <section className={`panel ${className}`}>{title && <h2>{title}</h2>}{children}</section>;
}
export function Metric({ label, children, tone }) {
  return <div className="metric"><span className="muted text-sm">{label}</span><strong className={tone || ''}>{children}</strong></div>;
}
export function DownloadButton({ path, filename, children }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  return <div><button className="btn secondary" disabled={busy} onClick={async () => {
    setBusy(true); setError('');
    try { await download(path, filename); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }}>{busy ? t('loading') : children}</button><ErrorNotice error={error} /></div>;
}
