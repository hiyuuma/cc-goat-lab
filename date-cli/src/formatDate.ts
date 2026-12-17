const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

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
