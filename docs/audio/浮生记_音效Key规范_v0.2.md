# 浮生记 音效 Key 规范_v0.2（对接 EventOption.audio 字段）

> 作者：导演-多媒体与AI专家。供架构师（Schema audio 字段）、织梦者（src/ui/audio/ 适配层）、莎士比亚（事件 pack 补填）三方使用。

## 1. 总体结构（四总线）

| 总线 | 用途 | 播放接口 |
|---|---|---|
| bgm | 场景/阶段背景乐 | playBgm(key)（支持 crossfade） |
| sfx | UI 与事件触发音 | playSfx(key) |
| voice | NPC 语音（预留） | playVoice(key) |
| ambience | 环境氛围声 | playAmbience(key) |

## 2. Key 命名规则

格式：`{类别}_{对象}_{变体}`，全小写下划线。

### 2.1 事件触发音（写入 EventOption.audio 字段）
- `evt_result_pos` 选项结果-正向
- `evt_result_neg` 选项结果-负向
- `evt_result_neu` 选项结果-中性
- `evt_judge_fail` 判定类失败（隐藏判定揭晓）
- `evt_judge_pass` 判定类通过
- `evt_chain_link` 连锁事件 next 触发
- `evt_special_{事件ID}` 个别事件的专属音（如 gaokao 放榜）

### 2.2 全局 UI 音（不走 schema，适配层固定 key）
- `ui_click` 普通点击
- `ui_push` 推进大按钮（笔锋落纸）
- `ui_open` 弹窗打开 / `ui_close` 关闭
- `ui_page` 阶段切换
- `ui_save` 存档 / `ui_load` 读档

### 2.3 结局音
- `end_legend` / `end_happy` / `end_hermit` / `end_regret` / `end_poor` / `end_ordinary`（对应莎士比亚 6 结局）

### 2.4 BGM mood 映射（对应情绪标签 neutral/hesitate/joy/sad/worried）
- neutral→`bgm_calm`，joy→`bgm_warm`，sad→`bgm_low`，worried→`bgm_tense`，hesitate→`bgm_calm`（低音量）

## 3. 资产规格
- 格式 OGG（循环类）+ WAV（短音效，≤1s）
- 采样率 44.1kHz，sfx 响度对齐 -16 LUFS，bgm -20 LUFS
- 命名同 key，存放 `assets/audio/{总线}/`

## 4. 分工
- 导演：M2 程序化合成上述资产，逐批同步 shared/audio/
- 莎士比亚：仅在 `evt_result_*` / `evt_judge_*` / `evt_special_*` 中为事件选项补填 audio 字段；UI 类 key 由适配层固定触发，不写入事件
- 织梦者：适配层读 audio 字段 → playSfx；缺失 key 时静默降级不报错
