// engine/ending.ts —— 结局判定
import type { GameState } from "./state";
import type { EndingDef } from "../data/types";

/**
 * 结局判定（按数组顺序优先匹配）。
 * ⚠️ 调用契约：仅允许在 isNaturalDeath(state) 为 true 后调用。
 * ordinary 结局为空条件兜底，若逐年误调用会导致 1 岁即提前终局。
 * 推荐 UI 层使用 checkEndingOnDeath()，编译期无法约束时运行时守卫兜底。
 */
export function checkEnding(state: GameState, endings: EndingDef[]): string | null {
  for (const e of endings) {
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

/** 带运行时守卫的结局判定：非自然死亡状态下调用直接抛错（dev）/返回 null（prod），防误用。 */
export function checkEndingOnDeath(state: GameState, endings: EndingDef[]): string | null {
  if (!isNaturalDeath(state)) {
    if (import.meta.env?.DEV) {
      throw new Error("[engine] checkEnding 仅允许在 isNaturalDeath 后调用，请改用 checkEndingOnDeath 并确认死亡时机");
    }
    console.warn("[engine] checkEnding called before natural death; ignored");
    return null;
  }
  return checkEnding(state, endings);
}

export const DEFAULT_MAX_AGE = 80;
export function isNaturalDeath(s: GameState, maxAge = DEFAULT_MAX_AGE): boolean {
  return s.age >= maxAge || (s.attributes.health ?? 0) <= 0;
}
