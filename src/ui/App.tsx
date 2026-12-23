import { useEffect, useReducer } from 'react'
import { expectedRates, runCheck, type Step } from '@/calc/check'
import { checkForm, KIND_INFO, LOSE_DAMAGE, MAX_FLIP, type Form, type Mode } from '@/calc/trigger'
import { checkReducer, initialState } from '@/state/checkReducer'
import { BoardSettings } from '@/ui/BoardSettings'
import { CardStage } from '@/ui/CardStage'
import { Choice } from '@/ui/Choice'
import { DamageMeter } from '@/ui/DamageMeter'
import { ResultPanel } from '@/ui/ResultPanel'
import { tickDelay } from '@/ui/reveal'

const MODES: { value: Mode; label: string }[] = [
  { value: 'trigger', label: 'トリガーチェック' },
  { value: 'damage', label: 'ダメージチェック' },
]
const numbers = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }))
const FLIPS = numbers(1, MAX_FLIP)
const DAMAGES = numbers(0, LOSE_DAMAGE - 1)

function message({ kind, damage, healed }: Step): string {
  if (damage === LOSE_DAMAGE) return 'ダメージ6に到達'
  if (kind === 'blank') return 'トリガー以外'
  return `${KIND_INFO[kind].label}トリガー！${healed ? ' 1回復' : ''}`
}

/** random はテストで結果を決めるために差し替えられるようにしている */
export default function App({ random = Math.random }: { random?: () => number }) {
  const [{ form, tally, run }, dispatch] = useReducer(checkReducer, initialState)
  const { setup, errors } = checkForm(form)
  const isDamage = form.mode === 'damage'
  const edit = (patch: Partial<Form>) => dispatch({ type: 'edit', patch })

  // 1 枚ずつ、めくる → 表で少し見せる、を進める。次を始めたときや入力を変えたときは取り消す
  const id = run?.id
  const tick = run?.tick
  const done = run?.done
  useEffect(() => {
    if (id === undefined || tick === undefined || done) return
    const timer = setTimeout(() => dispatch({ type: 'tick', id, tick }), tickDelay(tick))
    return () => clearTimeout(timer)
  }, [id, tick, done])

  // 表になっているカード（めくる途中は null）と、表になった最後のカードまでのダメージ
  const opened = run && run.tick % 2 === 1 ? run.steps[(run.tick - 1) / 2] : null
  const damageNow = (run && run.tick > 0 ? run.steps[Math.ceil(run.tick / 2) - 1].damage : null) ?? form.damage

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-6 lg:max-w-4xl">
      <h1 className="text-xl font-bold">ヴァンガード トリガーチェック</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <section aria-label="チェックの設定" className="panel flex flex-col gap-3">
            <Choice label="チェックの種類" options={MODES} value={form.mode} onChange={(mode) => edit({ mode })} />
            <Choice label="めくる枚数" options={FLIPS} value={form.flipCount} onChange={(flipCount) => edit({ flipCount })} />
            {isDamage && (
              <>
                <Choice label="現在のダメージ" options={DAMAGES} value={form.damage} onChange={(damage) => edit({ damage })} />
                <Choice label="相手のダメージ（ヒールの条件）" options={DAMAGES} value={form.opponent} onChange={(opponent) => edit({ opponent })} />
              </>
            )}
          </section>
          <section aria-label="山札" className="flex flex-col gap-2">
            <p className="text-center text-sm text-muted">{setup ? '山札をクリックしてめくる' : '盤面の入力を直すとめくれます'}</p>
            <CardStage
              deckSize={setup?.board.deckSize ?? null}
              run={run}
              onFlip={() => setup && dispatch({ type: 'start', steps: runCheck(setup, random) })}
            />
            {isDamage && <DamageMeter damage={damageNow} />}
            <p role="status" className={`h-8 text-center text-xl font-bold ${opened?.damage === LOSE_DAMAGE ? 'text-danger' : opened?.kind === 'blank' ? 'text-muted' : 'text-gold'}`}>
              {opened ? message(opened) : ''}
            </p>
          </section>
        </div>
        <div className="flex flex-col gap-4">
          <ResultPanel tally={tally} expected={setup && expectedRates(setup)} showSix={isDamage} />
          <button type="button" className="button bg-field" onClick={() => dispatch({ type: 'reset' })}>リセット</button>
          <BoardSettings form={form} errors={errors} onEdit={edit} />
        </div>
      </div>
      <p className="text-sm text-muted">
        スタンダードのルール（トリガーはデッキ全体で 16 枚）で計算します。1 回分をめくり終えたら、カードを山札に戻して切り直します。設定を変えると集計は 0 に戻ります。
      </p>
      <p className="text-xs text-muted">個人が作った非公式のツールです。</p>
    </main>
  )
}
