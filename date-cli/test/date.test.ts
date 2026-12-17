import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addDays,
  dayOfYear,
  diffDays,
  formatDate,
  isLeapYear,
} from '../src/formatDate.js';
import { createProgram } from '../src/program.js';

describe('isLeapYear', () => {
  it('4 で割り切れる年はうるう年と判定する', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(96)).toBe(true);
  });

  it('4 で割り切れない年は平年と判定する', () => {
    expect(isLeapYear(2023)).toBe(false);
    expect(isLeapYear(99)).toBe(false);
  });

  it('100 で割り切れるが 400 で割り切れない年は平年と判定する', () => {
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
  });

  it('400 で割り切れる年はうるう年と判定する', () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(0)).toBe(true);
  });
});

describe('formatDate', () => {
  it('2026-11-03 を「2026年11月3日(火)」に整形する', () => {
    expect(formatDate('2026-11-03')).toBe('2026年11月3日(火)');
  });

  it('月・日をゼロ埋めしない', () => {
    expect(formatDate('2026-01-01')).toBe('2026年1月1日(木)');
  });

  it('うるう年の 2/29 を正しく扱う', () => {
    expect(formatDate('2024-02-29')).toBe('2024年2月29日(木)');
  });

  it('--format 相当の iso ではゼロ埋めした ISO 形式にする', () => {
    expect(formatDate('2026-11-03', 'iso')).toBe('2026-11-03');
    expect(formatDate('2026-01-05', 'iso')).toBe('2026-01-05');
  });

  it('weekday-only では曜日のみを日本語で返す', () => {
    expect(formatDate('2026-11-03', 'jp', true)).toBe('火');
    expect(formatDate('2026-01-01', 'iso', true)).toBe('木');
    expect(formatDate('0096-02-29', 'jp', true)).toBe('水');
  });

  it('format 未指定時は日本語形式にする', () => {
    expect(formatDate('2026-11-03')).toBe('2026年11月3日(火)');
  });

  it('西暦 0〜99 年の日付を正しく整形する', () => {
    expect(formatDate('0096-02-29')).toBe('96年2月29日(水)');
    expect(formatDate('0050-01-01')).toBe('50年1月1日(土)');
    expect(formatDate('0000-02-29')).toBe('0年2月29日(火)');
  });

  it('西暦 0〜99 年の iso 形式で 4 桁ゼロ埋めする', () => {
    expect(formatDate('0096-02-29', 'iso')).toBe('0096-02-29');
    expect(formatDate('0050-01-01', 'iso')).toBe('0050-01-01');
    expect(formatDate('0000-01-01', 'iso')).toBe('0000-01-01');
  });

  it.each(['0099-02-29', '0050-02-29', '0096-02-30', '0000-02-30'])(
    '西暦 0〜99 年の不正な日付 %j を統一メッセージで拒否する',
    (input) => {
      expect(() => formatDate(input)).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
    },
  );

  it.each(['2026-13-01', '2026-02-30', '', '2026/11/03'])(
    '不正な入力 %j を統一メッセージで拒否する',
    (input) => {
      expect(() => formatDate(input)).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
    },
  );
});

describe('diffDays', () => {
  it('2 つの日付の差分を日数で返す', () => {
    expect(diffDays('2026-11-03', '2026-11-13')).toBe(10);
  });

  it('同じ日付は 0 を返す', () => {
    expect(diffDays('2026-11-03', '2026-11-03')).toBe(0);
  });

  it('順序が逆の場合は負の日数を返す', () => {
    expect(diffDays('2026-11-13', '2026-11-03')).toBe(-10);
  });

  it('うるう年をまたぐ日数を正しく計算する', () => {
    expect(diffDays('2024-02-28', '2024-03-01')).toBe(2);
    expect(diffDays('2023-02-28', '2023-03-01')).toBe(1);
    expect(diffDays('2024-01-01', '2025-01-01')).toBe(366);
  });

  it('西暦 0〜99 年の日付を含む差分を正しく計算する', () => {
    expect(diffDays('0096-02-28', '0096-03-01')).toBe(2);
    expect(diffDays('0000-01-01', '0000-01-02')).toBe(1);
    expect(diffDays('0050-01-01', '0050-12-31')).toBe(364);
  });

  it.each(['2026-13-01', '0099-02-29', ''])(
    '不正な入力 %j を統一メッセージで拒否する',
    (input) => {
      expect(() => diffDays(input, '2026-11-03')).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
      expect(() => diffDays('2026-11-03', input)).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
    },
  );
});

