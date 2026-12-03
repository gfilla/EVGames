import { useMemo, useState } from 'react'
import { getProgressStore } from '../progress'
import type { Profile } from '../progress'
import { ProfileCreate } from '../ui/ProfileCreate'
import { GameMap } from '../ui/GameMap'
import { ParentGate } from '../ui/ParentGate'
import { Settings } from '../ui/Settings'
import { RewardOverlay } from '../ui/RewardOverlay'
import { PhaserGameWrapper } from '../engine/PhaserGameWrapper'
import { audioManager } from '../engine/AudioManager'
import type { LevelCompletePayload } from '../engine/LevelScene'
import { letterSoundMatchLevels } from '../content/letterSoundMatchLevels'
import { countTheSparklesLevels } from '../content/countTheSparklesLevels'
import { LetterSoundMatchScene } from '../games/letter-sound-match/LetterSoundMatchScene'
import { CountTheSparklesScene } from '../games/count-the-sparkles/CountTheSparklesScene'
import { RainbowRoadRunnerScene } from '../games/rainbow-road-runner/RainbowRoadRunnerScene'

const gameRegistry = {
  'letter-sound-match': { scene: LetterSoundMatchScene, levels: letterSoundMatchLevels },
  'count-the-sparkles': { scene: CountTheSparklesScene, levels: countTheSparklesLevels },
  'rainbow-road-runner': { scene: RainbowRoadRunnerScene, levels: letterSoundMatchLevels },
} as const

type GameId = keyof typeof gameRegistry

type View =
  | { screen: 'profile-create' }
  | { screen: 'map' }
  | { screen: 'parent-gate' }
  | { screen: 'settings' }
  | { screen: 'game'; gameId: GameId; levelId: string }
  | { screen: 'reward'; gameId: GameId; levelId: string; result: LevelCompletePayload }

export function App() {
  const store = getProgressStore()
  const [profile, setProfile] = useState<Profile | null>(() => store.getActiveProfile())
  const [view, setView] = useState<View>(profile ? { screen: 'map' } : { screen: 'profile-create' })
  const [, forceRefresh] = useState(0)

  const starsByGame = useMemo(() => {
    const result: Record<string, number> = {}
    for (const gameId of Object.keys(gameRegistry) as GameId[]) {
      result[gameId] = gameRegistry[gameId].levels.reduce((sum, l) => sum + store.getStars(gameId, l.id), 0)
    }
    return result
    // Recomputed whenever a result is recorded (forceRefresh) or the profile changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, view])

  const maxStarsByGame = useMemo(() => {
    const result: Record<string, number> = {}
    for (const gameId of Object.keys(gameRegistry) as GameId[]) {
      result[gameId] = gameRegistry[gameId].levels.length * 3
    }
    return result
  }, [])

  function handleCreateProfile(name: string, avatar: string) {
    const created = store.createProfile(name, avatar)
    setProfile(created)
    audioManager.speak('welcome', { name })
    setView({ screen: 'map' })
  }

  function handleSelectGame(gameId: string) {
    const id = gameId as GameId
    const levelIds = gameRegistry[id].levels.map((l) => l.id)
    const unlocked = store.getUnlockedLevels(id, levelIds)
    const nextLevelId = unlocked[unlocked.length - 1] ?? levelIds[0]
    setView({ screen: 'game', gameId: id, levelId: nextLevelId })
  }

  function handleLevelComplete(gameId: GameId, levelId: string, result: LevelCompletePayload) {
    store.recordResult(gameId, levelId, result)
    forceRefresh((n) => n + 1)
    setView({ screen: 'reward', gameId, levelId, result })
  }

  function handleContinueAfterReward(gameId: GameId, levelId: string) {
    const levels = gameRegistry[gameId].levels
    const currentIndex = levels.findIndex((l) => l.id === levelId)
    const nextLevel = levels[currentIndex + 1]
    setView(nextLevel ? { screen: 'game', gameId, levelId: nextLevel.id } : { screen: 'map' })
  }

  if (!profile || view.screen === 'profile-create') {
    return <ProfileCreate onCreate={handleCreateProfile} />
  }

  if (view.screen === 'map') {
    return (
      <GameMap
        profileName={profile.name}
        profileAvatar={profile.avatar}
        starsByGame={starsByGame}
        maxStarsByGame={maxStarsByGame}
        onSelectGame={handleSelectGame}
        onOpenSettings={() => setView({ screen: 'parent-gate' })}
      />
    )
  }

  if (view.screen === 'parent-gate') {
    return <ParentGate onPass={() => setView({ screen: 'settings' })} onCancel={() => setView({ screen: 'map' })} />
  }

  if (view.screen === 'settings') {
    return <Settings onBack={() => setView({ screen: 'map' })} />
  }

  if (view.screen === 'game') {
    const { gameId, levelId } = view
    const levelData = gameRegistry[gameId].levels.find((l) => l.id === levelId)
    if (!levelData) return null
    const SceneClass = gameRegistry[gameId].scene

    return (
      <div className="relative flex min-h-screen items-center justify-center p-6">
        <PhaserGameWrapper
          key={`${gameId}:${levelId}`}
          sceneClass={SceneClass}
          levelData={levelData}
          onLevelComplete={(result) => handleLevelComplete(gameId, levelId, result)}
        />
      </div>
    )
  }

  if (view.screen === 'reward') {
    const { gameId, levelId, result } = view
    return (
      <div className="relative min-h-screen">
        <GameMap
          profileName={profile.name}
          profileAvatar={profile.avatar}
          starsByGame={starsByGame}
          maxStarsByGame={maxStarsByGame}
          onSelectGame={() => {}}
          onOpenSettings={() => {}}
        />
        <RewardOverlay stars={result.stars} onContinue={() => handleContinueAfterReward(gameId, levelId)} />
      </div>
    )
  }

  return null
}
