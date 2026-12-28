import React from 'react'
import type { TimelineEntry, GameEvent } from '../../data/types'
import { t } from '../i18n'
import { optionPreview } from '../store/gameStore'
import { uiSfx } from '../audio/AudioEngine'

const STAGE_LABEL: Record<string, string> = {
  childhood: '童年', teen: '少年', youth: '青年', adult: '中年', senior: '老年',
}

import { resolveEmotion, EMOTION_ALIASES } from '../../data/emotion'

// 事件情绪 → 头像差分（经 emotion.ts 归一，别名走基准通道，未登记值回退 neutral + warn）
function emotionOf(e: GameEvent): string {
  const raw = (e as any).emotion
  return resolveEmotion(raw)
}

// 是否带渲染层滤镜标记（如 warm_joy → 暖色柔光，映射自 EMOTION_ALIASES）
function emotionFilter(e: GameEvent): string | null {
  const raw = (e as any).emotion
  return raw && EMOTION_ALIASES[raw] ? `emotion-filter-${raw}` : null
}

// M4 插图：事件带 illustration 分类时加载对应插图，onError 静默回退纯文字（TDD §3/§7）
const ILLU_KINDS = ['opportunity', 'crisis', 'turning', 'daily']

function EventIllustration({ ev }: { ev: GameEvent }) {
  const kind = (ev as any).illustration
  const [failed, setFailed] = React.useState(false)
  if (!kind || !ILLU_KINDS.includes(kind) || failed) return null
  return (
    <div className={`event-illu illu-${kind}`}>
      <img
        src={`${import.meta.env.BASE_URL ?? '/'}assets/illustrations/illu_${ev.id}.png`}
        alt=""
        loading="lazy"
        onError={() => {
          setFailed(true) // 静默回退：不阻塞主流程，仅留埋点
          console.warn(`[illustration] 事件 ${ev.id} 插图缺失，回退纯文字`)
        }}
      />
    </div>
  )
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

  // 未登记 emotion 的运行时埋点（方便美术/叙事侧发现新差分需求）
  React.useEffect(() => {
    if (!pendingEvent) return
    const raw = (pendingEvent as any).emotion
    if (raw && !EMOTION_ALIASES[raw] && !['neutral', 'hesitate', 'joy', 'sad', 'worried'].includes(raw)) {
      console.warn(`[emotion] 未登记 emotion 值 "${raw}"（事件 ${pendingEvent.id}），已回退 neutral`)
    }
  }, [pendingEvent])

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
            <div className={`avatar ${emotionOf(pendingEvent)}${emotionFilter(pendingEvent) ? ' ' + emotionFilter(pendingEvent) : ''}`} />
            <div>
              <div className="event-stage">{pendingEvent.stage.map((s) => STAGE_LABEL[s] ?? s).join('·')}</div>
              <div className="event-title">{t(pendingEvent.title ?? `ev.${pendingEvent.id}.title`)}</div>
            </div>
          </div>
          <EventIllustration ev={pendingEvent} />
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
