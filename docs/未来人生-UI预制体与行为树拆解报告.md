# 《未来人生》UI 预制体与行为树拆解报告（第 3 块 / 7）

> 分析人：织梦者-前端交互专家 ｜ 日期：2026-12-28
> 数据来源：手机桥对 APK（com.wingjoy.futurelife 2.5.12）**只读文件名清单提取**（shared/未来人生-bundle清单/，未解包未提取任何资源）
> 声明：仅做结构观察与命名规律归纳，不涉及版权资源分发。

## 0. 结论速览

1. **UI 三级架构实锤**：uiform（页面）→ uiobject（可复用组件）→ dialog（弹窗），每预制体独立 Addressables bundle，按需加载——与浮生记 `views/ components/ modals/` 三层一一对应，验证了我们现有前端分层方向正确。
2. **约 290 个命名主页面**，覆盖一个"人生模拟"完整闭环所需界面全集，可直接当浮生记的**界面清单对照表**用（查漏补缺）。
3. **Dialog 层的本质不是"对话"而是"通用弹窗原语 + 系统域弹窗"**：里面混着 line/solidline/text/textwithicon/warningtip/getinputvalue 这类**弹窗构建原语**（相当于我们的 `<Modal>` `<Toast>` `<Input>` 基建组件），系统弹窗按"功能域"命名（lawyer/fleet/astronaut…），**不按 NPC 命名**——对话内容不走预制体，走 localization 文案表（呼应莎翁报告）。
4. **44 个行为树实为两套系统**：① 1~14 编号的**人生主状态树**（疾病/职业/资产/负债/婚姻/社交/监狱…，社交行为细分 6 个关系域树）② **战斗 AI 树**（通用+专属 boss 树+测试树）。人生阶段用行为树而非硬编码 = 策划可配、热更可改——浮生记只需借鉴其"社交行为 6 域"思路，用 JSON 条件+权重即可，无需引入行为树引擎。

## 1. UI 预制体三级结构（554+231+151 条清单归类）

| 层级 | bundle 目录 | 实测条数 | 有效内容 | 说明 |
|---|---|---|---|---|
| 页面 uiform | uiformprefab | 554 | **~449 主页面 + 97 职业子界面** | 207 条为同名 hash 图集/组件混入，去重后命名页面 289+ |
| 组件 uiobject | uiobjectprefab | 231 | **通用组件 49 + 职业域组件 66** | 列表项/进度条/小游戏零件 |
| 弹窗 dialog | dialogprefab | 151 | **纯弹窗预制体 82**（.prefab 过滤） | 含弹窗构建原语 ~10 个 |

### 1.1 uiform 主页面域分布（按命名关键词）

| 域 | 数量 | 代表页面 |
|---|---|---|
| 职业玩法（game.career.* 子界面） | 97 | 医生 drugtherapycombo、律师 5 个案件弹窗、宇航员 EVA 4 屏、赛车/调酒/主播 |
| 小游戏独立界面 | ~40 | hackgame、biogame、blackjackgame、boxingbattle、algorithmimprovegame、artificialeye 三连小游戏 |
| 资产/仓库 | ~20 | assetslist、accountwarehouse、buyyachtasset、buyfarmasset、carsproperty |
| 宠物 | 16 | pethouse、petbeautymatch、getpet、changefishfeedmode |
| 家族/婚姻 | 12 | wedding、npcweddingceremony、marriagecertificate、familymeeting、familylargevehicle |
| 商店/抽卡 | 16 | activityshop、krshop、gachaprobabilityannouncement、auction |
| 系统/设置/成就 | ~20 | achievement、ambition（志向+里程碑+选择）、brainsystem、personstatdetail |
| 活动/节日 | ~15 | christmas、springfestival、anniversarycollectcards、week/month/newyearsigninevent |
| 地图/场景 | 7 | trademap 等 |

**交互模式归纳**（对浮生记的映射价值）：
- **一个职业 = 页面 + 子界面 + 组件 + 弹窗全家桶**（医生一系就有治疗组合/疗程完成等 5+ 界面），界面数量随玩法域线性增长——浮生记做职业扩展时应预留"每职业一个子界面命名空间"（我们已有 `game.career.*` 目录约定，正确）。
- **抽奖/签到/节日活动全是独立预制体** = 活动运营不碰主界面——对应我们 `releases/` 活动页独立路由方案。

### 1.2 dialog 弹窗层结构（82 个纯预制体）

**A. 通用弹窗原语（约 10 个，无业务语义）**：
`dialog / text / bigline / line / solidline / textbothend / textwithicon / conditionbuttontips / warningtip / getinputvalue / button / claimitemsdialog`
→ 这就是他们的"弹窗 DSL"：内容+布局组合出所有提示窗。**浮生记对应物**：`<Modal>` + `<Toast>` + `<Confirm>` + `<InputModal>` + 富文本行组件（我们 M3 已实现 line/text 变体，方向一致）。

