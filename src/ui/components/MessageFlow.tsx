import React from 'react'
import type { TimelineEntry, GameEvent } from '../../data/types'
import { t } from '../i18n'
import { optionPreview } from '../store/gameStore'
import { uiSfx } from '../audio/AudioEngine'

const STAGE_LABEL: Record<string, string> = {
  childhood: '童年', teen: '少年', youth: '青年', adult: '中年', senior: '老年',
}

// 事件情绪 → 头像差分（Schema optional emotion，缺省 neutral）
function emotionOf(e: GameEvent): string {
  return (e as any).emotion ?? 'neutral'
}

export function MessageFlow({ history, pendingEvent, onChoose }: {
  history: TimelineEntry[]
  pendingEvent: GameEvent | null
  onChoose: (i: number) => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' })
  }, [history.length, pendingEvent])

  return (
    <div className="msg-flow" ref={ref}>
      {history.map((h, i) => (
        <div key={i} className="msg-item fade-in">
          <span className="msg-age">{h.age}岁</span>
          <span>{h.summary.startsWith('ev.') || h.summary.startsWith('log.') ? t(h.summary) : h.summary}</span>
        </div>
      ))}
      {pendingEvent && (
        <div className="event-card fade-in">
          <div className="event-head">
            <div className={`avatar ${emotionOf(pendingEvent)}`} />
            <div>
              <div className="event-stage">{pendingEvent.stage.map((s) => STAGE_LABEL[s] ?? s).join('·')}</div>
              <div className="event-title">{t(pendingEvent.title ?? `ev.${pendingEvent.id}.title`)}</div>
            </div>
          </div>
          <p className="event-text">{t(pendingEvent.text ?? `ev.${pendingEvent.id}.text`)}</p>
          <div className="event-options">
            {pendingEvent.options.map((o, i) => (
              <button key={i} className="option-btn" onClick={() => { uiSfx.click(); onChoose(i) }}>
                <span>{t(o.text)}</span>
                {optionPreview(o) && <em className="opt-preview">{optionPreview(o)}</em>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
