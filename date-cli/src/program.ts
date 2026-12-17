import { Command, Option } from 'commander';
import { formatDate, type DateFormat } from './formatDate.js';

export function createProgram(): Command {
  return new Command()
    .name('jpdate')
    .description('指定した日付を整形して出力します')
    .argument('<date>', '日付 (YYYY-MM-DD)')
    .addOption(
      new Option('-f, --format <format>', '出力形式')
        .choices(['jp', 'iso'])
        .default('jp'),
    )
    .option('-w, --weekday-only', '曜日のみを日本語で出力する')
    .action((date: string, options: { format: DateFormat; weekdayOnly: boolean }) => {
      try {
        console.log(formatDate(date, options.format, options.weekdayOnly));
      } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
      }
    });
}
