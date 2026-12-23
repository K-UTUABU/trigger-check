import { describe, expect, it } from 'vitest'
import { checkReducer, initialState, type CheckAction } from '@/state/checkReducer'

const run = (...actions: CheckAction[]) => actions.reduce(checkReducer, initialState)

describe('checkReducer', () => {
  it('めくっただけでは集計せず、表になったときに集計する', () => {
    const flipped = run({ type: 'flip', isTrigger: true })
    expect(flipped).toMatchObject({ trials: 0, hits: 0, card: { id: 1, isTrigger: true, revealed: false } })
    expect(checkReducer(flipped, { type: 'reveal', id: 1 })).toMatchObject({ trials: 1, hits: 1, card: { revealed: true } })
  })
  it('トリガー以外は試行だけを増やす', () => {
    expect(run({ type: 'flip', isTrigger: false }, { type: 'reveal', id: 1 })).toMatchObject({ trials: 1, hits: 0 })
  })
  it('表になる前に次をめくっても、前の結果を取りこぼさない', () => {
    const state = run({ type: 'flip', isTrigger: true }, { type: 'flip', isTrigger: false }, { type: 'reveal', id: 2 })
    expect(state).toMatchObject({ trials: 2, hits: 1 })
  })
  it('同じカードを二重に集計しない', () => {
    const state = run({ type: 'flip', isTrigger: true }, { type: 'reveal', id: 1 }, { type: 'reveal', id: 1 })
    expect(state).toMatchObject({ trials: 1, hits: 1 })
  })
  it.each<CheckAction>([
    { type: 'setDeck', text: '20' },
    { type: 'setVisible', text: '8' },
    { type: 'reset' },
  ])('$type で集計とめくり途中のカードを消し、遅れて届いた結果も混ぜない', (action) => {
    const state = run({ type: 'flip', isTrigger: true }, { type: 'reveal', id: 1 }, { type: 'flip', isTrigger: true }, action, { type: 'reveal', id: 2 })
    expect(state).toMatchObject({ trials: 0, hits: 0, card: null })
  })
  it('消したあとにめくったカードは、消す前のカードと番号が重ならない', () => {
    const state = run({ type: 'flip', isTrigger: true }, { type: 'reset' }, { type: 'flip', isTrigger: false }, { type: 'reveal', id: 1 })
    expect(state).toMatchObject({ trials: 0, card: { id: 2, revealed: false } })
  })
  it('リセットしても入力は残る', () => {
    expect(run({ type: 'setDeck', text: '20' }, { type: 'reset' }).deckText).toBe('20')
  })
})
