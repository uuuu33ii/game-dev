import React from 'react'
import { useGameStore } from '../store/gameStore'
import { Toast } from '../modals/ModalHost'
import { MessageFlow } from '../components/MessageFlow'
import { AttrBar } from '../components/AttrBar'

const ATTR_LABELS: Record<string, string> = {
  health: '健康', intelligence: '智力', charm: '魅力',
  wealth: '财富', happiness: '快乐', physique: '体质',
}

export function HomeView() {
  const { game, autoSaved, start, advance, choose, clearAutoSaveFlag } = useGameStore()

  if (!game) {
    return (
      <div className="center-page">
        <h1>浮生记</h1>
        <input id="name-input" placeholder="你的名字" maxLength={8} />
        <button className="primary-btn" onClick={() => {
          const el = document.getElementById('name-input') as HTMLInputElement
          start(el.value.trim() || '无名之人')
        }}>开始新人生</button>
      </div>
    )
  }

  if (game.ended) return null // 由 App 切换到 EndingView

  return (
    <div className="home">
      <header className="topbar">
        <span>{game.name} · {game.age}岁</span>
        {autoSaved && <span className="autosave" onAnimationEnd={clearAutoSaveFlag}>💾已自动保存</span>}
      </header>
      <section className="attrs">
        {Object.entries(game.attrs).map(([k, v]) => (
          <AttrBar key={k} label={ATTR_LABELS[k] ?? k} value={v} />
        ))}
        {game.fateHidden && <div className="fate-slot">❔ ???</div>}
      </section>
      <MessageFlow history={game.history} pendingEvent={game.pendingEvent} onChoose={choose} />
      <button className="advance-btn" onClick={advance} disabled={!!game.pendingEvent}>
        ▶ 推进一年
      </button>
      <Toast msg={autoSaved ? '' : ''} />
    </div>
  )
}
