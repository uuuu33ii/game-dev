// engine/condition.ts —— 条件表达式求值器（纯函数）
import type { GameState } from "./state";
import type { ConditionExpr } from "../data/types";

const ops: Record<string, (a: number, b: number) => boolean> = {
  gte: (a, b) => a >= b, lte: (a, b) => a <= b,
  gt: (a, b) => a > b, lt: (a, b) => a < b, eq: (a, b) => a === b,
};

export function evalCondition(c: ConditionExpr | undefined, s: GameState): boolean {
  if (!c) return true;
  if (c.all && !c.all.every((x) => evalCondition(x, s))) return false;
  if (c.any && !c.any.some((x) => evalCondition(x, s))) return false;
  if (c.not && evalCondition(c.not, s)) return false;
  if (c.age) {
    if (c.age.gte !== undefined && s.age < c.age.gte) return false;
    if (c.age.lte !== undefined && s.age > c.age.lte) return false;
    if (c.age.eq !== undefined && s.age !== c.age.eq) return false;
  }
  if (c.attr) {
    for (const [k, cond] of Object.entries(c.attr)) {
      const v = s.attributes[k];
      if (v === undefined) return false;
      for (const [op, b] of Object.entries(cond)) {
        if (!ops[op]?.(v, b)) return false;
      }
    }
  }
  if (c.flag) {
    if (c.flag.has?.some((f) => !s.flags[f])) return false;
    if (c.flag.not?.some((f) => s.flags[f])) return false;
  }
  if (c.year_window) {
    // 目标事件在本 age 已触发过 → 本事件本年不触发（同年互斥）
    const lastAge = s.eventYears?.[c.year_window.exclude_same_year_as];
    if (lastAge === s.age) return false;
  }
  return true;
}
