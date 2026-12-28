// 数值常量表（可调参，借鉴原作 gameplayondemandconfig 模式）
export const INITIAL_ATTRIBUTES: Record<string, number> = {
  health: 80, intellect: 30, charm: 50, money: 100, mood: 70, fate: 50,
};
export const DEFAULT_MAX_AGE = 80;
export const EVENTS_PER_YEAR = 1; // M2 扩容后可调至 2~3