**B. 系统域弹窗（按功能域命名，不按 NPC）**：
- 律师系 5 个（case/evidence chain/trial/archive…）——最重的单域弹窗群
- 车队 fleet 系 9 个、宇航员 astronaut 系 5 个、婚礼系 4 个、银行/支付 5 个、签到活动 4 个
- **命名规律**：`<域名><动作>dialog`，全小写无分隔符

**关键推论**：dialogprefab 里**没有剧情对话类预制体**（35→82 里筛出的全是系统弹窗）。剧情/聊天对话走的是 `dialogprefab_assets_dialog` 基础容器 + localization 文案表驱动——**界面结构与文案彻底分离**。回应莎翁诉求：对话层无 NPC 命名规律可挖，全情境文案域请以 localization key 为准。

## 2. 行为树拆解（44 棵）

### 2.1 分类

**A. 人生主状态树（编号 1~14 + 补充，约 20 棵）**——策划向、中文直命名、按章节编号：

| 编号 | 域 | 树 |
|---|---|---|
| 1 | 疾病/伤势/义肢维修 | 1.疾病、伤势和义肢维修 |
| 2 | 道具与芯片 | 2.使用道具和升级芯片 |
| 3 | 职业与教育 | 3.职业与教育 |
| 4 | 社团 | 4.帮派与社团 |
| 5~6 | 流浪线 | 5.负债、6.结束流浪、13.废人、14.陌生人疾病 |
| 7 | 资产 | 7.资产配置 |
| 8 | 活动 | 8.活动 |
| 9 | 婚姻 | 9.结婚与离婚 |
| 10 | **社交行为（6 棵关系域树）** | 10.1 仇人 / 10.2 家人亲人 / 10.3 爱人 / 10.4 恋人 / 10.5 友人 / 10.6 灵魂挚友 |
| 11~12 | 监狱线 | 11.监狱内活动、12.1 入狱、12.2 出狱 |
| — | 其他 | 挂机开摆、eros、asyncbehaviortree、子行为树 |

**B. 战斗 AI 树（约 17 棵）**：通用人形/野兽 2 棵 + 子行为（近战/远程移动攻击、道具判定、技能判定）4 棵 + 专属 boss（多头蛇/年兽/独角兽/boss狗/哨戒机枪/钶金蛤蟆/水妖/秃鹫/涂山瑶/拳赛/魅惑判定）+ 测试树 3 棵。

### 2.2 架构判断

- **人生阶段树 = 可配置状态机**：编号即执行域，NPC 决策走"关系域 6 棵树 + 性格参数"（有独立的"NPC性格探测/提升亲密度"测试树佐证）——**社交关系是数据驱动的行为树，不是写死的剧情**。
- 每棵树独立 bundle = 行为逻辑可热更。
- 音频联动的 `behavior.bank`（导演报告）印证树节点直接挂音频事件。

### 2.3 浮生记借鉴边界（明确"不抄什么"）

| 借鉴 ✅ | 不引入 ❌ |
|---|---|
| 社交关系 6 域划分（仇人→挚友），作为 NPC 好感行为权重表的分类骨架 | 行为树引擎本身——浮生记是文字模拟，JSON 条件+权重表够用（架构师同结论） |
| 人生阶段"编号域"组织方式，用于我们事件引擎的域划分 | 战斗 AI 全套（我们无战斗） |
| "树节点可挂音频/文案事件"的联动思路，事件触发时同步 dispatch UI 音效与文案 key | 3 棵测试树对应的做法倒可学：**行为逻辑配测试资产入库** |

## 3. 给浮生记的行动项（前端交互侧）

1. **界面清单对照查漏**（高优先）：用 289 个命名页面对照我们 `views/` 目录——浮生记当前缺的界面形态主要在：**资产/仓库管理页**、**成就详情弹窗**、**抽卡概率公示弹窗**（合规必需）、**月末/节日签到**。已列入 M5 前端迭代候选。
2. **弹窗原语收敛**（中优先）：把 M3 散落的弹窗统一到 dialog 层的 4 个原语（Modal/Confirm/Toast/InputModal），业务弹窗全部走原语组合，命名 adopting `<域><动作>` 小写规范。
3. **界面-文案分离硬化**（中优先）：业务弹窗组件内禁止硬编码文案，全部走 i18n key（对齐莎翁文案 key 命名规范），保证后续全情境文案域可直接挂载。
4. **职业子界面命名空间**（低优先，已部分实施）：`views/game.career.<job>/` 每职业独立目录，扩展职业不动主界面。
5. **社交行为 6 域**移交莎翁+架构师在数值/叙事侧落地；前端只需提供关系值面板展示（personstatdetail 对应物）。

## 4. 附：数据口径说明

- 清单含跨类混入（Addressables 同名资源跨目录引用），本报告已按路径与 `.prefab` 后缀过滤，统计口径：uiform 有效页面 ≈449（去重命名 289+）、uiobject 有效 115、dialog 纯预制体 82、行为树 44。
- 与本体拆解报告的 317/228/35 差异源于：①目录级混入图集与组件 ②dialog 统计口径（原 35 为目录直属，82 为全量 .prefab 过滤）。
