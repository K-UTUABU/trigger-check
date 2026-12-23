/** めくり始めてから、カードが表になるまでの時間。index.css の --reveal-ms に渡す */
export const REVEAL_MS = 750

/** 「動きを減らす」設定のときは演出がないので、待たずに結果を出す */
export function revealDelay(): number {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : REVEAL_MS
}
