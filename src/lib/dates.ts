const DATE_FORMAT: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
const DATE_TIME_FORMAT: Intl.DateTimeFormatOptions = { ...DATE_FORMAT, hour: '2-digit', minute: '2-digit' };

/** Formats a booking or settlement date (yyyy-mm-dd) for display, e.g. "Dec 21, 2026". */
export function formatDate(isoDate: string, locale = 'en-US'): string {
  return new Date(isoDate).toLocaleDateString(locale, DATE_FORMAT);
}

/** Formats a timestamp in the user's time zone, e.g. "Dec 21, 2026, 09:14 AM". */
export function formatDateTime(isoTimestamp: string, locale = 'en-US'): string {
  return new Date(isoTimestamp).toLocaleString(locale, DATE_TIME_FORMAT);
}

/** Today's date in the user's time zone, as yyyy-mm-dd. */
export function localToday(now: Date = new Date()): string {
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
