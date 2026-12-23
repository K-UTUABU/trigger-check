/** めくり始めてから、カードが表になるまでの時間。index.css の --reveal-ms に渡す */
export const REVEAL_MS = 750
/** 表になってから、次の 1 枚をめくり始めるまでの時間 */
export const HOLD_MS = 450

/** 「動きを減らす」設定のときは演出がないので、めくる時間を待たない */
export function tickDelay(tick: number): number {
  if (tick % 2 === 1) return HOLD_MS
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : REVEAL_MS
}
