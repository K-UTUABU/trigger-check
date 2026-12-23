import { formatRate } from '@/calc/trigger'

type Props = { trials: number; hits: number; theory: number | null }

export function ResultPanel({ trials, hits, theory }: Props) {
  return (
    <section aria-label="結果" className="panel grid grid-cols-2 gap-x-4 gap-y-3">
      <Item label="実測の確率" id="rate" value={formatRate(trials === 0 ? null : hits / trials)} big />
      <Item label="理論値" id="theory" value={formatRate(theory)} big />
      <Item label="チェックした回数" id="trials" value={`${trials}回`} />
      <Item label="トリガーが出た回数" id="hits" value={`${hits}回`} />
    </section>
  )
}

function Item({ label, id, value, big = false }: { label: string; id: string; value: string; big?: boolean }) {
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p data-testid={id} className={`font-bold tabular-nums ${big ? 'text-3xl' : 'text-xl'}`}>{value}</p>
    </div>
  )
}
