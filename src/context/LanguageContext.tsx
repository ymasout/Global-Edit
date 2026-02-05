"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import en from '@/lib/locales/en.json';
import zh from '@/lib/locales/zh.json';

type Language = 'en' | 'zh';

const translations = { en, zh };

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, replacements?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const browserLang = navigator.language.split('-')[0];
    if (browserLang === 'zh') {
      setLanguage('zh');
    }
  }, []);

  const t = useCallback((key: string, replacements?: { [key: string]: string | number }): string => {
    const keys = key.split('.');
    let translation = translations[language] as any;
    for (const k of keys) {
      translation = translation?.[k];
      if (translation === undefined) {
        let fallback = en as any;
        for (const fk of keys) {
            fallback = fallback?.[fk];
            if(fallback === undefined) return key;
        }
        translation = fallback;
      }
    }
    
    if (typeof translation !== 'string') {
        if (typeof translation === 'object' && translation !== null) {
            return JSON.stringify(translation);
        }
        return key;
    }

    if (replacements) {
        return Object.entries(replacements).reduce((acc, [currentKey, value]) => {
            return acc.replace(`{${currentKey}}`, String(value));
        }, translation);
    }

    return translation;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return { ...context, t: context.t, language: context.language };
};

    