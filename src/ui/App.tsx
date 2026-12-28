import React, { useEffect, useState } from 'react'
import { useGameStore } from './store/gameStore'
import { HomeView } from './views/HomeView'
import { EndingView } from './views/EndingView'
import { ModalHost } from './modals/ModalHost'
import { bindBackButton } from './modals/ModalManager'
import './styles.css'

export function App() {
  const game = useGameStore((s) => s.game)
  useEffect(() => bindBackButton(), [])
  return (
    <div className="app-root">
      {game?.ended ? <EndingView /> : <HomeView />}
      <ModalHost />
    </div>
  )
}
