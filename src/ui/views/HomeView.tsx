import React from 'react'
import { useGameStore, ATTR_LABELS } from '../store/gameStore'
import { MessageFlow } from '../components/MessageFlow'
import { AttrBar } from '../components/AttrBar'
import { uiSfx } from '../audio/AudioEngine'

export function HomeView() {
  const game = useGameStore((s) => s.game)
  const name = useGameStore((s) => s.name)
  const pendingEvent = useGameStore((s) => s.pendingEvent)
  const autoSaved = useGameStore((s) => s.autoSaved)
  const start = useGameStore((s) => s.start)
  const advance = useGameStore((s) => s.advance)
  const choose = useGameStore((s) => s.choose)
  const clearAutoSaveFlag = useGameStore((s) => s.clearAutoSaveFlag)

  if (!game) {
    return (
      <div className="center-page">
        <h1>浮生记</h1>
        <p className="sub">一局一生，每一次选择都是岔路。</p>
        <input id="name-input" className="text-input" placeholder="你的名字" maxLength={8} />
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
        <span>{name} · {game.age}岁</span>
        {autoSaved && <span className="autosave" onAnimationEnd={clearAutoSaveFlag}>💾已自动保存</span>}
      </header>
      <section className="attrs">
        {Object.entries(game.attributes).map(([k, v]) => (
          <AttrBar key={k} label={ATTR_LABELS[k] ?? k} value={v} hidden={k === 'fate'} />
        ))}
      </section>
      <MessageFlow
        history={game.history}
        pendingEvent={pendingEvent}
        onChoose={(i) => { uiSfx.click(); choose(i); uiSfx.eventPop() }}
      />
      <button className="advance-btn" onClick={() => { uiSfx.yearAdvance(); advance() }} disabled={!!pendingEvent}>
        ▶ 推进一年
      </button>
    </div>
  )
}
