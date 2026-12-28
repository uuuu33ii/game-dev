import { create } from 'zustand'
import type { GameState, PendingEvent } from '../types'
// TODO(M1): 替换为 engine 纯函数 import { newGame, advanceYear, applyChoice, checkEnding, save } from '../../engine'
import { mockNewGame, mockAdvanceYear, mockApplyChoice } from './engineAdapter'

interface UIState {
  game: GameState | null
  autoSaved: boolean
  // actions
  start: (name: string) => void
  advance: () => void
  choose: (optionIndex: number) => void
  clearAutoSaveFlag: () => void
}

export const useGameStore = create<UIState>((set) => ({
  game: null,
  autoSaved: false,

  start: (name) => set({ game: mockNewGame(name), autoSaved: false }),

  advance: () =>
    set((s) => {
      if (!s.game || s.game.pendingEvent || s.game.ended) return s
      return { game: mockAdvanceYear(s.game), autoSaved: true }
    }),

  choose: (optionIndex) =>
    set((s) => {
      if (!s.game?.pendingEvent) return s
      const g = mockApplyChoice(s.game, optionIndex)
      return { game: g, autoSaved: true }
    }),

  clearAutoSaveFlag: () => set({ autoSaved: false }),
}))

export function currentEvent(g: GameState | null): PendingEvent | undefined {
  return g?.pendingEvent
}
