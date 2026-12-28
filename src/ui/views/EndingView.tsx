import React from 'react'
import { useGameStore, ATTR_LABELS } from '../store/gameStore'
import { uiSfx } from '../audio/AudioEngine'

export function EndingView() {
  const game = useGameStore((s) => s.game)
  const ended = useGameStore((s) => s.ended)
  const restart = useGameStore((s) => s.restart)
  React.useEffect(() => { uiSfx.ending(ended.endingId) }, [ended.endingId])
  if (!game || !ended) return null
  const last = game.history.slice(-8)
  return (
    <div className="center-page ending">
      <div className={`ending-badge badge-${ended.endingId.replace('ending_', '')}`} />
      <h1 className="ending-title">{ended.title}</h1>
      <p className="ending-msg">{ended.message}</p>
      <ul className="ending-timeline">
        {last.map((h, i) => <li key={i}>{h.age}岁 · {h.summary}</li>)}
      </ul>
      <div className="attr-summary">
        {Object.entries(game.attributes).filter(([k]) => k !== 'fate').map(([k, v]) => (
          <span key={k}>{ATTR_LABELS[k] ?? k}:{v}</span>
        ))}
      </div>
      <button className="primary-btn" onClick={restart}>再活一次</button>
    </div>
  )
}
