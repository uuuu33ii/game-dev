import { create } from 'zustand'
import type { GameState, GameEvent, EventOption, UnlockedAchievement } from '../../data/types'
import { newGame, advanceYear as engineAdvanceYear, applyChoice as engineApplyChoice, pickEvents, checkEndingOnDeath, applyEffects } from '../../engine'
import { checkAchievements } from '../../engine/achievement'
import ACHIEVEMENTS_RAW from '../../data/achievements.json'
import type { Achievement } from '../../data/types'
import { saveGame, loadGame } from '../../engine/save'
import { ALL_EVENTS, ENDINGS, ENDING_META } from '../data/packLoader'
import { t } from '../i18n'

const ATTR_LABELS: Record<string, string> = {
  health: '健康', intellect: '智力', charm: '魅力', money: '财富', mood: '快乐', fate: '命运',
}
export { ATTR_LABELS }

/** M4 成就定义（运行时只读；name/desc 为 i18n key，经 t() 解析，缺失回退 id） */
export const ACHIEVEMENTS: Achievement[] = (ACHIEVEMENTS_RAW as any).achievements ?? []
export function achievementMeta(id: string): { name: string; desc: string; hidden?: boolean } | undefined {
  const a = ACHIEVEMENTS.find((x) => x.id === id)
  if (!a) return undefined
  const name = a.name ? t(a.name) : id
  const desc = a.desc ? t(a.desc) : ''
  return { name: name === a.name ? id : name, desc: desc === a.desc ? '' : desc, hidden: a.hidden }
}

interface UIState {
  game: GameState | null
  name: string
  pendingEvent: GameEvent | null
  pendingChain: GameEvent[]   // 连锁事件队列
  ended: { endingId: string; title: string; message: string } | null
  autoSaved: boolean
  start: (name: string) => void
  advance: () => void
  choose: (optionIndex: number) => void
  save: (slot: number) => void
  load: (slot: number) => void
  restart: () => void
  clearAutoSaveFlag: () => void
  // M4 成就 toast：排队缓播（事件弹窗期间不入播）+ 同年多成就合并单条
  achievementQueue: UnlockedAchievement[][]  // 待播组队列（每组=同年合并）
  achievementToast: UnlockedAchievement[] | null // 当前展示组
  dismissAchievementToast: () => void
}

// 结局判定统一走带守卫的 checkEndingOnDeath（仅自然死亡后判定，防 ordinary 兜底逐年误判）
function resolveEnding(g: GameState) {
  const id = checkEndingOnDeath(g, ENDINGS)
  if (!id) return null
  const meta = ENDING_META[id] ?? { title: id, message: '' }
  return { endingId: id, title: meta.title, message: meta.message }
}

export const useGameStore = create<UIState>((set, get) => ({
  game: null,
  name: '',
  pendingEvent: null,
  pendingChain: [],
  ended: null,
  autoSaved: false,
  achievementQueue: [],
  achievementToast: null,

  start: (name) => set({ game: newGame(), name, pendingEvent: null, pendingChain: [], ended: null, autoSaved: false, achievementQueue: [], achievementToast: null }),

  dismissAchievementToast: () => {
    const { achievementQueue } = get()
    // 播完当前组 → 取下一组（队列缓播）
    set({ achievementToast: achievementQueue[0] ?? null, achievementQueue: achievementQueue.slice(1) })
  },

  advance: () => {
    const { game, pendingEvent, ended } = get()
    if (!game || pendingEvent || ended) return
    let g = engineAdvanceYear(game)
    // 结局/自然死亡判定
    const fin = resolveEnding(g)
    if (fin || isNaturalDeath(g)) {
      saveGame(1, g)
      set({ game: g, ended: fin ?? { endingId: 'ending.ordinary', ...ENDING_META['ending.ordinary'] }, autoSaved: true })
      return
    }
    // 事件调度（本回合 1 个事件；连锁由 choose 处理 next）
    const picked = pickEvents(ALL_EVENTS, g, 1)
    // M4 成就判定：先于 UI 通知，不修改游戏状态（仅写 unlockedAchievements）
    const ach = checkAchievements(ACHIEVEMENTS, g)
    g = ach.state
    saveGame(1, g)
    set({
      game: g,
      pendingEvent: picked[0] ?? null,
      pendingChain: picked.slice(1),
      autoSaved: true,
      // 事件弹窗打开期间排队缓播；无事件则直接播
      achievementToast: picked[0] ? get().achievementToast : ach.unlocked.length ? ach.unlocked : get().achievementToast,
      achievementQueue: ach.unlocked.length && picked[0] ? [...get().achievementQueue, ach.unlocked] : get().achievementQueue,
    })
  },

  choose: (optionIndex) => {
    const { game, pendingEvent, pendingChain } = get()
    if (!game || !pendingEvent) return
    const opt: EventOption = pendingEvent.options[optionIndex]
    // 效果预显一致性：隐藏效果也照常执行
    const logKey = `ev.${pendingEvent.id.replace(/^[a-z]+_/, '')}.opt${optionIndex}`
    let g = engineApplyChoice(game, pendingEvent, opt, t(logKey))
    // 选项直改效果兜底（engine applyChoice 已执行 effects）
    const nextId = opt.next
    let nextEvent: GameEvent | null = null
    if (nextId) {
      nextEvent = ALL_EVENTS.find((e) => e.id === nextId) ?? null
    } else if (pendingChain.length) {
      nextEvent = pendingChain[0]
    }
    const fin = resolveEnding(g)
    // M4 成就判定（选项后同样执行，保证连锁选项命中的成就不漏）
    const ach = checkAchievements(ACHIEVEMENTS, g)
    g = ach.state
    saveGame(1, g)
    const { achievementQueue, achievementToast } = get()
    // 事件弹窗即将关闭（无下一事件）→ 解锁组直接开播；否则入队缓播
    const modalClosing = !fin && !nextEvent
    set({
      game: g,
      pendingEvent: fin ? null : nextEvent,
      pendingChain: fin ? [] : pendingChain.slice(1),
      ended: fin,
      autoSaved: true,
      achievementToast: modalClosing && ach.unlocked.length ? ach.unlocked : achievementToast,
      achievementQueue: ach.unlocked.length && !modalClosing ? [...achievementQueue, ach.unlocked] : achievementQueue,
    })
  },

  save: (slot) => { const { game } = get(); if (game) { saveGame(slot, game); set({ autoSaved: true }) } },
  load: (slot) => {
    const g = loadGame(slot)
    if (g) set({ game: g, name: '旅人', pendingEvent: null, pendingChain: [], ended: resolveEnding(g), autoSaved: false })
  },
  restart: () => set({ game: newGame(), pendingEvent: null, pendingChain: [], ended: null, autoSaved: false, achievementQueue: [], achievementToast: null }),
  clearAutoSaveFlag: () => set({ autoSaved: false }),
}))

// 效果预显：正向 attr 效果生成角标文案（负向/flag/fate 隐藏）
export function optionPreview(opt: EventOption): string | undefined {
  const parts: string[] = []
  for (const e of opt.effects) {
    if (e.type !== 'attr' && e.type !== 'money') continue
    const target = ATTR_LABELS[e.target ?? ''] ?? e.target
    const val = e.value ?? 0
    if (!target || val === 0 || (e.target === 'fate')) continue
    parts.push(`${val > 0 ? '+' : ''}${val} ${target}`)
  }
  return parts.length ? `⚠ ${parts.join(' ')}` : undefined
}
