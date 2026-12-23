/** メインデッキとライドデッキを合わせたトリガーの枚数（スタンダード） */
export const TOTAL_TRIGGERS = 16
export const MAX_DECK = 50
export const MAX_FLIP = 6
/** ダメージがこの枚数になると負け */
export const LOSE_DAMAGE = 6
/** ライドデッキに入るユニットの最大枚数。ここにトリガーが入る構築もある */
const MAX_RIDE_UNITS = 5

export const KINDS = ['critical', 'draw', 'front', 'heal', 'over'] as const
export type Kind = (typeof KINDS)[number]
export type CardKind = Kind | 'blank'

/** 種類ごとの名前と、デッキに入れられる上限 */
export const KIND_INFO: Record<Kind, { label: string; limit: number }> = {
  critical: { label: 'クリティカル', limit: 8 },
  draw: { label: 'ドロー', limit: 8 },
  front: { label: 'フロント', limit: 8 },
  heal: { label: 'ヒール', limit: 4 },
  over: { label: 'オーバー', limit: 1 },
}

export type Mode = 'trigger' | 'damage'

/** 画面の入力。枚数は打っている途中の文字のまま持つ */
export type Form = {
  deck: string
  total: Record<Kind, string>
  visible: Record<Kind, string>
  mode: Mode
  flipCount: number
  damage: number
  opponent: number
}

export const initialForm: Form = {
  deck: '30',
  total: { critical: '8', draw: '3', front: '0', heal: '4', over: '1' },
  visible: { critical: '3', draw: '1', front: '0', heal: '2', over: '0' },
  mode: 'trigger',
  flipCount: 1,
  damage: 0,
  opponent: 0,
}

export type Board = { deckSize: number; remaining: Record<Kind, number> }

/** 検査に通った、めくれる状態の設定。damage と opponent はダメージチェックだけで使う */
export type Setup = { board: Board; mode: Mode; flipCount: number; damage: number; opponent: number }

export type FormCheck = { setup: Setup; errors: [] } | { setup: null; errors: string[] }

/** 0 以上の整数だけを枚数として読む。全角の数字も受け付ける */
export function parseCount(text: string): number | null {
  const normalized = text.normalize('NFKC').trim()
  return /^\d+$/.test(normalized) ? Number(normalized) : null
}

export function checkForm({ deck, total, visible, mode, flipCount, damage, opponent }: Form): FormCheck {
  const errors: string[] = []
  const deckSize = parseCount(deck) ?? 0
  if (deckSize < 1 || deckSize > MAX_DECK) errors.push(`山札の枚数は 1〜${MAX_DECK} の整数で入れてください`)

  const remaining = { critical: 0, draw: 0, front: 0, heal: 0, over: 0 }
  let totalSum = 0
  let visibleSum = 0
  let totalOk = true
  for (const kind of KINDS) {
    const { label, limit } = KIND_INFO[kind]
    const inDeck = parseCount(total[kind])
    if (inDeck === null || inDeck > limit) {
      errors.push(`${label}は 0〜${limit} の整数で入れてください`)
      totalOk = false
      continue
    }
    const seen = parseCount(visible[kind])
    if (seen === null || seen > inDeck) {
      errors.push(`${label}の見えている枚数は 0〜${inDeck} の整数で入れてください`)
      totalSum += inDeck
      continue
    }
    totalSum += inDeck
    visibleSum += seen
    remaining[kind] = inDeck - seen
  }
  if (totalOk && totalSum !== TOTAL_TRIGGERS) {
    errors.push(`デッキのトリガーは合計 ${TOTAL_TRIGGERS}枚にしてください（今は合計が ${totalSum}枚）`)
  }
  if (errors.length > 0) return { setup: null, errors }

  const board = { deckSize, remaining }
  const left = remainingTotal(board)
  if (left > deckSize) errors.push(`残りトリガー（${left}枚）が山札（${deckSize}枚）より多くなっています`)
  if (visibleSum > MAX_DECK - deckSize + MAX_RIDE_UNITS) {
    errors.push(`山札が ${deckSize}枚のときに見えているトリガーとしては多すぎます`)
  }
  if (flipCount > deckSize) errors.push(`めくる枚数（${flipCount}枚）が山札（${deckSize}枚）より多くなっています`)
  if (errors.length > 0) return { setup: null, errors }
  return { setup: { board, mode, flipCount, damage, opponent }, errors: [] }
}

export function remainingTotal({ remaining }: Board): number {
  return KINDS.reduce((sum, kind) => sum + remaining[kind], 0)
}

export function formatRate(rate: number | null): string {
  return rate === null ? '—' : `${(rate * 100).toFixed(1)}%`
}
