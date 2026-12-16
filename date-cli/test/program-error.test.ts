import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProgram } from '../src/program.js';

vi.mock('../src/formatDate.js', () => ({
  formatDate: () => {
    throw 'boom';
  },
}));

describe('CLI error handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
  });

  it('Error 以外が投げられた場合も文字列化して標準エラーに出し終了コード 1 を設定する', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    createProgram().parse(['node', 'jpdate', '2026-11-03']);
    expect(error).toHaveBeenCalledWith('boom');
    expect(process.exitCode).toBe(1);
  });
});
