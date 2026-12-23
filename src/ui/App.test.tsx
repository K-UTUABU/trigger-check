import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/ui/App'
import { HOLD_MS, REVEAL_MS } from '@/ui/reveal'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

const deck = () => screen.getByRole('button', { name: '山札をめくる' })
const flip = () => fireEvent.click(deck())
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
/** n 枚を最後までめくる */
const waitCards = (n: number) => { for (let i = 0; i < n; i++) { wait(REVEAL_MS); wait(HOLD_MS) } }
const text = (id: string) => screen.getByTestId(id).textContent
const status = () => screen.getByRole('status')
const choose = (group: string, name: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name }))
/** 初期値の山札は クリ 5・ドロ 2・フロ 0・ヒル 2・オバ 1・以外 20 の順に並ぶ（計 30） */
const CRITICAL = 0, HEAL = 7.5 / 30, BLANK = 0.99
/** ヒールを 1 枚めくったあと（計 29）のオーバーの位置 */
const OVER_AFTER_HEAL = 8.5 / 29
const sequence = (...values: number[]) => () => values.shift() ?? BLANK

describe('トリガーチェック', () => {
  it('山札をクリックすると、表になってから種類と集計が出る', () => {
    render(<App random={sequence(CRITICAL, BLANK)} />)
    expect([text('trigger-rate'), text('trigger-theory')]).toEqual(['—', '33.3%'])
    flip()
    expect(status()).toBeEmptyDOMElement()
    expect(text('trials')).toBe('0回')
    waitCards(1)
    expect(status()).toHaveTextContent('クリティカルトリガー！')
    expect([text('trials'), text('trigger-rate')]).toEqual(['1回', '100.0%'])
    flip(); waitCards(1)
    expect(status()).toHaveTextContent('トリガー以外')
    expect([text('trials'), text('trigger-rate')]).toEqual(['2回', '50.0%'])
    expect(screen.queryByTestId('six-rate')).toBeNull()
  })

  it('選んだ枚数を 1 枚ずつめくる', () => {
    render(<App random={sequence(CRITICAL, HEAL)} />)
    choose('めくる枚数', '3')
    flip(); wait(REVEAL_MS)
    expect(status()).toHaveTextContent('クリティカルトリガー！')
    expect(text('trials')).toBe('0回')
    wait(HOLD_MS)
    expect(status()).toBeEmptyDOMElement()
    waitCards(2)
    expect([text('trials'), text('cards'), text('hits')]).toEqual(['1回', '3枚', '2枚'])
  })

  it('連打しても、押した回数だけ集計する', () => {
    render(<App random={sequence(CRITICAL, BLANK, CRITICAL)} />)
    flip(); flip(); flip()
    waitCards(1)
    expect([text('trials'), text('hits')]).toEqual(['3回', '2枚'])
  })
})

describe('ダメージチェック', () => {
  it('ダメージ 6 で中断し、到達した確率を出す', () => {
    render(<App random={sequence(HEAL, OVER_AFTER_HEAL, BLANK)} />)
    choose('チェックの種類', 'ダメージチェック')
    choose('現在のダメージ', '5')
    choose('めくる枚数', '6')
    expect(text('six-rate')).toBe('—')
    flip(); wait(REVEAL_MS)
    expect(status()).toHaveTextContent('ヒールトリガー！ 1回復')
    expect(text('damage-now')).toBe('5')
    wait(HOLD_MS); waitCards(1)
    expect(status()).toBeEmptyDOMElement()
    expect(text('damage-now')).toBe('5')
    waitCards(5)
    expect(status()).toHaveTextContent('ダメージ6に到達')
    expect([text('damage-now'), text('cards'), text('six-rate')]).toEqual(['6', '3枚', '100.0%'])
  })
})

describe('入力', () => {
  it('めくる途中で入力を変えると、前の結果を集計に入れない', () => {
    render(<App random={() => CRITICAL} />)
    flip()
    fireEvent.change(screen.getByLabelText('山札の枚数'), { target: { value: '20' } })
    waitCards(1)
    expect([text('trials'), text('trigger-theory')]).toEqual(['0回', '50.0%'])
  })
  it('リセットで集計だけを消す', () => {
    render(<App random={() => CRITICAL} />)
    fireEvent.change(screen.getByLabelText('ヒールの見えている枚数'), { target: { value: '3' } })
    flip(); waitCards(1)
    fireEvent.click(screen.getByRole('button', { name: 'リセット' }))
    expect(text('trials')).toBe('0回')
    expect(screen.getByLabelText('ヒールの見えている枚数')).toHaveValue('3')
  })
  it('入力が誤っている間は、理由を出してめくれないようにする', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('クリティカルのデッキの枚数'), { target: { value: '7' } })
    expect(screen.getByRole('alert')).toHaveTextContent('合計が 15枚')
    expect(deck()).toBeDisabled()
    expect(text('trigger-theory')).toBe('—')
  })
})
