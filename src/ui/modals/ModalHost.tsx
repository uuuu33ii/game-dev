import React, { useEffect, useState } from 'react'
import { ModalManager } from './ModalManager'

export function ModalHost() {
  const [, force] = useState(0)
  useEffect(() => ModalManager.subscribe(() => force((n) => n + 1)), [])
  const stack = ModalManager.getStack()
  if (!stack.length) return null
  return (
    <>
      {stack.map((e, i) => (
        <div key={e.id} className="modal-mask" style={{ zIndex: 1000 + i }}
             onClick={e.dismissible ? () => ModalManager.popById(e.id) : undefined}>
          <div className="modal-body" onClick={(ev) => ev.stopPropagation()}>{e.component}</div>
        </div>
      ))}
    </>
  )
}

export function Toast({ msg }: { msg: string }) {
  if (!msg) return null
  return <div className="toast" style={{ zIndex: 2000 }}>{msg}</div>
}
