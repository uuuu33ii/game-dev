// data/types.ts —— 与 event-pack.schema.json 对齐的类型定义
export type LifeStage = "childhood" | "teen" | "youth" | "adult" | "senior";

export interface AttrCond { gte?: number; lte?: number; gt?: number; lt?: number; eq?: number; }

export interface ConditionExpr {
  attr?: Record<string, AttrCond>;
  flag?: { has?: string[]; not?: string[] };
  age?: { gte?: number; lte?: number; eq?: number };
  all?: ConditionExpr[];
  any?: ConditionExpr[];
  not?: ConditionExpr;
}

export interface Effect {
  type: "attr" | "flag" | "money" | "log";
  target?: string;
  value?: number;
  op?: "add" | "set" | "mul";
  text?: string;
}

export type Emotion = "neutral" | "hesitate" | "joy" | "sad" | "worried"; // M3 冻结：五枚举，与 portraits 图集/BGM 映射一致

export interface EventOption {
  text: string;
  audio?: string; // 可选音效 key（导演规范：ui_click 等），播放器按 key 表解析
  emotion?: Emotion; // 事件情绪标注（缺省 neutral），驱动头像差分与 BGM 切换
  scene?: string; // 可选场景差分（M3 首批合法值：report_card），渲染层按图集存在性回退默认卡面
  conditions?: ConditionExpr;
  effects: Effect[];
  next?: string;
}

export interface GameEvent {
  id: string;
  pack: string;
  stage: LifeStage[];
  title?: string;
  text?: string;
  conditions?: ConditionExpr;
  priority?: number;
  weight?: number;
  once?: boolean;
  options: EventOption[];
}

export interface EventPack {
  pack: string;
  version: number;
  events: GameEvent[];
}

export interface EndingDef {
  id: string;
  conditions: { attr?: Record<string, AttrCond>; flag?: { has?: string[]; not?: string[] } };
}

/** engine 对外统一门面（TDD 6 定义的五函数契约） */
export * from "../engine/state";
export { pickEvents, applyChoice, advanceYear, TickResult } from "../engine/event-engine";
export { evalCondition } from "../engine/condition";
export { applyEffects } from "../engine/effect";
export { checkEnding, isNaturalDeath, DEFAULT_MAX_AGE } from "../engine/ending";
export { saveGame, loadGame, listSlots, deleteSlot } from "../engine/save";
