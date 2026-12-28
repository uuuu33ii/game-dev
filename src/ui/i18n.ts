import zhCN from '../data/i18n/zh-CN.json'

const dict: Record<string, string> = (zhCN as any)['zh-CN'] ?? {}

export function t(key: string | undefined | null): string {
  if (!key) return ''
  return dict[key] ?? key
}
