import { describe, expect, it } from 'vitest'
import { checkBoard, draw, formatRate, parseCount, remainingTriggers, theory } from '@/calc/trigger'

describe('parseCount', () => {
  it.each([['30', 30], ['0', 0], [' 7 ', 7], ['３０', 30]])('%s を %i と読む', (text, n) => {
    expect(parseCount(text)).toBe(n)
  })
  it.each(['', '-1', '1.5', 'abc', '1e2'])('「%s」は枚数として読まない', (text) => {
    expect(parseCount(text)).toBeNull()
  })
})

describe('checkBoard', () => {
  it.each([
    ['30', '6'],
    ['50', '0'], // ファイト開始前
    ['50', '5'], // ライドデッキのユニット 5 枚がすべて見えている
    ['10', '6'], // 残りがすべてトリガー
    ['1', '16'], // 残りトリガーなし
  ])('山札 %s・見えている %s は正しい', (deck, visible) => {
    const result = checkBoard(deck, visible)
    expect(result.errors).toEqual([])
    expect(result.board).toEqual({ deckSize: Number(deck), visibleTriggers: Number(visible) })
  })
  it.each([
    ['0', '16', '1〜50'],
    ['51', '0', '1〜50'],
    ['', '6', '1〜50'],
    ['30', '17', '0〜16'],
    ['30', '', '0〜16'],
    ['9', '6', '残りトリガー（10枚）'],
    ['50', '6', '多すぎます'],
  ])('山札「%s」・見えている「%s」は誤り', (deck, visible, message) => {
    const result = checkBoard(deck, visible)
    expect(result.board).toBeNull()
    expect(result.errors.join()).toContain(message)
  })
})

describe('確率', () => {
  const board = { deckSize: 30, visibleTriggers: 6 }

  it('残りトリガーは 16 から見えている枚数を引いた数', () => {
    expect(remainingTriggers(board)).toBe(10)
  })
  it('理論値は 残りトリガー ÷ 山札', () => {
    expect(theory(board)).toBeCloseTo(1 / 3, 10)
  })
  it('山札のどの位置が出ても等しく扱い、30 通りのうち 10 通りがトリガーになる', () => {
    const results = Array.from({ length: 30 }, (_, i) => draw(board, () => (i + 0.5) / 30))
    expect(results.filter(Boolean)).toHaveLength(10)
  })
  it('残りトリガーが 0 枚なら出ず、山札がすべてトリガーなら必ず出る', () => {
    for (const r of [0, 0.5, 0.999999]) {
      expect(draw({ deckSize: 10, visibleTriggers: 16 }, () => r)).toBe(false)
      expect(draw({ deckSize: 10, visibleTriggers: 6 }, () => r)).toBe(true)
    }
  })
  it('実際の乱数で 10 万回めくると、理論値から標準誤差の 5 倍以内に収まる', () => {
    const n = 100_000
    let hits = 0
    for (let i = 0; i < n; i++) if (draw(board, Math.random)) hits++
    const p = theory(board)
    expect(Math.abs(hits / n - p)).toBeLessThan(5 * Math.sqrt((p * (1 - p)) / n))
  })
})

it('百分率は小数第 1 位まで。まだ試していなければ「—」', () => {
  expect(formatRate(9 / 25)).toBe('36.0%')
  expect(formatRate(1)).toBe('100.0%')
  expect(formatRate(null)).toBe('—')
})
