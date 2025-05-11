import { format as dateFnsFormat, formatDistance as dateFnsFormatDistance } from 'date-fns';
import { enGB } from 'date-fns/locale';

// UK date format (DD/MM/YYYY)
export const formatDate = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'dd/MM/yyyy', { locale: enGB });
};

// UK date format with month name (DD MMM YYYY)
export const formatDateWithMonth = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'd MMM yyyy', { locale: enGB });
};

// UK date format with month name and day of week (ddd, DD MMM YYYY)
export const formatDateFull = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'EEE, d MMM yyyy', { locale: enGB });
};

// UK date format with month name and weekday (Monday, 1 January 2025)
export const formatDateLong = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'EEEE, d MMMM yyyy', { locale: enGB });
};

// Only month and day (1 Jan)
export const formatMonthDay = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'd MMM', { locale: enGB });
};

// Weekday and shortened date (Mon, 1 Jan)
export const formatWeekdayShort = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'EEE, d MMM', { locale: enGB });
};

// Week display format (1 Jan - 7 Jan 2025)
export const formatWeekRange = (start: Date, end: Date): string => {
  return `${dateFnsFormat(start, 'd MMM', { locale: enGB })} - ${dateFnsFormat(end, 'd MMM yyyy', { locale: enGB })}`;
};

// Format date for HTML inputs (YYYY-MM-DD)
export const formatDateForInput = (date: Date | string | number): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateFnsFormat(dateObj, 'yyyy-MM-dd');
};

// Format distance
export const formatDistance = (date: Date | string | number, baseDate: Date | string | number = new Date()): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  const baseDateObj = baseDate instanceof Date ? baseDate : new Date(baseDate);
  return dateFnsFormatDistance(dateObj, baseDateObj, { locale: enGB, addSuffix: true });
};