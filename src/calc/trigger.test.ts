import { describe, expect, it } from 'vitest'
import { checkForm, formatRate, initialForm, parseCount, type Form } from '@/calc/trigger'

describe('parseCount', () => {
  it.each([['30', 30], ['0', 0], [' 7 ', 7], ['３０', 30]])('%s を %i と読む', (text, n) => {
    expect(parseCount(text)).toBe(n)
  })
  it.each(['', '-1', '1.5', 'abc', '1e2'])('「%s」は枚数として読まない', (text) => {
    expect(parseCount(text)).toBeNull()
  })
})

describe('checkForm', () => {
  const none = { critical: '0', draw: '0', front: '0', heal: '0', over: '0' }
  const all = initialForm.total
  const form = (patch: Partial<Form>): Form => ({ ...initialForm, ...patch })

  it('種類ごとに デッキの枚数 − 見えている枚数 を残りにする', () => {
    const { setup, errors } = checkForm(initialForm)
    expect(errors).toEqual([])
    expect(setup?.board).toEqual({ deckSize: 30, remaining: { critical: 5, draw: 2, front: 0, heal: 2, over: 1 } })
  })
  it.each<[string, Partial<Form>]>([
    ['ファイト開始前', { deck: '50', visible: none }],
    ['山札の残りがすべてトリガー', { deck: '10' }],
    ['残りトリガーなし', { deck: '1', visible: all }],
    ['めくる枚数と山札が同じ', { deck: '6', visible: all, flipCount: 6 }],
  ])('%s は正しい', (_, patch) => {
    expect(checkForm(form(patch)).errors).toEqual([])
  })
  it.each<[string, Partial<Form>]>([
    ['山札の枚数は 1〜50', { deck: '0', visible: all }],
    ['山札の枚数は 1〜50', { deck: '51' }],
    ['山札の枚数は 1〜50', { deck: '' }],
    ['ヒールは 0〜4', { total: { ...all, critical: '7', heal: '5' } }],
    ['オーバーは 0〜1', { total: { ...all, critical: '7', over: '2' } }],
    ['ドローは 0〜8', { total: { ...none, draw: '9', critical: '7' } }],
    ['合計が 15枚', { total: { ...all, critical: '7' } }],
    ['ヒールの見えている枚数', { visible: { ...none, heal: '5' } }],
    ['クリティカルの見えている枚数', { visible: { ...none, critical: 'a' } }],
    ['残りトリガー（10枚）', { deck: '9' }],
    ['多すぎます', { deck: '50' }],
    ['めくる枚数（6枚）', { deck: '5', visible: all, flipCount: 6 }],
  ])('誤りを知らせる：%s', (message, patch) => {
    const result = checkForm(form(patch))
    expect(result.setup).toBeNull()
    expect(result.errors.join()).toContain(message)
  })
})

it('百分率は小数第 1 位まで。まだ試していなければ「—」', () => {
  expect(formatRate(9 / 25)).toBe('36.0%')
  expect(formatRate(1)).toBe('100.0%')
  expect(formatRate(null)).toBe('—')
})
