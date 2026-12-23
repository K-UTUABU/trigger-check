# CLAUDE.md（trigger-check）

- 設計書は `docs/superpowers/specs/2026-12-23-trigger-check-design.md`。作業の前に読む
- 返答・文書・コメント・コミットは日本語
- コミットの前に `npm run lint` / `npm test` / `npm run build` をすべて通す
- 計算（`src/calc/`）と状態（`src/state/`）は React を import しない。乱数は引数で受け取る
- 公式のカード画像・ロゴは使わない。外部への通信と入力の保存はしない
- 削除、強制 push、認証情報の操作は、事前に依頼者に確認する
