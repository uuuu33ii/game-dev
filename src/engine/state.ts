// engine/state.ts —— GameState 核心定义
export type LifeStage = "childhood" | "teen" | "youth" | "adult" | "senior";

export interface TimelineEntry {
  age: number;
  eventId: string | null;
  optionId: string | null;
  summary: string; // i18n key（对应 event_history 回放）
}

export interface GameState {
  version: number;
  age: number;
  attributes: Record<string, number>;
  flags: Record<string, true>;
  triggeredEvents: Record<string, number>; // eventId -> 次数
  history: TimelineEntry[];
}

export const SAVE_VERSION = 1;

export function newGame(initialAttributes: Record<string, number> = {
  health: 80, intellect: 30, charm: 50, money: 100, mood: 70, fate: 50,
}): GameState {
  return {
    version: SAVE_VERSION,
    age: 0,
    attributes: { ...initialAttributes },
    flags: {},
    triggeredEvents: {},
    history: [],
  };
}
