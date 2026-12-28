// ModalManager：统一弹窗栈（对应拆解结论：最多 3 层嵌套，z-index 分层，返回键支持）
// 层级：Modal 1000+ / Toast 2000+（Toast 单独通道，不入栈）

export type ModalEntry = {
  id: string
  component: React.ReactNode
  dismissible: boolean // 是否点遮罩/返回键可关
}

const MAX_DEPTH = 3

const stack: ModalEntry[] = []
const listeners = new Set<() => void>()

function notify() { listeners.forEach((l) => l()) }

export const ModalManager = {
  push(entry: ModalEntry) {
    if (stack.length >= MAX_DEPTH) {
      // 超层保护：关闭最顶层非关键弹窗或拒绝入栈
      console.warn('[ModalManager] 超过最大弹窗层数(3)，拒绝入栈:', entry.id)
      return false
    }
    stack.push(entry)
    notify()
    return true
  },
  pop() { stack.pop(); notify() },
  popById(id: string) {
    const i = stack.findIndex((e) => e.id === id)
    if (i >= 0) { stack.splice(i, 1); notify() }
  },
  getStack: () => [...stack],
  subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l) },
}

// Android 返回键 / 浏览器 history 兜底
export function bindBackButton() {
  window.addEventListener('popstate', () => {
    const top = stack[stack.length - 1]
    if (top?.dismissible) ModalManager.pop()
  })
}
