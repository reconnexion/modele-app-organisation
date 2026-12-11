import type { I18nProvider } from '@refinedev/core';
import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import 'dayjs/locale/fr';
import enUS from 'antd/locale/en_US';
import frFR from 'antd/locale/fr_FR';
import { englishMessages, frenchMessages, mergeMessages } from '@activitypods/refine-antd';
import en from './locales/en';
import fr from './locales/fr';

const MESSAGES: Record<string, any> = {
  en: mergeMessages(englishMessages, en),
  fr: mergeMessages(frenchMessages, fr)
};
const ANTD_LOCALES = { en: enUS, fr: frFR };

// Forced with VITE_LOCALE, otherwise the language of the browser
const getLocale = (): keyof typeof ANTD_LOCALES => {
  const candidates = [import.meta.env.VITE_LOCALE, ...navigator.languages].filter(Boolean) as string[];
  const found = candidates.map(language => language.slice(0, 2)).find(language => language in MESSAGES);
  return (found as keyof typeof ANTD_LOCALES) ?? 'en';
};

export const locale = getLocale();
export const antdLocale = ANTD_LOCALES[locale];

dayjs.extend(localizedFormat);
dayjs.locale(locale);

const lookup = (key: string) => key.split('.').reduce((value, part) => value?.[part], MESSAGES[locale] as any);

const interpolate = (text: string, values?: Record<string, any>) =>
  text.replace(/{{(\w+)}}/g, (_, name) => values?.[name] ?? '');

// Also used outside of the Refine context
export const translate = (key: string, options?: any, defaultMessage?: string): string => {
  const message = lookup(key);
  if (typeof message === 'string') return interpolate(message, typeof options === 'object' ? options : undefined);
  // Refine passes its default (English) message either as 2nd or 3rd argument
  return typeof options === 'string' ? options : (defaultMessage ?? key);
};

export const i18nProvider: I18nProvider = {
  translate,
  changeLocale: async () => {},
  getLocale: () => locale
};
