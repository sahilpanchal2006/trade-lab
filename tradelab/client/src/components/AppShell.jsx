import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LiveProvider, useLive } from '../hooks/useLive.jsx';
import TopBar from './TopBar.jsx';
import { ErrorNotice } from './UI.jsx';

function Content() {
  const { t } = useTranslation(), { user } = useAuth();
  const { status, connected, notifications, dismiss, error } = useLive();
  const links = [['/', 'dashboard'], ['/goals', 'goals'], ['/portfolio', 'portfolio'], ['/funds', 'funds'], ['/risk', 'riskProfile'], ['/calculator', 'calculator'], ['/diary', 'diary'], ['/alerts', 'alerts'], ['/learn', 'lessons'], ['/assistant', 'assistant'],
    ...(user.mode === 'expert' ? [['/news', 'news']] : []), ...(user.role === 'admin' ? [['/admin', 'admin']] : [])];
  return <div className="app-shell" data-mode={user.mode}><TopBar /><div className="app-layout"><aside className="sidebar"><p className="nav-caption">{t('workspace')}</p>
    <nav aria-label={t('navigation')}>{links.map(([href, key]) => <NavLink key={href} end={href === '/'} to={href}>{t(key)}</NavLink>)}</nav>
    <div className="sidebar-profile"><span className="muted text-sm">{t('riskLevel')}</span><b>{t(user.riskLevel)}</b><span className="muted text-sm">{t('practiceProgress', { count: Math.min(user.practiceTrades, 10) })}</span></div>
  </aside><div className="app-content"><div className="replay-strip"><span className={`connection-dot ${connected ? 'connected' : ''}`} aria-hidden="true" /><b>{t(connected ? 'replayConnected' : 'replayReconnecting')}</b>
    <span>{status?.date || '—'}</span><span className="ml-auto">{t(status?.source === 'synthetic' ? 'syntheticPrices' : 'historicalPrices')}</span></div>
    <div className="route-content"><ErrorNotice error={error} /><Outlet /></div><footer>{t('education')}</footer></div></div>
    <div className="notifications" aria-live="polite">{notifications.map((alert) => <div className="notification" key={alert._id}><div><b>{t('priceAlert')}</b><p>{alert.symbol} · {alert.triggeredPrice}</p></div><button aria-label={t('close')} onClick={() => dismiss(alert._id)}>×</button></div>)}</div>
  </div>;
}
export default function AppShell() { const { user } = useAuth(); return <LiveProvider key={user.id}><Content /></LiveProvider>; }
