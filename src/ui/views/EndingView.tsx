import React from 'react'
import { useGameStore } from '../store/gameStore'

export function EndingView() {
  const { game, start } = useGameStore()
  if (!game?.ended) return null
  const last = game.history.slice(-8)
  return (
    <div className="center-page ending">
      <h1 className="ending-title">{game.ended.title}</h1>
      <p className="ending-msg">{game.ended.message}</p>
      <ul className="ending-timeline">
        {last.map((h, i) => <li key={i}>{h.age}岁 · {h.text}</li>)}
      </ul>
      <div className="attr-summary">
        {Object.entries(game.attrs).map(([k, v]) => (
          <span key={k}>{k}:{v}</span>
        ))}
      </div>
      <button className="primary-btn" onClick={() => start(game.name)}>再活一次</button>
    </div>
  )
}
