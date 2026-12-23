import type { expectedRates } from '@/calc/check'
import { formatRate, KIND_INFO, KINDS } from '@/calc/trigger'
import type { Tally } from '@/state/checkReducer'

type Props = { tally: Tally; expected: ReturnType<typeof expectedRates> | null; showSix: boolean }

export function ResultPanel({ tally, expected, showSix }: Props) {
  const { trials, cards, hits, six, kinds } = tally
  const opened = KINDS.filter((kind) => kinds[kind] > 0)
  return (
    <section aria-label="結果" className="panel flex flex-col gap-3">
      <table className="w-full tabular-nums">
        <thead>
          <tr className="text-right text-sm text-muted">
            <td />
            <th scope="col" className="font-normal">実測</th>
            <th scope="col" className="font-normal">理論値</th>
          </tr>
        </thead>
        <tbody>
          <RateRow id="trigger" label="トリガーが出る" note="1枚あたり" rate={cards === 0 ? null : hits / cards} theory={expected && expected.trigger} />
          {showSix && (
            <RateRow id="six" label="ダメージ6に達する" note="1回あたり" rate={trials === 0 ? null : six / trials} theory={expected && expected.six} />
          )}
        </tbody>
      </table>
      <dl className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
        <Count label="試行回数" id="trials" value={`${trials}回`} />
        <Count label="めくった枚数" id="cards" value={`${cards}枚`} />
        <Count label="出たトリガー" id="hits" value={`${hits}枚`} />
      </dl>
      {opened.length > 0 && (
        <p className="text-sm text-muted">内訳：{opened.map((kind) => `${KIND_INFO[kind].label} ${kinds[kind]}`).join('、')}</p>
      )}
    </section>
  )
}

function RateRow({ id, label, note, rate, theory }: { id: string; label: string; note: string; rate: number | null; theory: number | null }) {
  return (
    <tr className="text-right">
      <th scope="row" className="py-1 text-left font-normal">{label}<span className="block text-xs text-muted">{note}</span></th>
      <td data-testid={`${id}-rate`} className="text-xl font-bold">{formatRate(rate)}</td>
      <td data-testid={`${id}-theory`} className="pl-3">{formatRate(theory)}</td>
    </tr>
  )
}

function Count({ label, id, value }: { label: string; id: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd data-testid={id} className="text-lg font-bold tabular-nums">{value}</dd>
    </div>
  )
}
