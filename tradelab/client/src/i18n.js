import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';
import gu from './locales/gu.json';

let saved = 'en';
try { saved = localStorage.getItem('tradelab-language') || 'en'; } catch { /* Private browsing can disable storage. */ }
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi }, gu: { translation: gu } },
  lng: ['en', 'hi', 'gu'].includes(saved) ? saved : 'en', fallbackLng: 'en', keySeparator: false, interpolation: { escapeValue: false },
});
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
  try { localStorage.setItem('tradelab-language', language); } catch { /* Keep the in-session choice. */ }
});
document.documentElement.lang = i18n.language;
export default i18n;
