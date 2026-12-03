import { games } from '../content/games'

interface GameMapProps {
  profileName: string
  profileAvatar: string
  starsByGame: Record<string, number>
  maxStarsByGame: Record<string, number>
  onSelectGame: (gameId: string) => void
  onOpenSettings: () => void
}

export function GameMap({
  profileName,
  profileAvatar,
  starsByGame,
  maxStarsByGame,
  onSelectGame,
  onOpenSettings,
}: GameMapProps) {
  return (
    <div className="min-h-screen px-6 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3 text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
          <span className="text-4xl">{profileAvatar}</span>
          Hi, {profileName}!
        </div>
        <button onClick={onOpenSettings} className="tap-target rounded-full bg-white px-4 text-2xl shadow">
          ⚙️
        </button>
      </header>
      <div className="grid gap-6 sm:grid-cols-2">
        {games.map((game) => (
          <button
            key={game.id}
            onClick={() => onSelectGame(game.id)}
            className="tap-target flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-lg transition active:scale-95"
          >
            <span className="text-6xl">{game.emoji}</span>
            <span className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {game.title}
            </span>
            <span className="text-black/60">{game.description}</span>
            <span className="text-xl">
              ⭐ {starsByGame[game.id] ?? 0} / {maxStarsByGame[game.id] ?? 0}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
