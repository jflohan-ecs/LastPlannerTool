import { format as dateFnsFormat, isValid, startOfWeek, endOfWeek } from 'date-fns';
import { enGB } from 'date-fns/locale';

// Use British English (UK) locale for dates (DD/MM/YYYY)
export const format = (date: Date | string | number, formatStr: string): string => {
  // Handle null/undefined cases
  if (!date) return '';
  
  // Convert string dates to Date objects if needed
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Verify it's a valid date
  if (!isValid(dateObj)) return '';
  
  // Format with UK locale (DD/MM/YYYY)
  return dateFnsFormat(dateObj, formatStr, { locale: enGB });
};

// Format date as DD/MM/YY (British format with 2-digit year)
export const formatDate = (date: Date | string | number): string => {
  return format(date, 'dd/MM/yy');
};

// Format date and time as DD/MM/YY HH:mm (British format with 2-digit year)
export const formatDateTime = (date: Date | string | number): string => {
  return format(date, 'dd/MM/yy HH:mm');
};

// Format date for display in tables with short month name and 2-digit year
export const formatTableDate = (date: Date | string | number): string => {
  return format(date, 'dd MMM yy');
};

// Format date with month name and day (e.g., "15 January" or "15 Jan")
export const formatDateWithMonth = (date: Date | string | number, short: boolean = false): string => {
  return format(date, short ? 'dd MMM' : 'dd MMMM');
};

// Format date fully with day of week (e.g., "Monday, 15 January 25")
export const formatDateFull = (date: Date | string | number): string => {
  return format(date, 'EEEE, dd MMMM yy');
};

// Format date for input fields (YYYY-MM-DD)
export const formatDateForInput = (date: Date | string | number): string => {
  return format(date, 'yyyy-MM-dd');
};

// Format month and day (e.g., "Jan 15")
export const formatMonthDay = (date: Date | string | number): string => {
  return format(date, 'MMM dd');
};

// Format weekday short (e.g., "Mon")
export const formatWeekdayShort = (date: Date | string | number): string => {
  return format(date, 'EEE');
};

// Format week range (e.g., "15 Jan - 21 Jan")
export const formatWeekRange = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : new Date(date);
  const start = startOfWeek(dateObj, { locale: enGB });
  const end = endOfWeek(dateObj, { locale: enGB });
  return `${formatDateWithMonth(start, true)} - ${formatDateWithMonth(end, true)}`;
};