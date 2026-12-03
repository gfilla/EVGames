import { useState } from 'react'
import { audioManager } from '../engine/AudioManager'

interface SettingsProps {
  onBack: () => void
}

export function Settings({ onBack }: SettingsProps) {
  const [muted, setMuted] = useState(audioManager.isMuted())

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8">
      <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        Settings
      </h2>
      <button
        onClick={() => {
          const next = !muted
          audioManager.setMuted(next)
          setMuted(next)
        }}
        className="tap-target rounded-full bg-white px-8 py-3 text-xl shadow"
      >
        {muted ? '🔇 Sound Off' : '🔊 Sound On'}
      </button>
      <button
        onClick={onBack}
        className="tap-target rounded-full bg-[var(--color-pink)] px-8 py-3 text-xl font-bold text-white"
      >
        Back
      </button>
    </div>
  )
}
