import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import ModePicker from '../components/ModePicker.jsx';
import LanguageSelect from '../components/LanguageSelect.jsx';
import { ErrorNotice } from '../components/UI.jsx';
export default function Login() {
  const { t, i18n } = useTranslation(), { login, register } = useAuth();
  const [isNew, setIsNew] = useState(false), [mode, setMode] = useState('beginner'), [busy, setBusy] = useState(false), [error, setError] = useState('');
  return <div className="login-page"><div className="login-intro"><span className="brand text-white">TradeLab</span><div><p className="login-kicker">{t('practiceWithPurpose')}</p><h1>{t('loginHeadline')}</h1><p>{t('loginDescription')}</p><div className="login-benefits"><span>{t('learnBeforeRisk')}</span><span>{t('twoModesOneAccount')}</span><span>{t('yourProgressYourPace')}</span></div></div><p className="text-sm">{t('education')}</p></div>
    <main className="login-main"><div className="login-language"><LanguageSelect /></div><div className="login-card"><h2>{t(isNew ? 'createAccount' : 'welcomeBack')}</h2><p className="muted mt-2 mb-7">{t(isNew ? 'registrationDescription' : 'signInDescription')}</p>
      <form className="form-stack" onSubmit={async (event) => {
        event.preventDefault(); setBusy(true); setError('');
        const values = { ...Object.fromEntries(new FormData(event.currentTarget)), mode, language: i18n.language };
        try { await (isNew ? register(values) : login(values)); } catch (err) { setError(err.message); } finally { setBusy(false); }
      }}>{isNew && <label>{t('name')}<input className="field" name="name" autoComplete="name" maxLength="80" required /></label>}
        <label>{t('email')}<input className="field" name="email" type="email" autoComplete="email" maxLength="254" required /></label>
        <label>{t('password')}<input className="field" name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 8 : 1} maxLength="128" required /></label>
        <ModePicker value={mode} onChange={setMode} /><ErrorNotice error={error} /><button className="btn w-full" disabled={busy}>{busy ? t('loading') : t(isNew ? 'createAccount' : 'signIn')}</button>
      </form><button className="text-button block mx-auto mt-5" onClick={() => { setIsNew(!isNew); setError(''); }}>{t(isNew ? 'alreadyHaveAccount' : 'newHere')}</button>
      <details className="demo-help mt-7"><summary>{t('demoAccounts')}</summary><p>beginner@tradelab.test<br />expert@tradelab.test</p><p>{t('password')}: <code>demo-pass-123</code></p><p className="muted text-sm">{t('demoHelp')}</p></details></div>
      <p className="login-mobile-footer muted text-sm">{t('education')}</p></main>
  </div>;
}
