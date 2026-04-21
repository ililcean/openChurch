import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import bg from './bg.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      bg: { translation: bg }
    },
    lng: localStorage.getItem('language') || 'bg', // Default to Bulgarian
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

export default i18n;