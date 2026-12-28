// AudioEngine UI 适配层（对齐导演《浮生记-音频资源规范v0.1/Key规范v0.2》四总线：master/music/ui/sfx/ambience）
// M2 音效资产到位后接入真实解码播放；当前 stub，接口先行；缺失 key 静默降级。
type Bus = 'music' | 'ui' | 'sfx' | 'ambience'

class AudioEngine {
  private enabled = true
  private cache = new Map<string, AudioBuffer>() // 预解码缓存，目标 <200ms 首播延迟

  setEnabled(v: boolean) { this.enabled = v }
  async preload(keys: string[]) { void keys /* fetch + decodeAudioData → cache */ }
  play(key: string, bus: Bus = 'ui', volume = 1) {
    if (!this.enabled) return
    void key; void bus; void volume // stub：资产到位后 AudioBufferSourceNode 播放，缺失 key 静默
  }
  crossfade(fromKey: string, toKey: string, ms = 800) { void fromKey; void toKey; void ms }
}

export const audio = new AudioEngine()

// 全局 UI 音效触发点（Key规范 §2.2，固定 key，不占事件 schema）
export const uiSfx = {
  click: () => audio.play('ui_click', 'ui'),
  yearAdvance: () => audio.play('ui_year_advance', 'ui'),
  eventPop: () => audio.play('sfx_event_pop', 'sfx'),
  ending: () => audio.play('evt_special_ending', 'sfx'),
}
