// engine 统一出口（TDD 定义的五函数门面）
export { newGame, SAVE_VERSION } from "./state";
export type { GameState, TimelineEntry, LifeStage } from "./state";
export { pickEvents, applyChoice, advanceYear } from "./event-engine";
export { evalCondition } from "./condition";
export { applyEffects } from "./effect";
export { checkEnding, checkEndingOnDeath, isNaturalDeath, DEFAULT_MAX_AGE } from "./ending";
export { saveGame, loadGame, listSlots, deleteSlot } from "./save";
