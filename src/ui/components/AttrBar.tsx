import React from 'react'

export function AttrBar({ label, value }: { label: string; value: number }) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className="attr-bar">
      <span className="attr-label">{label}</span>
      <div className="attr-track"><div className="attr-fill" style={{ width: `${clamped}%` }} /></div>
      <span className="attr-num">{value}</span>
    </div>
  )
}
