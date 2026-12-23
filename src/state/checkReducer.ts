import type { Step } from '@/calc/check'
import { initialForm, KINDS, LOSE_DAMAGE, type Form, type Kind } from '@/calc/trigger'

/**
 * めくっている 1 回分。結果（steps）は始めたときに決まっていて、tick に合わせて順に見せる。
 * tick は 1 枚につき 2 つ進む：偶数＝めくる途中、奇数＝表になった。
 */
export type Run = { id: number; steps: Step[]; tick: number; done: boolean }

export type Tally = { trials: number; cards: number; hits: number; six: number; kinds: Record<Kind, number> }

export type CheckState = {
  form: Form
  tally: Tally
  run: Run | null
  /** 最後に使った run の番号。リセットしても戻さず、遅れて届いた tick と取り違えない */
  lastId: number
}

export type CheckAction =
  | { type: 'edit'; patch: Partial<Form> }
  | { type: 'start'; steps: Step[] }
  | { type: 'tick'; id: number; tick: number }
  | { type: 'reset' }

const emptyTally: Tally = { trials: 0, cards: 0, hits: 0, six: 0, kinds: { critical: 0, draw: 0, front: 0, heal: 0, over: 0 } }

export const initialState: CheckState = { form: initialForm, tally: emptyTally, run: null, lastId: 0 }

/** めくり終えていない回があれば、最後まで表にして集計する */
function settle(state: CheckState): CheckState {
  const { run, tally } = state
  if (!run || run.done) return state
  const count = (kind: Step['kind']) => run.steps.filter((step) => step.kind === kind).length
  const kinds = { ...tally.kinds }
  for (const kind of KINDS) kinds[kind] += count(kind)
  return {
    ...state,
    run: { ...run, tick: run.steps.length * 2 - 1, done: true },
    tally: {
      trials: tally.trials + 1,
      cards: tally.cards + run.steps.length,
      hits: tally.hits + run.steps.length - count('blank'),
      six: tally.six + (run.steps.at(-1)?.damage === LOSE_DAMAGE ? 1 : 0),
      kinds,
    },
  }
}

export function checkReducer(state: CheckState, action: CheckAction): CheckState {
  const { run } = state
  switch (action.type) {
    case 'edit':
      return { ...state, form: { ...state.form, ...action.patch }, tally: emptyTally, run: null }
    case 'reset':
      return { ...state, tally: emptyTally, run: null }
    case 'start': {
      const id = state.lastId + 1
      return { ...settle(state), lastId: id, run: { id, steps: action.steps, tick: 0, done: false } }
    }
    case 'tick': {
      if (!run || run.done || run.id !== action.id || run.tick !== action.tick) return state
      const tick = run.tick + 1
      return tick === run.steps.length * 2 - 1 ? settle(state) : { ...state, run: { ...run, tick } }
    }
  }
}
