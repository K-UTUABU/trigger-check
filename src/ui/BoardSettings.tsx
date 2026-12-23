import { KIND_INFO, KINDS, parseCount, type Form, type Kind } from '@/calc/trigger'

type Props = { form: Form; errors: string[]; onEdit: (patch: Partial<Form>) => void }

/** 山札の枚数と、種類ごとのトリガーの枚数 */
export function BoardSettings({ form, errors, onEdit }: Props) {
  const { deck, total, visible } = form
  const sum = (counts: Record<Kind, string>) => KINDS.reduce((n, kind) => n + (parseCount(counts[kind]) ?? 0), 0)
  const left = (kind: Kind) => (parseCount(total[kind]) ?? 0) - (parseCount(visible[kind]) ?? 0)
  return (
    <section aria-label="盤面" className="panel flex flex-col gap-3">
      <label className="flex items-center justify-between">
        山札の枚数
        <span className="flex items-center gap-2"><CountInput label="山札の枚数" value={deck} onChange={(text) => onEdit({ deck: text })} />枚</span>
      </label>
      {errors.length > 0 && (
        <ul role="alert" className="text-sm text-danger">
          {errors.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}
      <table className="w-full text-center tabular-nums">
        <thead>
          <tr className="text-sm text-muted">
            <th scope="col" className="text-left font-normal">トリガー</th>
            <th scope="col" className="font-normal">デッキ</th>
            <th scope="col" className="font-normal">見えている</th>
            <th scope="col" className="font-normal">残り</th>
          </tr>
        </thead>
        <tbody>
          {KINDS.map((kind) => {
            const { label } = KIND_INFO[kind]
            return (
              <tr key={kind}>
                <th scope="row" className="text-left font-normal">{label}</th>
                <td className="py-1"><CountInput label={`${label}のデッキの枚数`} value={total[kind]} onChange={(text) => onEdit({ total: { ...total, [kind]: text } })} /></td>
                <td><CountInput label={`${label}の見えている枚数`} value={visible[kind]} onChange={(text) => onEdit({ visible: { ...visible, [kind]: text } })} /></td>
                <td className="font-bold">{left(kind)}</td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-line font-bold">
            <th scope="row" className="pt-2 text-left font-normal">合計</th>
            <td className="pt-2">{sum(total)}</td>
            <td className="pt-2">{sum(visible)}</td>
            <td className="pt-2">{sum(total) - sum(visible)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}

function CountInput({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      className="w-14 rounded-md border border-line bg-field px-2 py-1.5 text-center text-lg"
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
