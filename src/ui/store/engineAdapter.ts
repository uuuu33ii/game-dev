// 临时 mock 适配层：M1 引擎就绪后由 engine 五个纯函数替换，签名保持一致
import type { GameState } from '../types'

const BASE_ATTRS = ['health', 'intelligence', 'charm', 'wealth', 'happiness', 'physique']

export function mockNewGame(name: string): GameState {
  return {
    name,
    age: 0,
    attrs: Object.fromEntries(BASE_ATTRS.map((k) => [k, 50])),
    fateHidden: true,
    flags: new Set(),
    history: [{ age: 0, text: 'log.birth' }],
  }
}

export function mockAdvanceYear(g: GameState): GameState {
  const age = g.age + 1
  return {
    ...g,
    age,
    attrs: { ...g.attrs, health: g.attrs.health - (age > 40 ? 1 : 0) },
    history: [...g.history, { age, text: 'log.year.placeholder' }],
    // 每 3 年给一个示例事件（M1 后由引擎事件调度产出）
    pendingEvent:
      age % 3 === 0
        ? {
            id: 'sample-core_pickname',
            stage: age < 12 ? 'child' : age < 18 ? 'teen' : 'youth',
            title: 'event.sample.title',
            options: [
              { text: 'opt.study', preview: '⚠ 智力+5' },
              { text: 'opt.play', preview: '⚠ 快乐+5' },
            ],
          }
        : undefined,
  }
}

export function mockApplyChoice(g: GameState, i: number): GameState {
  const delta = i === 0 ? { intelligence: 5 } : { happiness: 5 }
  const attrs = { ...g.attrs }
  for (const [k, v] of Object.entries(delta)) attrs[k] = (attrs[k] ?? 50) + v
  return {
    ...g,
    attrs,
    pendingEvent: undefined,
    history: [...g.history, { age: g.age, text: `log.choice.${i}`, eventId: g.pendingEvent?.id }],
  }
}
