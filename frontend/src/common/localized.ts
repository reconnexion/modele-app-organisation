import { locale } from '../i18n';

// A literal may come as a string, a { @value, @language } object, or an array of them
export const localized = (value: any, language: string = locale): string => {
  const values = (Array.isArray(value) ? value : [value]).filter(v => v !== undefined && v !== null);
  const match = values.find(v => v?.['@language'] === language) ?? values[0];
  return typeof match === 'object' ? (match['@value'] ?? '') : (match ?? '');
};
