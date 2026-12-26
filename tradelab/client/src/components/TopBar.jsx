import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import { rupees } from '../api.js';
import LanguageSelect from './LanguageSelect.jsx';
import { ErrorNotice } from './UI.jsx';
export default function TopBar() {
  const { t } = useTranslation(), { user, setMode, logout } = useAuth();
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function change(mode) {
    if (mode === user.mode) return;
    if (mode === 'expert' && user.practiceTrades < 10 && !window.confirm(t('earlyExpert', { count: user.practiceTrades }))) return;
    setBusy(true); setError('');
    try { await setMode(mode); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <><header className="topbar"><Link to="/" className="brand"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 17h4V9h4v6h4V5h6" /></svg></span>TradeLab</Link>
    <div role="group" aria-label={t('mode')} className="mode-switch">{['beginner', 'expert'].map((mode) => <button key={mode} disabled={busy} onClick={() => change(mode)} aria-pressed={user.mode === mode} className={user.mode === mode ? 'selected' : ''}>{t(mode)}</button>)}</div>
    <div className="topbar-account"><span className="cash-label">{t('virtualCash')}<b>{rupees(user.virtualCash, 2)}</b></span><LanguageSelect /><span className="user-name">{user.name}</span>
      <button className="logout" disabled={busy} onClick={async () => { setError(''); try { await logout(); } catch (err) { setError(err.message); } }}>{t('logout')}</button></div></header><ErrorNotice error={error} /></>;
}
