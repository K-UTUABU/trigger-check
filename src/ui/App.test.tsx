import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/ui/App'
import { REVEAL_MS } from '@/ui/reveal'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

const flip = () => fireEvent.click(screen.getByRole('button', { name: 'チェックする' }))
const waitReveal = () => act(() => { vi.advanceTimersByTime(REVEAL_MS) })
const text = (id: string) => screen.getByTestId(id).textContent
/** 決めた順に値を返す乱数。30 枚・残り 10 枚では 1/3 未満がトリガー */
const sequence = (...values: number[]) => () => values.shift() ?? 0.99

describe('App', () => {
  it('最初は、残りトリガーと理論値だけが出ている', () => {
    render(<App />)
    expect(text('remaining')).toBe('10枚')
    expect(text('theory')).toBe('33.3%')
    expect(text('rate')).toBe('—')
  })

  it('めくると、表になってから結果と集計が出る', () => {
    render(<App random={sequence(0, 0.9)} />)
    flip()
    expect(screen.getByRole('status')).toHaveTextContent('')
    expect(text('trials')).toBe('0回')
    waitReveal()
    expect(screen.getByRole('status')).toHaveTextContent('トリガー！')
    expect([text('trials'), text('hits'), text('rate')]).toEqual(['1回', '1回', '100.0%'])
    flip()
    waitReveal()
    expect(screen.getByRole('status')).toHaveTextContent('トリガー以外')
    expect([text('trials'), text('hits'), text('rate')]).toEqual(['2回', '1回', '50.0%'])
  })

  it('連打しても、押した回数だけ集計する', () => {
    render(<App random={sequence(0, 0.9, 0)} />)
    flip(); flip(); flip()
    waitReveal()
    expect([text('trials'), text('hits')]).toEqual(['3回', '2回'])
  })

  it('めくる途中で入力を変えると、前の結果を集計に入れない', () => {
    render(<App random={() => 0} />)
    flip()
    fireEvent.change(screen.getByLabelText('山札の枚数'), { target: { value: '20' } })
    waitReveal()
    expect(text('trials')).toBe('0回')
    expect(text('theory')).toBe('50.0%')
  })

  it('リセットで集計だけを消す', () => {
    render(<App random={() => 0} />)
    fireEvent.change(screen.getByLabelText('見えているトリガー'), { target: { value: '8' } })
    flip()
    waitReveal()
    fireEvent.click(screen.getByRole('button', { name: 'リセット' }))
    expect(text('trials')).toBe('0回')
    expect(screen.getByLabelText('見えているトリガー')).toHaveValue('8')
  })

  it('入力が誤っている間は、理由を出してめくれないようにする', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('山札の枚数'), { target: { value: '5' } })
    expect(screen.getByRole('alert')).toHaveTextContent('残りトリガー（10枚）が山札（5枚）より多く')
    expect(screen.getByRole('button', { name: 'チェックする' })).toBeDisabled()
    expect(text('theory')).toBe('—')
  })
})
