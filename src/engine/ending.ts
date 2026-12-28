// engine/ending.ts —— 结局判定
import type { GameState } from "./state";
import type { EndingDef } from "../data/types";

export function checkEnding(state: GameState, endings: EndingDef[]): string | null {
  for (const e of endings) { // 按数组顺序优先匹配
    if (e.conditions.attr) {
      const ok = Object.entries(e.conditions.attr).every(([k, cond]) => {
        const v = state.attributes[k];
        if (v === undefined) return false;
        if (cond.gte !== undefined && v < cond.gte) return false;
        if (cond.lte !== undefined && v > cond.lte) return false;
        return true;
      });
      if (!ok) continue;
    }
    if (e.conditions.flag?.has?.some((f) => !state.flags[f])) continue;
    return e.id;
  }
  return null;
}

export const DEFAULT_MAX_AGE = 80;
export function isNaturalDeath(s: GameState, maxAge = DEFAULT_MAX_AGE): boolean {
  return s.age >= maxAge || (s.attributes.health ?? 0) <= 0;
}
