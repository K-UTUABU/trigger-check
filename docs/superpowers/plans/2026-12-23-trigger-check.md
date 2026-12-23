# トリガーチェック計算ツール 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans

**Goal:** 山札をめくる演出つきで、トリガーの出る確率を実測できる静的サイトを作る。
**Architecture:** 計算（純粋な関数）・状態（reducer）・画面（React）を分ける。乱数は画面から渡し、計算と状態は決定的に保つ。
**Tech Stack:** Vite / React / TypeScript / Tailwind CSS / Vitest
**Spec:** docs/superpowers/specs/2026-12-23-trigger-check-design.md

## Global Constraints
- 文書・コメント・コミットは日本語。公式の画像・ロゴは使わない
- 外部への通信、入力の保存をしない
- lint / test / build がすべて通ってからコミットする

## Review Focus
1. めくる途中の連打：押した回数を取りこぼさない（Task 2・3）
2. めくる途中の入力変更：古い結果を新しい集計に混ぜない（Task 2）
3. 全角数字の入力：半角と同じに扱う（Task 1）
4. 残りトリガー 0 枚・全部トリガー：0% / 100% になる（Task 1）
5. 演出の前に集計が変わる：表になるまで結果が漏れない（Task 3）

### Task 1: 計算と入力の検査
**Files:** `src/calc/trigger.ts`、`src/calc/trigger.test.ts`
**Produces:** `Board { deckSize, visibleTriggers }`、`parseCount(text): number | null`、`checkBoard(deckText, visibleText): { board: Board; errors: [] } | { board: null; errors: string[] }`、`remainingTriggers(board): number`、`theory(board): number`、`draw(board, random: () => number): boolean`、`formatRate(rate: number | null): string`
- [ ] 失敗するテスト → 実装 → 通過 → コミット

### Task 2: 状態
**Files:** `src/state/checkReducer.ts`、`src/state/checkReducer.test.ts`
**Produces:** `CheckState { deckText, visibleText, trials, hits, card: { id, isTrigger, revealed } | null }`、アクション `setDeck / setVisible / flip(isTrigger) / reveal(id) / reset`
- `flip` は、まだ表になっていないカードがあれば先に集計してから次をめくる。`reveal` は id が一致し未集計のときだけ集計する
- [ ] 失敗するテスト → 実装 → 通過 → コミット

### Task 3: 画面
**Files:** `src/ui/App.tsx`、`src/ui/CardStage.tsx`、`src/ui/ResultPanel.tsx`、`src/index.css`、`src/ui/App.test.tsx`
- 0.75 秒後に `reveal`。「動きを減らす」設定では演出なしで即時
- [ ] 失敗するテスト → 実装 → 通過 → 実ブラウザ（360px と広い画面）で確認 → コミット

### Task 4: README・CI・公開
- [ ] README、スクリーンショット、GitHub Actions（check / deploy）
