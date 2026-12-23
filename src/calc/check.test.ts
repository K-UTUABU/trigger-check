import { describe, expect, it } from 'vitest'
import { expectedRates, nextDamage, runCheck } from '@/calc/check'
import type { CardKind, Setup } from '@/calc/trigger'

/** 山札 30・残り 10（ヒール 2・オーバー 1）。ダメージが増えないカードは 3 枚 */
const board = { deckSize: 30, remaining: { critical: 5, draw: 2, front: 0, heal: 2, over: 1 } }
const damageSetup = (damage: number, flipCount: number, opponent = 0): Setup => ({ board, flipCount, mode: 'damage', damage, opponent })
const triggerSetup = (flipCount: number): Setup => ({ board, flipCount, mode: 'trigger', damage: 0, opponent: 0 })

describe('nextDamage', () => {
  it.each<[number, CardKind, number, number, string]>([
    [3, 'blank', 0, 4, 'トリガー以外は 1 増える'],
    [3, 'critical', 0, 4, 'クリティカルも 1 増える'],
    [5, 'blank', 0, 6, '6 に達する'],
    [5, 'heal', 0, 5, 'ヒールは 1 回復してから自身が置かれる'],
    [4, 'heal', 4, 4, '相手と同じなら回復する'],
    [3, 'heal', 4, 4, '相手より少なければ回復しない（公式の例 2）'],
    [0, 'heal', 0, 1, 'ダメージがなければ回復できない'],
    [5, 'over', 5, 5, 'オーバーは除外される'],
  ])('ダメージ %i で %s（相手 %i）→ %i：%s', (damage, kind, opponent, after) => {
    expect(nextDamage(damage, kind, opponent)).toBe(after)
  })
})

describe('runCheck', () => {
  it('1 回分の途中では戻さない：山札を全部めくると、内訳がちょうど一致する', () => {
    const setup: Setup = { ...triggerSetup(6), board: { deckSize: 6, remaining: { critical: 1, draw: 1, front: 1, heal: 1, over: 1 } } }
    const kinds = runCheck(setup, Math.random).map((step) => step.kind)
    expect(kinds.sort()).toEqual(['blank', 'critical', 'draw', 'front', 'heal', 'over'])
  })
  it('ダメージが 6 に達したら、残りをめくらない', () => {
    const steps = runCheck(damageSetup(4, 6), () => 0.999)
    expect(steps).toEqual([
      { kind: 'blank', damage: 5, healed: false },
      { kind: 'blank', damage: 6, healed: false },
    ])
  })
  it('トリガーチェックは中断せず、ダメージを扱わない', () => {
    const steps = runCheck(triggerSetup(6), () => 0.999)
    expect(steps).toHaveLength(6)
    expect(steps[5].damage).toBeNull()
  })
  it('ヒールで回復したことを記録する', () => {
    const onlyHeal: Setup = { ...damageSetup(5, 1), board: { deckSize: 1, remaining: { critical: 0, draw: 0, front: 0, heal: 1, over: 0 } } }
    expect(runCheck(onlyHeal, () => 0)).toEqual([{ kind: 'heal', damage: 5, healed: true }])
    expect(runCheck({ ...onlyHeal, damage: 0 }, () => 0)).toEqual([{ kind: 'heal', damage: 1, healed: false }])
  })
})

describe('expectedRates（手計算との一致）', () => {
  it.each([1, 2, 6])('トリガーチェックは %i 枚めくっても 1 枚あたり 残り ÷ 山札', (n) => {
    expect(expectedRates(triggerSetup(n)).trigger).toBeCloseTo(10 / 30, 10)
  })
  it('ダメージ 5 で 1 枚：ヒールとオーバー以外で 6 になる', () => {
    expect(expectedRates(damageSetup(5, 1)).six).toBeCloseTo(27 / 30, 10)
  })
  it('ダメージ 4 で 1 枚なら 6 にならず、2 枚なら両方がダメージのとき', () => {
    expect(expectedRates(damageSetup(4, 1)).six).toBe(0)
    expect(expectedRates(damageSetup(4, 2)).six).toBeCloseTo((27 / 30) * (26 / 29), 10)
  })
  it('ダメージ 4 で 3 枚：3 枚のうち 2 枚以上がダメージのとき', () => {
    // C(30,3)=4060 通り。3 枚とも：C(27,3)=2925、2 枚だけ：C(27,2)×3=1053
    expect(expectedRates(damageSetup(4, 3)).six).toBeCloseTo((2925 + 1053) / 4060, 10)
  })
  it('相手のほうがダメージが多いと、ヒールでも 6 に近づく', () => {
    // ダメージ 4・相手 5。1 枚目：ダメージ 27/30、回復できないヒール 2/30、オーバー 1/30
    // 2 枚目（ダメージ 5 になり相手と同じ）は、ヒールなら耐える
    expect(expectedRates(damageSetup(4, 2, 5)).six).toBeCloseTo((27 / 30) * (26 / 29) + (2 / 30) * (27 / 29), 10)
  })
})

it.each([damageSetup(3, 4), damageSetup(4, 6, 5), damageSetup(0, 6), triggerSetup(3)])('10 万回の試行が理論値とほぼ一致する（%#）', (setup) => {
  const n = 100_000
  let cards = 0, hits = 0, six = 0
  for (let i = 0; i < n; i++) {
    const steps = runCheck(setup, Math.random)
    cards += steps.length
    hits += steps.filter((s) => s.kind !== 'blank').length
    if (steps.at(-1)?.damage === 6) six++
  }
  const expected = expectedRates(setup)
  // 標準誤差は最大でも 0.0016。その 5 倍以上の余裕を取る
  expect(Math.abs(hits / cards - expected.trigger)).toBeLessThan(0.01)
  expect(Math.abs(six / n - expected.six)).toBeLessThan(0.01)
})
