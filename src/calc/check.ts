import { KINDS, LOSE_DAMAGE, remainingTotal, type CardKind, type Setup } from '@/calc/trigger'

/** めくった 1 枚。damage は処理を終えたあとのダメージ（トリガーチェックでは null） */
export type Step = { kind: CardKind; damage: number | null; healed: boolean }

/** ヒールの条件。めくったヒール自身はまだトリガーゾーンにあり、ダメージに数えない */
function canHeal(damage: number, opponent: number): boolean {
  return damage >= 1 && damage >= opponent
}

/** ダメージチェックで 1 枚めくったあとのダメージ */
export function nextDamage(damage: number, kind: CardKind, opponent: number): number {
  if (kind === 'over') return damage // 除外され、ダメージゾーンに置かれない
  if (kind === 'heal' && canHeal(damage, opponent)) return damage // 1 回復してから自身が置かれる
  return damage + 1
}

type Pile = Record<CardKind, number>
const CARD_KINDS: readonly CardKind[] = [...KINDS, 'blank']

function pileOf({ board }: Setup): Pile {
  return { ...board.remaining, blank: board.deckSize - remainingTotal(board) }
}

/** よく切った山札の一番上を取り出す。残りから 1 枚を無作為に選ぶのと同じ */
function take(pile: Pile, size: number, random: () => number): CardKind {
  let index = Math.floor(random() * size)
  const kind = CARD_KINDS.find((k) => (index -= pile[k]) < 0)!
  pile[kind]--
  return kind
}

/** 1 回分をめくる。1 枚ずつ処理し、ダメージが 6 になったら中断する */
export function runCheck(setup: Setup, random: () => number): Step[] {
  const pile = pileOf(setup)
  const steps: Step[] = []
  let damage = setup.damage
  for (let i = 0; i < setup.flipCount; i++) {
    const kind = take(pile, setup.board.deckSize - i, random)
    if (setup.mode === 'trigger') {
      steps.push({ kind, damage: null, healed: false })
      continue
    }
    const healed = kind === 'heal' && canHeal(damage, setup.opponent)
    damage = nextDamage(damage, kind, setup.opponent)
    steps.push({ kind, damage, healed })
    if (damage >= LOSE_DAMAGE) break
  }
  return steps
}

/**
 * 理論値。めくれ方をすべてたどり、1 回分の「めくる枚数」「出るトリガー」「ダメージ 6」の期待値を求める。
 * trigger は 1 枚あたりの確率で、中断があるときも、試行を増やした実測値が近づく先になる。
 */
export function expectedRates(setup: Setup): { trigger: number; six: number } {
  const pile = pileOf(setup)

  function walk(left: number, size: number, damage: number): { cards: number; hits: number; six: number } {
    if (setup.mode === 'damage' && damage >= LOSE_DAMAGE) return { cards: 0, hits: 0, six: 1 }
    if (left === 0) return { cards: 0, hits: 0, six: 0 }
    const sum = { cards: 1, hits: 0, six: 0 }
    for (const kind of CARD_KINDS) {
      if (pile[kind] === 0) continue
      const p = pile[kind] / size
      pile[kind]--
      const rest = walk(left - 1, size - 1, setup.mode === 'damage' ? nextDamage(damage, kind, setup.opponent) : damage)
      pile[kind]++
      sum.cards += p * rest.cards
      sum.hits += p * (rest.hits + (kind === 'blank' ? 0 : 1))
      sum.six += p * rest.six
    }
    return sum
  }

  const { cards, hits, six } = walk(setup.flipCount, setup.board.deckSize, setup.damage)
  return { trigger: hits / cards, six }
}
