// 引擎 API 类型对齐（engine 五个纯函数由架构师 M1 提供，此处仅类型声明与 UI 适配）
export type Stage = 'child' | 'teen' | 'youth' | 'adult' | 'elder'

export interface AttrMap { [key: string]: number }

export interface TimelineEntry {
  age: number
  text: string        // i18n key（渲染时走 t()）
  eventId?: string
}

export interface PendingEvent {
  id: string
  stage: Stage
  title: string
  options: { text: string; preview?: string; hidden?: boolean }[]
}

export interface GameState {
  name: string
  age: number
  attrs: AttrMap            // 6 主属性
  fateHidden: boolean       // 命运值隐藏位（特殊事件揭示）
  flags: Set<string>
  history: TimelineEntry[]  // event_history：结局页时间轴回放依赖
  pendingEvent?: PendingEvent
  ended?: { endingId: string; title: string; message: string }
}
