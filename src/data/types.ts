// data/types.ts —— 与 event-pack.schema.json 对齐的类型定义
export type LifeStage = "childhood" | "teen" | "youth" | "adult" | "senior";

export interface AttrCond { gte?: number; lte?: number; gt?: number; lt?: number; eq?: number; }

export interface ConditionExpr {
  attr?: Record<string, AttrCond>;
  flag?: { has?: string[]; not?: string[] };
  age?: { gte?: number; lte?: number; eq?: number };
  /** 同年互斥：目标事件在本年龄（year）已触发过则本事件不触发（M3 hp_checkup_warning × random_health_shadow） */
  year_window?: { exclude_same_year_as: string };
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
  /** 表情差分（校验层五枚举：neutral/hesitate/joy/sad/worried；渲染层别名经 resolveEmotion 归一，见 data/emotion.ts） */
  emotion?: string;
  /** 场景差分卡（首批合法值仅 report_card），渲染按「有 scene 且图集有切片→差分，否则回退默认」 */
  scene?: string;
  /** 事件级音效预标 key（AudioEngine 按 key 表解析） */
  sfx?: string;
  /** 条件加权：conditions 满足时 weight 额外 +value（M3 md_empty_award reputation≥45 加权） */
  weightBonus?: { conditions: ConditionExpr; value: number };
  /** M4 插图分类（缺省时 UI 回退纯文字弹窗，见 TDD §3） */
  illustration?: IllustrationKind;
  options: EventOption[];
}

export type IllustrationKind = "opportunity" | "crisis" | "turning" | "daily";

/** M4 成就定义（条件口径复用 ConditionExpr，见 TDD §4） */
export interface Achievement {
  id: string;              // ach_ 前缀
  priority: number;
  hidden?: boolean;
  name?: string;           // UI 展示名（缺省回退 id）
  desc?: string;
  conditions: ConditionExpr;
}

export interface UnlockedAchievement { id: string; age: number; }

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
export { checkEnding, checkEndingOnDeath, isNaturalDeath, DEFAULT_MAX_AGE } from "../engine/ending";
export { saveGame, loadGame, listSlots, deleteSlot } from "../engine/save";
