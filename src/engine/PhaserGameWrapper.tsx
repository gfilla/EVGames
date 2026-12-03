import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { LEVEL_COMPLETE_EVENT, type LevelCompletePayload } from './LevelScene'

interface PhaserGameWrapperProps {
  sceneClass: typeof Phaser.Scene
  levelData: unknown
  onLevelComplete: (payload: LevelCompletePayload) => void
  width?: number
  height?: number
}

/**
 * React<->Phaser bridge: mounts a fresh Phaser.Game into a div and tears it
 * down on unmount. Level data is handed to the scene via the game registry
 * rather than scene.start(), so the scene can read it in create() regardless
 * of Phaser's own auto-boot timing.
 */
export function PhaserGameWrapper({
  sceneClass,
  levelData,
  onLevelComplete,
  width = 800,
  height = 560,
}: PhaserGameWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onLevelCompleteRef = useRef(onLevelComplete)
  onLevelCompleteRef.current = onLevelComplete

  useEffect(() => {
    if (!containerRef.current) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width,
      height,
      backgroundColor: '#FFF8F0',
      scene: [sceneClass],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    })
    game.registry.set('levelData', levelData)

    const handleComplete = (payload: LevelCompletePayload) => onLevelCompleteRef.current(payload)
    game.events.on(LEVEL_COMPLETE_EVENT, handleComplete)

    return () => {
      game.events.off(LEVEL_COMPLETE_EVENT, handleComplete)
      game.destroy(true)
    }
  }, [sceneClass, levelData, width, height])

  return (
    <div
      ref={containerRef}
      className="mx-auto overflow-hidden rounded-3xl shadow-lg"
      style={{ width, height, maxWidth: '100%', aspectRatio: `${width} / ${height}` }}
    />
  )
}
