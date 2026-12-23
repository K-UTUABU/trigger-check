import { LOSE_DAMAGE } from '@/calc/trigger'

export function DamageMeter({ damage }: { damage: number }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="text-sm text-muted">ダメージ</span>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: LOSE_DAMAGE }, (_, i) => (
          <span key={i} className={`h-5 w-4 rounded-sm border ${i < damage ? 'border-danger bg-danger' : 'border-line'}`} />
        ))}
      </span>
      <span className="font-bold tabular-nums"><span data-testid="damage-now">{damage}</span> / {LOSE_DAMAGE}</span>
    </div>
  )
}
