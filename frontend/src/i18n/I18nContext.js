import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultLanguage, translations } from './translations';

const I18nContext = createContext({
  language: defaultLanguage,
  setLanguage: () => {},
  t: (key, fallback) => fallback || key
});

const getTranslation = (lang, key) => {
  if (!key) return '';
  const table = translations[lang];
  return table ? table[key] : undefined;
};

export const I18nProvider = ({ children }) => {
  const stored = typeof window !== 'undefined' ? window.localStorage.getItem('language') : null;
  const [language, setLanguageState] = useState(stored || defaultLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLanguage) => {
    setLanguageState(nextLanguage);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('language', nextLanguage);
    }
  }, []);

  const t = useCallback(
    (key, fallback) => {
      const translated = getTranslation(language, key);
      if (typeof translated === 'string') return translated;
      return fallback || key || '';
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
