// data/emotion.ts —— emotion 五枚举与渲染层别名规范（M3 冻结口径）
// 校验层（Schema/引擎）只认五枚举：neutral/hesitate/joy/sad/worried。
// 渲染层允许别名，经 resolveEmotion 归一到五枚举后驱动表情差分；
// 原始值可另供滤镜/氛围渲染（如 warm_joy→joy 通道 + 暖色柔光）。
export const EMOTIONS = ["neutral", "hesitate", "joy", "sad", "worried"] as const;
export type Emotion = (typeof EMOTIONS)[number];

/** 别名表：别名 → 基准枚举（新增别名须随 Schema commit 更新 docs/schema.md） */
export const EMOTION_ALIASES: Record<string, Emotion> = {
  warm_joy: "joy", // 欣慰式自豪（rep_mentor_fame / rep_volunteer_press）：joy 通道 + 暖色柔光
};

/** 归一化：别名→基准枚举；未登记值回退 neutral（防御式，前端可直接消费） */
export function resolveEmotion(e: string | undefined): Emotion {
  if (!e) return "neutral";
  if ((EMOTIONS as readonly string[]).includes(e)) return e as Emotion;
  return EMOTION_ALIASES[e] ?? "neutral";
}
