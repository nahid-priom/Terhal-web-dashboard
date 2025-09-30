import { format } from 'date-fns';

export const dateFormatter = (date: Date) => format(date, 'yyyy-MM-dd');

export const dateWithMonthFormatter = (date: Date) =>
  format(date, 'dd MMMM,yy');

export const dateFormatterWithMonth = (date: Date) => {
  return format(date, 'MMM dd');
};

export const dateFormatterUTC = (date: Date) => {
  // Return date in YYYY-MM-DD format
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};