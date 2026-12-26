# Random Name App の Vercel 開発環境

## GitHub
- 既存の main から test を作成し、履歴を共有する。既存の PR は個別に確認し、無断でマージ先を変更しない。
- Settings > Rules > Rulesets または Branch protection で main / test に PR 必須、force push 禁止、必要なステータスチェックを設定する。利用可能な機能はプランと公開設定に依存する。
- main は `release-source` チェックを必須にできる場合は設定する。単独開発で自分の PR を承認できない設定に注意する。人間による本番承認は運用でも必ず確認する。
- test を継続利用するため、マージ後の自動ブランチ削除は無効にするか test を削除から保護する。

## Vercel
1. Vercel の既存プロジェクトにこの GitHub リポジトリが接続済みか確認する。未接続なら利用者の承認後に Import する。
2. Framework Preset は Next.js、Root Directory はリポジトリ直下。既存のビルド設定を優先し、`npm run build` と postbuild のサイトマップ生成を確認する。
3. Production Branch を main に設定。main 以外のブランチへの Git push は通常 Preview デプロイになる。
4. Settings > Environment Variables で Preview と Production の接続先・資格情報を分離する。Development も必要に応じ設定する。
5. test ブランチをデプロイし、Vercel Dashboard のブランチ URL を取得する。アクセス保護の設定を確認する。
6. 作業ブランチでアプリを変更して PR を作成し、Preview を確認する。test にマージして統合環境を確認する。
7. 利用者が対象 SHA を承認したら test → main の PR をマージし、本番を確認する。

本番マージでは Production 用の環境変数で再ビルドされることがある。テスト済みのビルド成果物と完全に同一とは限らない。
開発ルールを追加しても Vercel プロジェクト、環境変数、GitHub の保護設定は自動設定されない。

## AIの役割
- ChatGPT: 要件・設計・技術相談・レビュー。
- Codex: Issue の実装、テスト、PR、依頼範囲内での test マージ。
- Dots: 接続と権限がある範囲で Issue/PR/デプロイ状況の継続確認・報告。
- 利用者: 統合テストと本番承認。

## 参考
- https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository
- https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template
- https://vercel.com/docs/git
- https://vercel.com/docs/environment-variables
