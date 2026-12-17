# cc-goat-lab 詳細規約

## 構成
- ルートに package.json はない。ビルド・テスト・実行はすべて date-cli/ で行う
- date-cli/dist/ と node_modules/ は生成物。直接編集しない

## 技術の約束
- TypeScript 5.9（strict、module / moduleResolution は NodeNext、target ES2022）
- Node.js ESM。相対 import には必ず .js 拡張子を付ける（例: ./formatDate.js）
- CLI 定義は commander 14、テストは Vitest 4、カバレッジは @vitest/coverage-v8
- パッケージ管理は pnpm のみ（npm / yarn は使わない）

## date-cli の仕様メモ
- 入力は YYYY-MM-DD（4桁年）。西暦0〜9999年を扱う
- 年0〜99の構築には setFullYear を使う（new Date(year, ...) は1900年代に読み替えるため）
- 不正な入力はすべて終了コード1で、標準エラーに「YYYY-MM-DD形式で指定してください」を含む統一メッセージを出す
- 日本語形式の年はゼロ埋めしない。ISO形式は4桁ゼロ埋め

## テストの約束
- 変更時は整形ロジック（formatDate）と CLI の両層にテストを置く
- 境界値（閏年、年0〜99、存在しない日付）を必ず含める
- カバレッジは全指標100%を維持する

## 記録の約束
- 各 Lab の記録は logs/labNN.md に、ガイドの記録テンプレートで書く
- 出力例は識別子（ホスト名、パス、ユーザー名など）を除いた整形済みサンプルにする
