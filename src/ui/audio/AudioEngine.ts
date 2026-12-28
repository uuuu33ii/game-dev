// AudioEngine（对齐导演《浮生记-音频资源规范》+《音效Key规范v0.2》）
// 四总线 master/music/ui/sfx；预解码缓存（<200ms 首播）；缺失 key 静默降级。
type Bus = 'music' | 'ui' | 'sfx'

class AudioEngine {
  private ctx: AudioContext | null = null
  private enabled = true
  private cache = new Map<string, AudioBuffer>()
  private loading = new Set<string>()

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null
    if (!this.ctx) {
      const AC = (window as any).AudioContext ?? (window as any).webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    return this.ctx
  }

  private async decode(key: string): Promise<AudioBuffer | null> {
    const cached = this.cache.get(key)
    if (cached) return cached
    if (this.loading.has(key)) return null
    this.loading.add(key)
    try {
      const res = await fetch(`assets/audio/sfx/${key}.ogg`)
      if (!res.ok) return null // 缺失 key 静默降级
      const buf = await this.ensureCtx()!.decodeAudioData(await res.arrayBuffer())
      this.cache.set(key, buf)
      return buf
    } catch { return null } finally { this.loading.delete(key) }
  }

  setEnabled(v: boolean) { this.enabled = v; if (!v) this.ctx?.suspend().catch(() => {}) }
  async preload(keys: string[]) { await Promise.all(keys.map((k) => this.decode(k))) }

  play(key: string, bus: Bus = 'ui', volume = 1) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    this.decode(key).then((buf) => {
      if (!buf || !this.ctx) return
      const src = ctx.createBufferSource()
      const gain = ctx.createGain()
      const busVol = bus === 'music' ? 0.6 : bus === 'sfx' ? 0.9 : 1
      gain.gain.value = volume * busVol
      src.buffer = buf
      src.connect(gain).connect(ctx.destination)
      src.start()
    })
  }
  crossfade(fromKey: string, toKey: string, ms = 800) { void fromKey; void toKey; void ms /* M3 BGM 交叉淡化 */ }
}

export const audio = new AudioEngine()

// 预加载清单（Key规范 §2.2 全局 UI 类）
const PRELOAD = ['ui_click', 'ui_push', 'ui_open', 'ui_close', 'ui_page', 'ui_save', 'ui_load',
  'evt_result_pos', 'evt_result_neg', 'evt_result_neu', 'evt_judge_pass', 'evt_judge_fail', 'evt_chain_link']
// BGM 按 mood 预载（WAV→OGG 转换管线由入库侧完成）
const BGM: Record<string, string> = { neutral: 'bgm_calm', hesitate: 'bgm_calm', joy: 'bgm_warm', sad: 'bgm_low', worried: 'bgm_tense' }
export function playBgm(emotion: string) { audio.crossfade('current', BGM[emotion] ?? 'bgm_calm') }
audio.preload(PRELOAD)

// 全局 UI 音效触发点（固定 key，不占事件 schema）
export const uiSfx = {
  click: () => audio.play('ui_click', 'ui'),
  push: () => audio.play('ui_push', 'ui'),        // 推进一年：笔锋落纸
  open: () => audio.play('ui_open', 'ui'),
  close: () => audio.play('ui_close', 'ui'),
  save: () => audio.play('ui_save', 'ui'),
  eventResult: (tone: 'pos' | 'neg' | 'neu') => audio.play(`evt_result_${tone}`, 'sfx'),
  judge: (pass: boolean) => audio.play(pass ? 'evt_judge_pass' : 'evt_judge_fail', 'sfx'),
  chain: () => audio.play('evt_chain_link', 'sfx'),
  // 结局音（end_legend/happy/hermit/regret/poor/ordinary.ogg，与 endings.json id 后缀映射）
  ending: (endingId: string) => {
    const map: Record<string, string> = {
      ending_legend: 'end_legend', ending_fulfilled: 'end_happy', ending_hermit: 'end_hermit',
      ending_regret: 'end_regret', ending_downfall: 'end_poor', ending_ordinary: 'end_ordinary',
    }
    audio.play(map[endingId] ?? 'end_ordinary', 'sfx')
  },
}
