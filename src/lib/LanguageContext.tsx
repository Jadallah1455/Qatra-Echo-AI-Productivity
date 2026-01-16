import React, { createContext, useContext, useState } from 'react';
import { I18nManager } from 'react-native';

type Language = 'ar' | 'en';
type Direction = 'rtl' | 'ltr';

interface LanguageContextType {
  language: Language;
  direction: Direction;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    welcome: 'مرحباً بك',
    qatra: 'قطرة',
    echo: 'صدى',
    settings: 'الإعدادات',
    today: 'اليوم',
    stats: 'الإحصائيات',
    chat: 'محادثة',
    tasks: 'المهام',
    profile: 'الملف الشخصي',
    language: 'اللغة',
    darkMode: 'الوضع الليلي',
    morningRoutine: 'روتين الصباح',
    eveningReview: 'مراجعة المساء',
    deepWork: 'عمل عميق',
  },
  en: {
    welcome: 'Welcome',
    qatra: 'Qatra',
    echo: 'Echo',
    settings: 'Settings',
    today: 'Today',
    stats: 'Stats',
    chat: 'Chat',
    tasks: 'Tasks',
    profile: 'Profile',
    language: 'Language',
    darkMode: 'Dark Mode',
    morningRoutine: 'Morning Routine',
    eveningReview: 'Evening Review',
    deepWork: 'Deep Work',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ar');

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    const isRTL = lang === 'ar';
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  };

  const t = (key: string) => translations[language][key] || key;

  return (
    <LanguageContext.Provider
      value={{
        language,
        direction: language === 'ar' ? 'rtl' : 'ltr',
        isRTL: language === 'ar',
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