describe('addDays', () => {
  it('日付に日数を加えた ISO 形式の日付を返す', () => {
    expect(addDays('2026-11-03', 10)).toBe('2026-11-13');
  });

  it('0 日なら同じ日付を返す', () => {
    expect(addDays('2026-11-03', 0)).toBe('2026-11-03');
  });

  it('負の日数で前の日付を返す', () => {
    expect(addDays('2026-11-03', -10)).toBe('2026-10-24');
  });

  it('月・年をまたぐ日数を正しく計算する', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('うるう年をまたぐ日数を正しく計算する', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-28', 2)).toBe('2024-03-01');
    expect(addDays('2023-02-28', 1)).toBe('2023-03-01');
    expect(addDays('2024-01-01', 366)).toBe('2025-01-01');
  });

  it('西暦 0〜99 年の日付を 4 桁ゼロ埋めで返す', () => {
    expect(addDays('0096-02-28', 2)).toBe('0096-03-01');
    expect(addDays('0000-01-01', 1)).toBe('0000-01-02');
    expect(addDays('0050-12-31', 1)).toBe('0051-01-01');
  });

  it.each(['2026-13-01', '0099-02-29', ''])(
    '不正な入力 %j を統一メッセージで拒否する',
    (input) => {
      expect(() => addDays(input, 1)).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
    },
  );
});

describe('dayOfYear', () => {
  it('年内の日付を通算日で返す', () => {
    expect(dayOfYear('2026-01-01')).toBe(1);
    expect(dayOfYear('2026-11-03')).toBe(307);
    expect(dayOfYear('2026-12-31')).toBe(365);
  });

  it('うるう年の 2/29 以降を正しく計算する', () => {
    expect(dayOfYear('2024-02-29')).toBe(60);
    expect(dayOfYear('2024-03-01')).toBe(61);
    expect(dayOfYear('2024-12-31')).toBe(366);
  });

  it('平年の 2/28 以降を正しく計算する', () => {
    expect(dayOfYear('2023-02-28')).toBe(59);
    expect(dayOfYear('2023-03-01')).toBe(60);
  });

  it('西暦 0〜99 年の日付を正しく計算する', () => {
    expect(dayOfYear('0096-01-01')).toBe(1);
    expect(dayOfYear('0096-02-29')).toBe(60);
    expect(dayOfYear('0000-12-31')).toBe(366);
    expect(dayOfYear('0050-12-31')).toBe(365);
  });

  it.each(['2026-13-01', '2026-02-30', '0099-02-29', '', '2026/11/03'])(
    '不正な入力 %j を統一メッセージで拒否する',
    (input) => {
      expect(() => dayOfYear(input)).toThrow(
        `日付は YYYY-MM-DD形式で指定してください: ${input}`,
      );
    },
  );
});

describe('CLI', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
  });

  it('引数の日付を標準出力に出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03']);
    expect(log).toHaveBeenCalledWith('2026年11月3日(火)');
  });

  it('--format jp で日本語形式を出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03', '--format', 'jp']);
    expect(log).toHaveBeenCalledWith('2026年11月3日(火)');
  });

  it('--format iso で ISO 形式を出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03', '--format', 'iso']);
    expect(log).toHaveBeenCalledWith('2026-11-03');
  });

  it('--weekday-only で曜日のみを日本語で出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03', '--weekday-only']);
    expect(log).toHaveBeenCalledWith('火');
  });

  it('-w で曜日のみを日本語で出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '0096-02-29', '-w']);
    expect(log).toHaveBeenCalledWith('水');
  });

  it('-w と --format iso の併用では曜日のみを出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03', '--format', 'iso', '-w']);
    expect(log).toHaveBeenCalledWith('火');
  });

  it('西暦 0〜99 年の日付を標準出力に出す', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '0096-02-29']);
    expect(log).toHaveBeenCalledWith('96年2月29日(水)');
  });

  it('低年数の不正日付では標準エラーと終了コード 1 を設定する', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '0099-02-29']);
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('YYYY-MM-DD形式で指定してください'),
    );
    expect(process.exitCode).toBe(1);
  });

  it.each(['2026-13-01', '2026-02-30', '', '2026/11/03'])(
    '不正な日付 %j では統一メッセージを標準エラーに出して終了コード 1 を設定する',
    (input) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      createProgram().parse(['node', 'jpdate', input]);
      expect(error).toHaveBeenCalledWith(
        expect.stringContaining('YYYY-MM-DD形式で指定してください'),
      );
      expect(process.exitCode).toBe(1);
    },
  );
});
