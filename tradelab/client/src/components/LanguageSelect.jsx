import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorNotice } from './UI.jsx';

export default function LanguageSelect() {
  const { t, i18n } = useTranslation();
  const { user, preferences } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <div><label className="sr-only" htmlFor="language-select">{t('language')}</label>
    <select id="language-select" className="language-select" value={i18n.language} disabled={busy} onChange={async (event) => {
      const language = event.target.value; setError(''); setBusy(true);
      try { if (user) await preferences({ language }); await i18n.changeLanguage(language); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}><option value="en">English</option><option value="hi">हिन्दी</option><option value="gu">ગુજરાતી</option></select>
    <ErrorNotice error={error} /></div>;
}
