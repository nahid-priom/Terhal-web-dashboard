import { format, parseISO } from 'date-fns';
import { arSA, enUS } from 'date-fns/locale';

// return locale object
const getLocale = (locale: string) => (locale === 'ar' ? arSA : enUS);

// helper — parse WITHOUT timezone shift by using UTC components
const parseISOAsUTC = (iso: string) => {
  const d = new Date(iso);
  return new Date(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
    d.getUTCMilliseconds()
  );
};

// ==========================
// FORMATTERS (no timezone shift)
// ==========================

export const dateFormatterLocale = (dateStr: Date, locale: string) => {
  const date = parseISOAsUTC(dateStr.toString());
  return format(date, 'yyyy/MM/dd', { locale: getLocale(locale) });
};

export const dateWithMonthFormatterLocale = (dateStr: Date, locale: string) => {
  if(!dateStr) return '';
  const date = parseISOAsUTC(dateStr?.toString());
  return format(date, 'dd MMMM, yyyy', { locale: getLocale(locale) });
};

export const dateFormatterWithMonthLocale = (dateStr: Date, locale: string) => {
  const date = parseISOAsUTC(dateStr.toString());
  return format(date, 'MMMM dd', { locale: getLocale(locale) });
};

export const dateTimeFormatterLocale = (dateStr: Date, locale: string) => {
  const date = parseISOAsUTC(dateStr.toString());
  return format(date, 'yyyy/MM/dd HH:mm', { locale: getLocale(locale) });
};
