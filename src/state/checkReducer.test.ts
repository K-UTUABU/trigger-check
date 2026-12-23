import { describe, expect, it } from 'vitest'
import type { Step } from '@/calc/check'
import { checkReducer, initialState, type CheckAction } from '@/state/checkReducer'

const run = (...actions: CheckAction[]) => actions.reduce(checkReducer, initialState)
const cards = (...kinds: Step['kind'][]): Step[] => kinds.map((kind) => ({ kind, damage: null, healed: false }))
const start = (...kinds: Step['kind'][]): CheckAction => ({ type: 'start', steps: cards(...kinds) })
const tick = (id: number, tickNo: number): CheckAction => ({ type: 'tick', id, tick: tickNo })

describe('checkReducer', () => {
  it('1 枚ずつ表にし、最後の 1 枚が表になったときに 1 回分を集計する', () => {
    const half = run(start('heal', 'blank'), tick(1, 0), tick(1, 1))
    expect(half).toMatchObject({ run: { tick: 2, done: false }, tally: { trials: 0, cards: 0 } })
    const end = checkReducer(half, tick(1, 2))
    expect(end.run?.done).toBe(true)
    expect(end.tally).toMatchObject({ trials: 1, cards: 2, hits: 1, six: 0, kinds: { heal: 1, critical: 0 } })
  })
  it('ダメージ 6 に達した回を数える', () => {
    const steps: Step[] = [{ kind: 'blank', damage: 6, healed: false }]
    expect(run({ type: 'start', steps }, tick(1, 0)).tally).toMatchObject({ trials: 1, six: 1 })
  })
  it('めくり終える前に次を始めても、前の回を取りこぼさない', () => {
    const state = run(start('critical', 'draw'), start('blank'), tick(2, 0))
    expect(state.tally).toMatchObject({ trials: 2, cards: 3, hits: 2 })
  })
  it('遅れて届いた古い tick や、同じ tick の二重の処理を無視する', () => {
    const state = run(start('critical'), tick(1, 0), tick(1, 0), start('blank'), tick(1, 0))
    expect(state.tally.trials).toBe(1)
    expect(state.run).toMatchObject({ id: 2, tick: 0 })
  })
  it.each<CheckAction>([{ type: 'edit', patch: { flipCount: 2 } }, { type: 'reset' }])(
    '$type で集計と途中のカードを消し、前の回を混ぜない', (action) => {
      const state = run(start('critical'), tick(1, 0), start('critical'), action, tick(2, 0))
      expect(state).toMatchObject({ run: null, tally: { trials: 0, hits: 0 } })
      expect(checkReducer(state, start('blank')).run?.id).toBe(3)
    })
  it('リセットしても入力は残る', () => {
    expect(run({ type: 'edit', patch: { deck: '20' } }, { type: 'reset' }).form.deck).toBe('20')
  })
})
