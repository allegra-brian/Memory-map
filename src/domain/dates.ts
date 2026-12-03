import type { FuzzyDate } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2011", "Jun 2011" or "Jun 14, 2011". */
export function formatFuzzyDate(date: FuzzyDate): string {
  const month = date.month ? MONTHS[date.month - 1] : undefined;
  if (!month) return String(date.year);
  if (!date.day) return `${month} ${date.year}`;
  return `${month} ${date.day}, ${date.year}`;
}

/** "Jun 14, 2011" from an ISO timestamp (calendar date taken in UTC so output is stable). */
export function formatIsoDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return formatFuzzyDate({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
}

/**
 * A number that orders fuzzy dates chronologically. Unknown month/day count as
 * the start of the period, so "2011" sorts just before "Jan 2011".
 */
export function fuzzyDateSortKey(date: FuzzyDate): number {
  return date.year * 10000 + (date.month ?? 0) * 100 + (date.day ?? 0);
}

export function isoSortKey(iso: string): number {
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? 0 : t;
}

export function sameFuzzyDate(a: FuzzyDate, b: FuzzyDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}
