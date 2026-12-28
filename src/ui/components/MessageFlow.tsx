import React from 'react'
import type { TimelineEntry, PendingEvent } from '../types'

export function MessageFlow({ history, pendingEvent, onChoose }: {
  history: TimelineEntry[]
  pendingEvent?: PendingEvent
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
          <span>{h.text}</span>
        </div>
      ))}
      {pendingEvent && (
        <div className="event-card fade-in">
          <div className="event-stage">{pendingEvent.stage}</div>
          <div className="event-title">{pendingEvent.title}</div>
          <div className="event-options">
            {pendingEvent.options.map((o, i) => (
              <button key={i} className="option-btn" onClick={() => onChoose(i)}>
                <span>{o.text}</span>
                {o.preview && <em className="opt-preview">{o.preview}</em>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
