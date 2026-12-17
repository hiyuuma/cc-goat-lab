import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate } from '../src/formatDate.js';
import { createProgram } from '../src/program.js';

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
