// AchievementToast.tsx —— M4 成就轻量 toast（TDD §7 契约）
// 规则：单条 toast 展示一组（同年多成就合并）；点击展开明细；自动消退后由 store 取下一组
import React, { useEffect, useRef, useState } from 'react'
import { useGameStore, achievementMeta } from '../store/gameStore'
import type { UnlockedAchievement } from '../../data/types'

const AUTO_DISMISS_MS = 3500

export function AchievementToastHost() {
  const toast = useGameStore((s) => s.achievementToast)
  const dismiss = useGameStore((s) => s.dismissAchievementToast)
  const [expanded, setExpanded] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => { setExpanded(false) }, [toast])

  useEffect(() => {
    if (!toast) return
    timer.current = window.setTimeout(dismiss, AUTO_DISMISS_MS)
    return () => window.clearTimeout(timer.current)
  }, [toast, dismiss])

  if (!toast || !toast.length) return null

  // 手动交互时暂停自动消退，避免展开明细即被关掉
  const pause = () => { if (timer.current) window.clearTimeout(timer.current) }
  const resume = () => { timer.current = window.setTimeout(dismiss, 1500) }

  const names = toast.map((a) => achievementMeta(a.id)?.name ?? a.id)
  const multi = toast.length > 1

  return (
    <div
      className={`ach-toast${expanded ? ' expanded' : ''}`}
      style={{ zIndex: 2000 }}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onClick={() => setExpanded((v) => !v)}
      role="status"
    >
      <div className="ach-toast-head">
        {/* 128 toast 图标（美术 ach_ic_ach_<id>.png），缺失回退渐变占位 */}
        {toast.length === 1 && achievementMeta(toast[0].id) ? (
          <img className="ach-toast-img" alt=""
            src={`${import.meta.env.BASE_URL ?? '/'}assets/achievements/icons/ach_ic_ach_${toast[0].id}.png`}
            onError={(ev) => { (ev.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : <span className="ach-toast-ic" />}
        <span className="ach-toast-title">
          {multi ? `🏆 解锁 ${toast.length} 项成就：${names[0]} 等` : `🏆 解锁成就「${names[0]}」`}
        </span>
      </div>
      {expanded && (
        <ul className="ach-toast-detail">
          {toast.map((a) => {
            const m = achievementMeta(a.id)
            return (
              <li key={a.id}>
                <b>{m?.name ?? a.id}</b>
                <span>{m?.desc ?? ''}</span>
                <em>{a.age}岁解锁</em>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
