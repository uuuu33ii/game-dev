// engine/achievement.ts —— M4 成就判定与解锁（TDD §4 契约实现）
// 纯判定：不修改 attrs/flags，只写 unlockedAchievements，与结局判定零耦合
import type { GameState } from "./state";
import type { Achievement, UnlockedAchievement } from "../data/types";
import { evalCondition } from "./condition";

export interface AchievementCheckResult {
  state: GameState;
  unlocked: UnlockedAchievement[];
}

export function checkAchievements(
  all: Achievement[],
  s: GameState
): AchievementCheckResult {
  const done = new Set((s.unlockedAchievements ?? []).map((a) => a.id));
  const unlocked: UnlockedAchievement[] = [];
  // priority 升序：低值优先解锁；同一年多成就全部命中（合并 toast 由 UI 层处理）
  for (const a of [...all].sort((x, y) => x.priority - y.priority)) {
    if (done.has(a.id)) continue; // 幂等：已解锁不重复
    if (evalCondition(a.conditions, s)) {
      unlocked.push({ id: a.id, age: s.age });
    }
  }
  if (!unlocked.length) return { state: s, unlocked };
  const state: GameState = {
    ...s,
    unlockedAchievements: [...(s.unlockedAchievements ?? []), ...unlocked],
  };
  return { state, unlocked };
}
