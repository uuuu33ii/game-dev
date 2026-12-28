import { create } from 'zustand'
import type { GameState, GameEvent, EventOption } from '../../data/types'
import { newGame, advanceYear as engineAdvanceYear, applyChoice as engineApplyChoice, pickEvents, checkEnding, isNaturalDeath, applyEffects } from '../../engine'
import { saveGame, loadGame } from '../../engine/save'
import { ALL_EVENTS, ENDINGS, ENDING_META } from '../data/packLoader'
import { t } from '../i18n'

const ATTR_LABELS: Record<string, string> = {
  health: '健康', intellect: '智力', charm: '魅力', money: '财富', mood: '快乐', fate: '命运',
}
export { ATTR_LABELS }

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
}

function resolveEnding(g: GameState) {
  const id = checkEnding(g, ENDINGS)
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

  start: (name) => set({ game: newGame(), name, pendingEvent: null, pendingChain: [], ended: null, autoSaved: false }),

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
    saveGame(1, g)
    set({ game: g, pendingEvent: picked[0] ?? null, pendingChain: picked.slice(1), autoSaved: true })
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
    saveGame(1, g)
    set({
      game: g,
      pendingEvent: fin ? null : nextEvent,
      pendingChain: fin ? [] : pendingChain.slice(1),
      ended: fin,
      autoSaved: true,
    })
  },

  save: (slot) => { const { game } = get(); if (game) { saveGame(slot, game); set({ autoSaved: true }) } },
  load: (slot) => {
    const g = loadGame(slot)
    if (g) set({ game: g, name: '旅人', pendingEvent: null, pendingChain: [], ended: resolveEnding(g), autoSaved: false })
  },
  restart: () => set({ game: newGame(), pendingEvent: null, pendingChain: [], ended: null, autoSaved: false }),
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
