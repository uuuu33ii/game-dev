// 内容包装载：聚合全部 pack JSON 供引擎调度（后续可改 async 按需加载）
import career from '../../data/packs/career.json'
import school from '../../data/packs/school.json'
import romance from '../../data/packs/romance.json'
import random from '../../data/packs/random.json'
import m3Iteration from '../../data/packs/m3_iteration.json'
import m4Narrative from '../../data/packs/m4_narrative.json'
import type { GameEvent, EndingDef } from '../data/types'
import endingsJson from '../../../src/data/endings.json'

const packs = [career, school, romance, random, m3Iteration, m4Narrative] as { events: GameEvent[] }[]

export const ALL_EVENTS: GameEvent[] = packs.flatMap((p) => p.events)

// 结局定义：直接消费架构师 M2 交付的 src/data/endings.json（按优先级判定，命中即止）
export const ENDINGS: EndingDef[] = (endingsJson as any).endings

export const ENDING_META: Record<string, { title: string; message: string }> = {
  ending_legend: { title: '浮生留名', message: '名字被写进了别人的故事里。' },
  ending_fulfilled: { title: '灯火可亲', message: '晚饭的灯，总有一盏为你留着。' },
  ending_hermit: { title: '闲云野鹤', message: '山高水长，你终于只属于自己的时间。' },
  ending_regret: { title: '未尽之言', message: '那张字条，你留了一辈子。' },
  ending_downfall: { title: '风雨漂泊', message: '风停的时候，故事也停了。' },
  ending_ordinary: { title: '人间烟火', message: '平凡地活过，就已不凡。' },
}
