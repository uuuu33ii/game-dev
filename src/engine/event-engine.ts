// engine/event-engine.ts —— 事件调度：条件过滤→优先级→权重抽样
import type { GameState } from "./state";
import { evalCondition } from "./condition";
import { applyEffects } from "./effect";
import type { GameEvent, EventOption } from "../data/types";

export interface TickResult {
  events: GameEvent[];       // 本回合触发的事件（已应用前置条件，未执行效果）
  state: GameState;
}

function stageOf(age: number): string {
  if (age < 6) return "childhood";
  if (age < 18) return "teen";
  if (age < 30) return "youth";
  if (age < 60) return "adult";
  return "senior";
}

export function pickEvents(all: GameEvent[], s: GameState, count = 1): GameEvent[] {
  const stage = stageOf(s.age);
  const candidates = all.filter((e) =>
    e.stage.includes(stage as never) &&
    (e.once === false || !s.triggeredEvents[e.id]) &&
    evalCondition(e.conditions, s)
  );
  if (!candidates.length) return [];
  const maxPriority = Math.max(...candidates.map((e) => e.priority ?? 0));
  const pool = candidates.filter((e) => (e.priority ?? 0) === maxPriority);
  const picked: GameEvent[] = [];
  const used = new Set<string>();
  while (picked.length < Math.min(count, pool.length)) {
    const avail = pool.filter((e) => !used.has(e.id));
    // 条件加权：weightBonus.conditions 满足时 weight += value（M3 md_empty_award）
    const wOf = (e: GameEvent) =>
      (e.weight ?? 10) +
      (e.weightBonus && evalCondition(e.weightBonus.conditions, s) ? e.weightBonus.value : 0);
    const total = avail.reduce((t, e) => t + wOf(e), 0);
    let r = Math.random() * total;
    for (const e of avail) {
      r -= wOf(e);
      if (r <= 0) { used.add(e.id); picked.push(e); break; }
    }
  }
  return picked;
}

export function applyChoice(
  s: GameState,
  event: GameEvent,
  option: EventOption,
  logText: string,
): GameState {
  const next: GameState = structuredClone(s);
  applyEffects(next, option.effects);
  next.triggeredEvents[event.id] = (next.triggeredEvents[event.id] ?? 0) + 1;
  (next.eventYears ??= {})[event.id] = next.age; // year_window 同年互斥依据
  next.history.push({ age: next.age, eventId: event.id, optionId: option.text, summary: logText });
  return next;
}

export function advanceYear(s: GameState): GameState {
  const next: GameState = structuredClone(s);
  next.age += 1;
  return next;
}
