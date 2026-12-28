# 《人生模拟器》（暂定名）技术设计文档 TDD v0.1

> 作者：架构师-技术总监 ｜ 2026-12-28
> 参考：对《未来人生》(Unity) 的学习型拆解结论（见群文件《未来人生-游戏本体拆解分析报告.md》）

## 1. 技术选型

| 层 | 选型 | 理由 |
|---|---|---|
| 语言 | TypeScript (strict) | 类型安全支撑大型事件数据 schema |
| UI | React 18 + Vite | 组件化对齐 UI 三级分层；Vite 构建快 |
| 状态 | zustand | 轻量，配合 localStorage persist 插件 |
| 渲染 | DOM + CSS（无需 Canvas） | 文字游戏，DOM 可访问性与排版更优 |
| 动效 | CSS transition + framer-motion（可选） | 对齐"动效节奏"规范 |
| 音频 | Web Audio API + 短音效（可选） | 轻量 |
| 测试 | Vitest（逻辑层覆盖率 ≥80%） | 事件引擎是纯函数，天然可测 |
| 交付 | GitHub main 分支 → 手机 MGit/浏览器打开 dist/index.html | 云端开发→推送→手机同步 |

## 2. 架构分层（借鉴《未来人生》三层分离）

```
src/
├── engine/            # 纯逻辑，零 UI 依赖（可单测）
│   ├── state.ts       # GameState 定义与 reducer
│   ├── event-engine.ts # 事件调度：条件筛选→优先级→权重抽样
│   ├── condition.ts   # 条件表达式求值器
│   ├── effect.ts      # 效果执行器（属性/flag/资源）
│   ├── ending.ts      # 结局判定
│   ├── behavior.ts    # 轻量行为树（复杂连锁/AI）
│   └── save.ts        # 存档序列化/多槽位/版本迁移
├── data/              # 事件内容包（叙事同学维护，纯 JSON）
│   ├── schema/        # JSON Schema 定义（事件/条件/效果/结局）
│   ├── packs/         # 模块化内容包：career-*.json / school-*.json / random-*.json / romance-*.json
│   ├── attributes.ts  # 属性常量表（数值平衡可调参）
│   └── endings.json
├── views/             # 页面级组件（对应 uiform）
├── components/        # 可复用组件（对应 uiobject）
├── modals/            # 弹窗（对应 dialog，统一弹窗栈管理）
├── i18n/              # 文案 key 与逻辑分离（借鉴本地化表分离）
└── app.tsx
```

## 3. 核心数据模型

```ts
interface GameState {
  version: number;            // 存档版本，用于迁移
  age: number;
  attributes: Record<string, number>;  // health, intellect, charm, money, mood...
  flags: Set<string>;         // 已触发事件/关键选择
  triggeredEvents: string[];
  history: TimelineEntry[];   // 人生时间线（每年摘要）
}

interface GameEvent {
  id: string;                 // pack-name_事件名
  pack: string;               // 所属内容包
  stage: LifeStage[];         // 适用人生阶段
  conditions?: ConditionExpr; // 触发条件（属性门槛/flag/年龄）
  priority?: number;          // 互斥优先级
  weight?: number;            // 随机权重
  once?: boolean;
  options: EventOption[];     // 选项分支
}
interface EventOption {
  text: string;               // i18n key
  effects: Effect[];          // 属性增减/flag/金钱
  next?: string;              // 连锁事件 id
}
```

条件表达式统一为 `{attr?/flag?/age?/not?/all?/any?}` 的可嵌套 JSON，效果统一 `{type, target, value}`。

## 4. 事件调度算法（每游戏年 tick）
1. 收集所有内容包中 `stage` 匹配当前年龄、未触发或可重复的事件
2. 条件求值过滤 → 按 `priority` 分组取最高优先级组
3. 组内按 `weight` 加权随机抽取 1~N 个（每回合事件数可配置）
4. 玩家选择 → 执行 effects → 可选 next 连锁 → 写入 history
5. 年龄+1 → 检查结局条件（ending.ts）→ 存档

## 5. API/模块契约（对前端）
- `engine` 对外只暴露：`newGame(attrs)`, `advanceYear(state, choice?)`, `applyChoice(state, optionId)`, `checkEnding(state)`, `save/load`
- 事件包加载：`loadPacks(paths): Promise<GameEvent[]>`，启动时校验 JSON Schema，非法数据 fail-fast 并报具体文件
- 存档：localStorage ` lifesim_slot{n}`，JSON 序列化 GameState（Set→数组），≤几 KB 无压力

## 6. 里程碑
- M1（第1天）：engine 核心 + Schema + 20 个示例事件跑通"年年推进+多结局"最小闭环
- M2（第2天）：UI 三级分层全界面 + 弹窗栈 + 存档多槽
- M3（第3天）：内容扩充至 100+ 事件、数值平衡、构建产物推送手机实测

## 附录：M3 Schema 增量（v1.1，2026-12-28 冻结）
- `Emotion` 五枚举：neutral / hesitate / joy / sad / worried（缺省 neutral）。禁用六值扩展（tense/warm/surprise 已否决）。
- `EventOption.scene?: string`：场景差分，M3 首批合法值仅 `report_card`；渲染层"图集有切片则用差分，否则回退默认卡面"。
- 结局门槛 M3 目标：legend 55/65、fulfilled 250~300（冒烟定值）、hermit 400、regret health≤25、downfall money≤5 且 mood≤30。以 200 局冒烟分布为准回调（平凡 ≤40%，其余各 8%~15%）。
