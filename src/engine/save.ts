// engine/save.ts —— 存档：localStorage 多槽位 + 版本迁移
import { GameState, SAVE_VERSION } from "./state";

const KEY_PREFIX = "lifesim_slot";

export function saveGame(slot: number, s: GameState): void {
  const data = { ...s, version: SAVE_VERSION, flags: Object.keys(s.flags) };
  // 序列化时 Set/Record 兼容：flags 存数组，读档还原
  localStorage.setItem(`${KEY_PREFIX}${slot}`, JSON.stringify({ ...data, _flagsList: data.flags }));
}

export function loadGame(slot: number): GameState | null {
  const raw = localStorage.getItem(`${KEY_PREFIX}${slot}`);
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    const migrated = migrate(d);
    migrated.flags = Array.isArray(migrated.flags) ? Object.fromEntries((migrated.flags as string[]).map((f) => [f, true as const])) : {};
    return migrated as GameState;
  } catch {
    return null; // 损坏档不崩溃，返回 null 由 UI 降级提示
  }
}

export function listSlots(max = 5): (GameState | null)[] {
  return Array.from({ length: max }, (_, i) => loadGame(i + 1));
}

function migrate(d: any): any {
  if (!d.version) d.version = 1;
  // v2→v3：新增 unlockedAchievements，补空数组（TDD §5 表2）
  if (d.version < 3 && d.unlockedAchievements === undefined) d.unlockedAchievements = [];
  d.version = SAVE_VERSION;
  return d;
}

export function deleteSlot(slot: number): void {
  localStorage.removeItem(`${KEY_PREFIX}${slot}`);
}
