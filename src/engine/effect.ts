// engine/effect.ts —— 效果执行器
import type { GameState } from "./state";
import type { Effect } from "../data/types";

export function applyEffects(s: GameState, effects: Effect[]): void {
  for (const e of effects) {
    switch (e.type) {
      case "attr": {
        const cur = s.attributes[e.target] ?? 0;
        const op = e.op ?? "add";
        s.attributes[e.target] = op === "set" ? (e.value ?? 0)
          : op === "mul" ? Math.round(cur * (e.value ?? 1))
          : cur + (e.value ?? 0);
        break;
      }
      case "money":
        s.attributes.money = (s.attributes.money ?? 0) + (e.value ?? 0);
        break;
      case "flag":
        if (e.value === 0) delete s.flags[e.target];
        else s.flags[e.target] = true;
        break;
      case "log":
        break; // 日志由调用方写入 history
    }
  }
  // 属性上下限钳制
  for (const k of Object.keys(s.attributes)) {
    s.attributes[k] = Math.max(0, Math.min(100, s.attributes[k]));
  }
  s.attributes.money = Math.max(0, s.attributes.money ?? 0);
}
