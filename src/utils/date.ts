import { format } from 'date-fns';

export const dateFormatter = (date: Date) => {
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const dateWithMonthFormatter = (date: Date) =>
  format(date, 'dd MMMM,yy');

export const dateFormatterWithMonth = (date: Date) => {
  return format(date, 'MMM dd');
};

export const toUTCDate = (date: Date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth();
  const day = d.getDate();
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
};
export const dateFormatterUTC = (date: Date) => {
  // Return date in YYYY-MM-DD format
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
