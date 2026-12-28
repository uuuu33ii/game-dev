import React, { useEffect } from 'react'
import { useGameStore } from './store/gameStore'
import { HomeView } from './views/HomeView'
import { EndingView } from './views/EndingView'
import { ModalHost } from './modals/ModalHost'
import { AchievementToastHost } from './components/AchievementToast'
import { bindBackButton } from './modals/ModalManager'
import './styles.css'

export function App() {
  const ended = useGameStore((s) => s.ended)
  useEffect(() => bindBackButton(), [])
  return (
    <div className="app-root">
      {ended ? <EndingView /> : <HomeView />}
      <ModalHost />
      <AchievementToastHost />
    </div>
  )
}
