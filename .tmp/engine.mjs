// src/engine/state.ts
var SAVE_VERSION = 1;
function newGame(initialAttributes = {
  health: 80,
  intellect: 30,
  charm: 50,
  money: 100,
  mood: 70,
  fate: 50
}) {
  return {
    version: SAVE_VERSION,
    age: 0,
    attributes: { ...initialAttributes },
    flags: {},
    triggeredEvents: {},
    history: []
  };
}

// src/engine/condition.ts
var ops = {
  gte: (a, b) => a >= b,
  lte: (a, b) => a <= b,
  gt: (a, b) => a > b,
  lt: (a, b) => a < b,
  eq: (a, b) => a === b
};
function evalCondition(c, s) {
  if (!c) return true;
  if (c.all && !c.all.every((x) => evalCondition(x, s))) return false;
  if (c.any && !c.any.some((x) => evalCondition(x, s))) return false;
  if (c.not && evalCondition(c.not, s)) return false;
  if (c.age) {
    if (c.age.gte !== void 0 && s.age < c.age.gte) return false;
    if (c.age.lte !== void 0 && s.age > c.age.lte) return false;
    if (c.age.eq !== void 0 && s.age !== c.age.eq) return false;
  }
  if (c.attr) {
    for (const [k, cond] of Object.entries(c.attr)) {
      const v = s.attributes[k];
      if (v === void 0) return false;
      for (const [op, b] of Object.entries(cond)) {
        if (!ops[op]?.(v, b)) return false;
      }
    }
  }
  if (c.flag) {
    if (c.flag.has?.some((f) => !s.flags[f])) return false;
    if (c.flag.not?.some((f) => s.flags[f])) return false;
  }
<<<<<<< HEAD
=======
  if (c.year_window) {
    const lastAge = s.eventYears?.[c.year_window.exclude_same_year_as];
    if (lastAge === s.age) return false;
  }
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
  return true;
}

// src/engine/effect.ts
function applyEffects(s, effects) {
  for (const e of effects) {
    switch (e.type) {
      case "attr": {
        const cur = s.attributes[e.target] ?? 0;
        const op = e.op ?? "add";
        s.attributes[e.target] = op === "set" ? e.value ?? 0 : op === "mul" ? Math.round(cur * (e.value ?? 1)) : cur + (e.value ?? 0);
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
        break;
    }
  }
  for (const k of Object.keys(s.attributes)) {
    s.attributes[k] = Math.max(0, Math.min(100, s.attributes[k]));
  }
  s.attributes.money = Math.max(0, s.attributes.money ?? 0);
}

// src/engine/event-engine.ts
function stageOf(age) {
  if (age < 6) return "childhood";
  if (age < 18) return "teen";
  if (age < 30) return "youth";
  if (age < 60) return "adult";
  return "senior";
}
function pickEvents(all, s, count = 1) {
  const stage = stageOf(s.age);
  const candidates = all.filter(
    (e) => e.stage.includes(stage) && (e.once === false || !s.triggeredEvents[e.id]) && evalCondition(e.conditions, s)
  );
  if (!candidates.length) return [];
  const maxPriority = Math.max(...candidates.map((e) => e.priority ?? 0));
  const pool = candidates.filter((e) => (e.priority ?? 0) === maxPriority);
  const picked = [];
  const used = /* @__PURE__ */ new Set();
  while (picked.length < Math.min(count, pool.length)) {
    const avail = pool.filter((e) => !used.has(e.id));
<<<<<<< HEAD
    const total = avail.reduce((t, e) => t + (e.weight ?? 10), 0);
    let r = Math.random() * total;
    for (const e of avail) {
      r -= e.weight ?? 10;
=======
    const wOf = (e) => (e.weight ?? 10) + (e.weightBonus && evalCondition(e.weightBonus.conditions, s) ? e.weightBonus.value : 0);
    const total = avail.reduce((t, e) => t + wOf(e), 0);
    let r = Math.random() * total;
    for (const e of avail) {
      r -= wOf(e);
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
      if (r <= 0) {
        used.add(e.id);
        picked.push(e);
        break;
      }
    }
  }
  return picked;
}
function applyChoice(s, event, option, logText) {
  const next = structuredClone(s);
  applyEffects(next, option.effects);
  next.triggeredEvents[event.id] = (next.triggeredEvents[event.id] ?? 0) + 1;
<<<<<<< HEAD
=======
  (next.eventYears ??= {})[event.id] = next.age;
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
  next.history.push({ age: next.age, eventId: event.id, optionId: option.text, summary: logText });
  return next;
}
function advanceYear(s) {
  const next = structuredClone(s);
  next.age += 1;
  return next;
}

// src/engine/ending.ts
function checkEnding(state, endings) {
  for (const e of endings) {
    if (e.conditions.attr) {
      const ok = Object.entries(e.conditions.attr).every(([k, cond]) => {
        const v = state.attributes[k];
        if (v === void 0) return false;
        if (cond.gte !== void 0 && v < cond.gte) return false;
        if (cond.lte !== void 0 && v > cond.lte) return false;
        return true;
      });
      if (!ok) continue;
    }
    if (e.conditions.flag?.has?.some((f) => !state.flags[f])) continue;
    return e.id;
  }
  return null;
}
<<<<<<< HEAD
=======
function checkEndingOnDeath(state, endings) {
  if (!isNaturalDeath(state)) {
    if (import.meta.env?.DEV) {
      throw new Error("[engine] checkEnding \u4EC5\u5141\u8BB8\u5728 isNaturalDeath \u540E\u8C03\u7528\uFF0C\u8BF7\u6539\u7528 checkEndingOnDeath \u5E76\u786E\u8BA4\u6B7B\u4EA1\u65F6\u673A");
    }
    console.warn("[engine] checkEnding called before natural death; ignored");
    return null;
  }
  return checkEnding(state, endings);
}
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
var DEFAULT_MAX_AGE = 80;
function isNaturalDeath(s, maxAge = DEFAULT_MAX_AGE) {
  return s.age >= maxAge || (s.attributes.health ?? 0) <= 0;
}

// src/engine/save.ts
var KEY_PREFIX = "lifesim_slot";
function saveGame(slot, s) {
  const data = { ...s, version: SAVE_VERSION, flags: Object.keys(s.flags) };
  localStorage.setItem(`${KEY_PREFIX}${slot}`, JSON.stringify({ ...data, _flagsList: data.flags }));
}
function loadGame(slot) {
  const raw = localStorage.getItem(`${KEY_PREFIX}${slot}`);
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    const migrated = migrate(d);
    migrated.flags = Array.isArray(migrated.flags) ? Object.fromEntries(migrated.flags.map((f) => [f, true])) : {};
    return migrated;
  } catch {
    return null;
  }
}
function listSlots(max = 5) {
  return Array.from({ length: max }, (_, i) => loadGame(i + 1));
}
function migrate(d) {
  if (!d.version) d.version = 1;
  return d;
}
function deleteSlot(slot) {
  localStorage.removeItem(`${KEY_PREFIX}${slot}`);
}
export {
  DEFAULT_MAX_AGE,
  SAVE_VERSION,
  advanceYear,
  applyChoice,
  applyEffects,
  checkEnding,
<<<<<<< HEAD
=======
  checkEndingOnDeath,
>>>>>>> 87466c2 (sync: 全量工作区归档推送（美术/前端/文档更新）)
  deleteSlot,
  evalCondition,
  isNaturalDeath,
  listSlots,
  loadGame,
  newGame,
  pickEvents,
  saveGame
};
