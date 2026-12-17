const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

export const isLeapYear = (year: number): boolean =>
  year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

export function parseDate(input: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  if (!match) {
    throw new Error(`日付は YYYY-MM-DD形式で指定してください: ${input}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error(`日付は YYYY-MM-DD形式で指定してください: ${input}`);
  }

  return date;
}

export type DateFormat = 'jp' | 'iso';

export function formatJapaneseDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日(${WEEKDAYS[date.getDay()]})`;
}

export function formatIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatJapaneseWeekday(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

const toUtcDate = (date: Date): Date => {
  const utc = new Date(Date.UTC(2000, 0, 1));
  utc.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  return utc;
};

const toUtcTime = (date: Date): number => toUtcDate(date).getTime();

export const diffDays = (from: string, to: string): number => {
  const fromDate = parseDate(from);
  const toDate = parseDate(to);
  return (toUtcTime(toDate) - toUtcTime(fromDate)) / 86_400_000;
};

export const addDays = (input: string, days: number): string => {
  const date = toUtcDate(parseDate(input));
  date.setUTCDate(date.getUTCDate() + days);
  const result = new Date(2000, 0, 1);
  result.setFullYear(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return formatIsoDate(result);
};

export const dayOfYear = (input: string): number => {
  const date = parseDate(input);
  const start = new Date(2000, 0, 1);
  start.setFullYear(date.getFullYear(), 0, 1);
  return (toUtcTime(date) - toUtcTime(start)) / 86_400_000 + 1;
};

export function formatDate(
  input: string,
  format: DateFormat = 'jp',
  weekdayOnly = false,
): string {
  const date = parseDate(input);
  if (weekdayOnly) {
    return formatJapaneseWeekday(date);
  }
  return format === 'iso' ? formatIsoDate(date) : formatJapaneseDate(date);
}
