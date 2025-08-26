import { format } from 'date-fns';
import { arSA, enUS } from 'date-fns/locale';

export const dateFormatterLocale = (date: Date, locale: any) => {
  const selectedLocale = locale === 'ar' ? arSA : enUS;
  return format(date, 'yyyy/MM/dd', { locale: selectedLocale });
};

export const dateWithMonthFormatterLocale = (date: Date, locale: any) => {
  const selectedLocale = locale === 'ar' ? arSA : enUS;
  return format(date, 'dd MMMM,yyyy', { locale: selectedLocale });
};

export const dateFormatterWithMonthLocale = (date: Date, locale: any) => {
  const selectedLocale = locale === 'ar' ? arSA : enUS;
  return format(date, 'MMMM dd', { locale: selectedLocale });
};

export const dateTimeFormatterLocale = (date: Date, locale: any) => {
  const selectedLocale = locale === 'ar' ? arSA : enUS;
  return format(date, 'yyyy/MM/dd HH:mm', { locale: selectedLocale });
};
