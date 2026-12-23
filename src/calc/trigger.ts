/** メインデッキとライドデッキを合わせたトリガーの枚数（スタンダード） */
export const TOTAL_TRIGGERS = 16
export const MAX_DECK = 50
/** ライドデッキに入るユニットの最大枚数。ここにトリガーが入る構築もある */
const MAX_RIDE_UNITS = 5

export type Board = { deckSize: number; visibleTriggers: number }

export type BoardCheck = { board: Board; errors: [] } | { board: null; errors: string[] }

/** 0 以上の整数だけを枚数として読む。全角の数字も受け付ける */
export function parseCount(text: string): number | null {
  const normalized = text.normalize('NFKC').trim()
  return /^\d+$/.test(normalized) ? Number(normalized) : null
}

export function checkBoard(deckText: string, visibleText: string): BoardCheck {
  const deckSize = parseCount(deckText)
  const visibleTriggers = parseCount(visibleText)
  const errors: string[] = []
  const deckOk = deckSize !== null && deckSize >= 1 && deckSize <= MAX_DECK
  const visibleOk = visibleTriggers !== null && visibleTriggers <= TOTAL_TRIGGERS
  if (!deckOk) errors.push(`山札の枚数は 1〜${MAX_DECK} の整数で入れてください`)
  if (!visibleOk) errors.push(`見えているトリガーは 0〜${TOTAL_TRIGGERS} の整数で入れてください`)
  if (!deckOk || !visibleOk) return { board: null, errors }

  const board = { deckSize, visibleTriggers }
  const remaining = remainingTriggers(board)
  if (remaining > deckSize) {
    return { board: null, errors: [`残りトリガー（${remaining}枚）が山札（${deckSize}枚）より多くなっています`] }
  }
  if (visibleTriggers > MAX_DECK - deckSize + MAX_RIDE_UNITS) {
    return { board: null, errors: [`山札が ${deckSize}枚のときに見えているトリガーとしては多すぎます`] }
  }
  return { board, errors: [] }
}

export function remainingTriggers({ visibleTriggers }: Board): number {
  return TOTAL_TRIGGERS - visibleTriggers
}

export function theory(board: Board): number {
  return remainingTriggers(board) / board.deckSize
}

/**
 * よく切った山札の一番上をめくり、トリガーなら true を返す。
 * 一番上のカードはどれも等しい確率なので、山札から 1 枚を無作為に選ぶのと同じ。
 */
export function draw(board: Board, random: () => number): boolean {
  return Math.floor(random() * board.deckSize) < remainingTriggers(board)
}

export function formatRate(rate: number | null): string {
  return rate === null ? '—' : `${(rate * 100).toFixed(1)}%`
}
