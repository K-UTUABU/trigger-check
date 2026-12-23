import type { CSSProperties } from 'react'
import { KIND_INFO, type CardKind } from '@/calc/trigger'
import type { Run } from '@/state/checkReducer'
import { REVEAL_MS } from '@/ui/reveal'

const MARK: Record<CardKind, string> = { critical: '★', draw: '引', front: '前', heal: '治', over: '超', blank: '－' }

type Props = { deckSize: number | null; run: Run | null; onFlip: () => void }

/** クリックでめくる山札と、めくったカードを置くトリガーゾーン。結果は App が文字でも知らせる */
export function CardStage({ deckSize, run, onFlip }: Props) {
  const index = run ? Math.floor(run.tick / 2) : 0
  const card = run?.steps[index]
  // 表になったカードだけを、下の列に並べる
  const opened = run ? run.steps.slice(0, Math.ceil(run.tick / 2)) : []
  return (
    <div style={{ '--reveal-ms': `${REVEAL_MS}ms` } as CSSProperties}>
      <div className="stage">
        <div>
          <button type="button" aria-label="山札をめくる" className="deck" disabled={deckSize === null} onClick={onFlip}>
            {/* key を変えて、1 回ごとに切り直しの演出を最初から流す。ボタン自体は作り直さず、フォーカスを保つ */}
            <span key={run?.id ?? 0} className={run ? 'deck-shuffle' : ''}>
              <span className="card-back" />
              <span className="card-back" />
              <span className="card-back" />
            </span>
          </button>
          <p className="zone-label">山札 {deckSize === null ? '—' : `${deckSize - (run ? index + 1 : 0)}枚`}</p>
        </div>
        <div aria-hidden="true">
          <div className="trigger-zone">
            {run && card && (
              <div key={`${run.id}-${index}`} className="flying-card">
                <div className="card-back card-face" />
                <div className={`card-front card-face kind-${card.kind}`}>
                  <span className="text-5xl">{MARK[card.kind]}</span>
                  <span className="text-sm">{card.kind === 'blank' ? 'トリガー以外' : KIND_INFO[card.kind].label}</span>
                </div>
              </div>
            )}
          </div>
          <p className="zone-label">トリガーゾーン</p>
        </div>
      </div>
      <ol aria-label="今回めくったカード" className="mt-2 flex h-11 justify-center gap-1.5">
        {opened.map((step, i) => (
          <li key={i} className={`mini-card kind-${step.kind}`} aria-label={step.kind === 'blank' ? 'トリガー以外' : KIND_INFO[step.kind].label}>
            {MARK[step.kind]}
          </li>
        ))}
      </ol>
    </div>
  )
}
