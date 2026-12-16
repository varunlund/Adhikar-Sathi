import { LanguageCode, LanguageOption } from '../types';
import { UI_EN, UILocaleDict, UILocaleKey } from './locales/en';
import { UI_HI } from './locales/hi';
import { UI_MR } from './locales/mr';
import { UI_BN } from './locales/bn';
import { UI_TA } from './locales/ta';
import { UI_TE } from './locales/te';
import { UI_GU } from './locales/gu';
import { UI_KN } from './locales/kn';
import { UI_PA } from './locales/pa';
import { UI_ML } from './locales/ml';

export type { UILocaleDict, UILocaleKey };

export * from './enums';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'en', label: 'English', nativeLabel: 'English', speechLocale: 'en-IN' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', speechLocale: 'bn-IN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speechLocale: 'gu-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', speechLocale: 'ml-IN' }
];

export const TRANSLATIONS: Record<LanguageCode, UILocaleDict> = {
  en: UI_EN,
  hi: UI_HI,
  mr: UI_MR,
  bn: UI_BN,
  ta: UI_TA,
  te: UI_TE,
  gu: UI_GU,
  kn: UI_KN,
  pa: UI_PA,
  ml: UI_ML
};

export function getTranslation(lang: LanguageCode, key: string, fallback?: string): string {
  const langDict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return (langDict as Record<string, string>)[key] || (TRANSLATIONS.en as Record<string, string>)[key] || fallback || key;
}

export function t(
  lang: LanguageCode,
  key: UILocaleKey,
  params?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let template = dict[key] || TRANSLATIONS.en[key] || String(key);

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }

  return template;
}
