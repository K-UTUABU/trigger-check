import type { CSSProperties } from 'react'
import type { CheckedCard } from '@/state/checkReducer'
import { REVEAL_MS } from '@/ui/reveal'

/** 山札と、めくったカードを置くトリガーゾーン。見た目だけなので、結果は別に文字で知らせる */
export function CardStage({ deckSize, card }: { deckSize: number | null; card: CheckedCard | null }) {
  return (
    <div className="stage" aria-hidden="true" style={{ '--reveal-ms': `${REVEAL_MS}ms` } as CSSProperties}>
      <div>
        {/* key を変えて、めくるたびに切り直しの演出を最初から流す */}
        <div key={card?.id ?? 0} className={`deck ${card ? 'deck-shuffle' : ''}`}>
          <div className="card-back" />
          <div className="card-back" />
          <div className="card-back" />
        </div>
        <p className="zone-label">山札 {deckSize === null ? '—' : `${deckSize}枚`}</p>
      </div>
      <div>
        <div className="trigger-zone">
          {card && (
            <div key={card.id} className="flying-card">
              <div className="card-back card-face" />
              <div className={`card-front card-face ${card.isTrigger ? 'is-trigger' : 'is-blank'}`}>
                <svg viewBox="0 0 40 40" className="w-1/2">
                  {card.isTrigger
                    ? <path d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="currentColor" />
                    : <path d="M8 20h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />}
                </svg>
                <span>{card.isTrigger ? 'トリガー' : 'トリガー以外'}</span>
              </div>
            </div>
          )}
        </div>
        <p className="zone-label">トリガーゾーン</p>
      </div>
    </div>
  )
}
