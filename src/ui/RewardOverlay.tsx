import { ConfettiBurst } from '../theme/ConfettiBurst'

interface RewardOverlayProps {
  stars: 0 | 1 | 2 | 3
  onContinue: () => void
}

export function RewardOverlay({ stars, onContinue }: RewardOverlayProps) {
  const message =
    stars === 3 ? "Perfect! You're a superstar!" : stars > 0 ? 'Great job! Keep going!' : "Nice try! Let's practice more!"

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40">
      {stars > 0 && <ConfettiBurst />}
      <div className="relative z-10 flex flex-col items-center gap-4 rounded-3xl bg-white px-10 py-8 text-center shadow-xl">
        <div className="text-6xl">🦄</div>
        <div className="flex gap-2 text-5xl">
          {[1, 2, 3].map((n) => (
            <span key={n}>{n <= stars ? '⭐' : '☆'}</span>
          ))}
        </div>
        <p className="text-xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {message}
        </p>
        <button
          onClick={onContinue}
          className="tap-target rounded-full bg-[var(--color-pink)] px-8 py-3 text-lg font-bold text-white shadow-md active:scale-95"
        >
          Continue ✨
        </button>
      </div>
    </div>
  )
}
