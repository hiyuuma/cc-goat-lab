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

  it('format 未指定時は日本語形式にする', () => {
    expect(formatDate('2026-11-03')).toBe('2026年11月3日(火)');
  });

  it('存在しない日付を拒否する', () => {
    expect(() => formatDate('2026-02-30')).toThrow('存在しない日付です: 2026-02-30');
  });

  it('形式違いの入力を拒否する', () => {
    expect(() => formatDate('2026/11/03')).toThrow(
      '日付は YYYY-MM-DD 形式で指定してください: 2026/11/03',
    );
  });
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

  it('不正な日付ではエラーを出して終了コード 1 を設定する', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-13-01']);
    expect(error).toHaveBeenCalledWith('存在しない日付です: 2026-13-01');
    expect(process.exitCode).toBe(1);
  });
});
