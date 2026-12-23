import { useEffect, useReducer } from 'react'
import { checkBoard, draw, remainingTriggers, theory } from '@/calc/trigger'
import { checkReducer, initialState } from '@/state/checkReducer'
import { CardStage } from '@/ui/CardStage'
import { ResultPanel } from '@/ui/ResultPanel'
import { revealDelay } from '@/ui/reveal'

/** random はテストで結果を決めるために差し替えられるようにしている */
export default function App({ random = Math.random }: { random?: () => number }) {
  const [state, dispatch] = useReducer(checkReducer, initialState)
  const { deckText, visibleText, trials, hits, card } = state
  const { board, errors } = checkBoard(deckText, visibleText)

  // カードが表になるころに集計へ入れる。次をめくったときや入力を変えたときは取り消す
  const cardId = card?.id
  useEffect(() => {
    if (cardId === undefined) return
    const timer = setTimeout(() => dispatch({ type: 'reveal', id: cardId }), revealDelay())
    return () => clearTimeout(timer)
  }, [cardId])

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-6">
      <h1 className="text-xl font-bold">ヴァンガード トリガーチェック</h1>

      <section aria-label="盤面" className="panel flex flex-col gap-3">
        <CountField label="山札の枚数" value={deckText} onChange={(text) => dispatch({ type: 'setDeck', text })} />
        <CountField label="見えているトリガー" value={visibleText} onChange={(text) => dispatch({ type: 'setVisible', text })} />
        <p className="flex justify-between">
          <span className="text-muted">山札に残っているトリガー</span>
          <strong data-testid="remaining">{board ? `${remainingTriggers(board)}枚` : '—'}</strong>
        </p>
        {errors.length > 0 && (
          <ul role="alert" className="text-sm text-danger">
            {errors.map((message) => <li key={message}>{message}</li>)}
          </ul>
        )}
      </section>

      <CardStage deckSize={board?.deckSize ?? null} card={card} />
      <p role="status" className={`h-8 text-center text-2xl font-bold ${card?.isTrigger ? 'text-gold' : 'text-muted'}`}>
        {card?.revealed ? (card.isTrigger ? 'トリガー！' : 'トリガー以外') : ''}
      </p>

      <div className="flex gap-3">
        <button
          type="button"
          className="button flex-1 bg-gold text-bg"
          disabled={!board}
          onClick={() => board && dispatch({ type: 'flip', isTrigger: draw(board, random) })}
        >
          チェックする
        </button>
        <button type="button" className="button bg-field" onClick={() => dispatch({ type: 'reset' })}>リセット</button>
      </div>

      <ResultPanel trials={trials} hits={hits} theory={board && theory(board)} />

      <p className="text-sm text-muted">
        トリガーはデッキ全体で 16 枚（スタンダード）として計算します。めくったカードは毎回山札に戻し、切り直します。入力を変えると集計は 0 に戻ります。
      </p>
      <p className="text-xs text-muted">個人が作った非公式のツールです。</p>
    </main>
  )
}

function CountField({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          className="w-20 rounded-md border border-line bg-field px-3 py-2 text-right text-lg tabular-nums"
          value={value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onChange(e.target.value)}
        />
        枚
      </span>
    </label>
  )
}
