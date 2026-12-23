export type CheckedCard = { id: number; isTrigger: boolean; revealed: boolean }

export type CheckState = {
  deckText: string
  visibleText: string
  trials: number
  hits: number
  /** トリガーゾーンのカード。表になる（revealed）まで集計に入れない */
  card: CheckedCard | null
  /** 最後に使ったカードの番号。リセットしても戻さず、遅れて届いた reveal と取り違えない */
  lastId: number
}

export type CheckAction =
  | { type: 'setDeck'; text: string }
  | { type: 'setVisible'; text: string }
  | { type: 'flip'; isTrigger: boolean }
  | { type: 'reveal'; id: number }
  | { type: 'reset' }

export const initialState: CheckState = { deckText: '30', visibleText: '6', trials: 0, hits: 0, card: null, lastId: 0 }

const cleared = { trials: 0, hits: 0, card: null }

/** めくり途中のカードがあれば表にして集計する */
function settle(state: CheckState): CheckState {
  const { card } = state
  if (!card || card.revealed) return state
  return {
    ...state,
    trials: state.trials + 1,
    hits: state.hits + (card.isTrigger ? 1 : 0),
    card: { ...card, revealed: true },
  }
}

export function checkReducer(state: CheckState, action: CheckAction): CheckState {
  switch (action.type) {
    case 'setDeck':
      return { ...state, ...cleared, deckText: action.text }
    case 'setVisible':
      return { ...state, ...cleared, visibleText: action.text }
    case 'reset':
      return { ...state, ...cleared }
    case 'flip': {
      const id = state.lastId + 1
      return { ...settle(state), lastId: id, card: { id, isTrigger: action.isTrigger, revealed: false } }
    }
    case 'reveal':
      return state.card?.id === action.id ? settle(state) : state
  }
}
