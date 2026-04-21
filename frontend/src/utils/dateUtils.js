import { format, addMonths, startOfMonth, endOfMonth } from 'date-fns';
import { bg, enUS } from 'date-fns/locale';

/**
 * Format event time in HH:mm format
 * @param {Date} date - The date object
 * @param {String} locale - 'bg' or 'en'
 * @returns {String} Formatted time
 */
export const formatEventTime = (date, locale = 'en') => {
  return format(date, 'HH:mm', { locale: locale === 'bg' ? bg : enUS });
};

/**
 * Format event date in full format (e.g., "Monday, March 15, 2026")
 * @param {Date} date - The date object
 * @param {String} locale - 'bg' or 'en'
 * @returns {String} Formatted date
 */
export const formatEventDate = (date, locale = 'en') => {
  return format(date, 'EEEE, MMMM d, yyyy', { locale: locale === 'bg' ? bg : enUS });
};

/**
 * Format event date in short format (e.g., "Mar 15")
 * @param {Date} date - The date object
 * @param {String} locale - 'bg' or 'en'
 * @returns {String} Formatted date
 */
export const formatEventDateShort = (date, locale = 'en') => {
  return format(date, 'MMM d', { locale: locale === 'bg' ? bg : enUS });
};

/**
 * Format day of week
 * @param {Date} date - The date object
 * @param {String} locale - 'bg' or 'en'
 * @returns {String} Day name
 */
export const formatDayOfWeek = (date, locale = 'en') => {
  return format(date, 'EEEE', { locale: locale === 'bg' ? bg : enUS });
};

/**
 * Get date range for 3 months ahead from today
 * @returns {Object} { start: Date, end: Date }
 */
export const getThreeMonthRange = () => {
  const start = new Date();
  const end = addMonths(start, 3);
  return {
    start: startOfMonth(start),
    end: endOfMonth(end)
  };
};

/**
 * Get date range for a specific month
 * @param {Date} date - Any date in the target month
 * @returns {Object} { start: Date, end: Date }
 */
export const getMonthRange = (date = new Date()) => {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date)
  };
};

/**
 * Check if a date is in the past
 * @param {Date} date - The date to check
 * @returns {Boolean} True if date is in the past
 */
export const isInPast = (date) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);
  return checkDate < now;
};

/**
 * Check if a date is today
 * @param {Date} date - The date to check
 * @returns {Boolean} True if date is today
 */
export const isToday = (date) => {
  const now = new Date();
  const checkDate = new Date(date);
  return now.toDateString() === checkDate.toDateString();
};

/**
 * Normalize date to start of day (for comparison)
 * @param {Date} date - The date to normalize
 * @returns {Date} Date at midnight
 */
export const normalizeDate = (date) => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};
