# Next.js 16 への更新

対象: Issue #21。Pages Router の構造、名簿の保存方式、抽選・グループ分けの仕様は変えない。

## 依存関係と互換対応

- Next.js 13.3.0 → 16.5.3（Active LTS の安定版）。
- Node.js は既存の 24.x を維持。TypeScript 5.0.4 → 5.9.3（Next.js 16 の要件を満たす）。
- React / React DOM 18.2.0 と既存のドラッグ操作ライブラリを維持。Next.js 16.5.3 の peer dependency は React 18 を許容しているが、Next.js 17 では React 18 のサポート終了が予定されている。React 19 対応とドラッグ操作ライブラリの移行は別タスクで検証する。
- `next lint` が廃止されたため ESLint CLI と flat config に移行。eslint-config-next 16.5.3 を使用。ESLint 10 は既存のプラグイン3つの peer dependency が 9 までのため、互換性のある 9.39.5 を採用した（ESLint 9 自体は deprecated）。プラグインの対応が揃ったら別途 ESLint を更新する。
- Next.js 16 が要求する TypeScript の `moduleResolution: bundler` と `jsx: react-jsx` を反映。TypeScript 5.9.3 が常に真と指摘する `{} || {}` を等価な `{}` に変更した。
- Next.js 16 標準の Turbopack でビルド。PostCSS は Next.js の依存に従い 8.4.23 から 8.5.23 に解決された。Tailwind、React、保存に用いる js-cookie、テストライブラリの直接指定は変更しない。

## lint の移行で見つかった既存課題

Next.js 16 の React Hooks Lint は追加のルールを有効にするため、従来のコードに26件の指摘が出た。今回のバージョンアップで名簿や抽選処理を大きくリファクタリングすることは避け、対象ファイルとルールを限定して warning とする。ルール自体は無効化せず、その他のエラー判定は維持する。

- `react-hooks/immutability`: 既存の state setter の宣言順に関する6件。
- `react-hooks/set-state-in-effect`: 既存の名簿読み込み、表示更新、ブラウザ状態との同期など15件。
- `react-hooks/preserve-manual-memoization`: グループ分けの既存フック5件。

次回の整理では、ブラウザ保存状態との同期、state の所有・更新方法、メモ化を小さな単位で改善し、個別の回帰検証後に warning の例外を外す。React Compiler はこの更新で有効にしない。

## リリース前の確認事項

- Next.js 16 の公式ブラウザ要件: Chrome / Edge / Firefox 111 以降、Safari 16.4 以降。古い端末の利用者への影響を検討する。
- 実際の端末（特に iPhone Safari / タブレット）で表示・タップ・抽選が動作するか確認する。
- 既存の架空名簿を使い、以前のバージョンからの状態持続性を検証する。本物の名簿にはアクセスしない。
- PR の CI と Vercel Preview を確認し、本人の承認なしに test/main へマージしない。

## 参照

- [Next.js サポートポリシー](https://nextjs.org/support-policy)
- [Pages Router 13→14](https://nextjs.org/docs/pages/guides/upgrading/version-14)
- [Pages Router 14→15](https://nextjs.org/docs/pages/guides/upgrading/version-15)
- [Pages Router 15→16](https://nextjs.org/docs/pages/guides/upgrading/version-16)
- [ESLint Config](https://nextjs.org/docs/app/api-reference/config/eslint)

## 実装時の検証

- Node.js 24 で `npm ci` によりロックファイルから再インストール成功。
- lint は 0 errors / 26 warnings（上記の既存指摘）。型チェック、production build（Turbopack）、サイトマップ生成、Playwright E2E 7/7 成功。
- 旧 13.3.0 実行中に架空の名簿4名を作成し、1名を除外して保存。Cookie と localStorage のブラウザ状態を保持し、同じ localhost オリジンの 16.5.3 に切り替えたところ、名簿・除外チェック・抽選候補3名がそのまま復元された。
- 追加のブラウザ確認: ルートから紹介ページへのリダイレクト、紹介ページの表示、使い方ページの画像3点、リスト選択画面への戻り操作（既存の離脱確認を承認）、リスト順序変更とリロード後の保持。実機 Safari は未検証。
- npm の依存監査では Next.js 自体の報告が解消したことを確認。既存の他の依存への指摘は残っているため、別タスクで利用箇所と更新方法を確認する（監査結果は実際の悪用可能性と同義ではない）。
