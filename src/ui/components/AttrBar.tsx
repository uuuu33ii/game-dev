import React from 'react'

export function AttrBar({ label, value, hidden }: { label: string; value: number; hidden?: boolean }) {
  const clamped = Math.max(0, Math.min(100, value))
  if (hidden) return <div className="attr-bar fate"><span className="attr-label">❔</span><div className="attr-track" /><span className="attr-num">?</span></div>
  return (
    <div className="attr-bar">
      <span className="attr-label">{label}</span>
      <div className="attr-track"><div className="attr-fill" style={{ width: `${clamped}%` }} /></div>
      <span className="attr-num">{value}</span>
    </div>
  )
}
