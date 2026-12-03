import { useState } from 'react'

const AVATARS = ['🦄', '🌈', '👑', '🧁', '🦋']

interface ProfileCreateProps {
  onCreate: (name: string, avatar: string) => void
}

export function ProfileCreate({ onCreate }: ProfileCreateProps) {
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <h1 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        Welcome! ✨
      </h1>
      <p className="text-lg">What's your name?</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="tap-target w-64 rounded-full border-2 border-[var(--color-pink)] px-6 text-center text-xl outline-none"
        placeholder="Your name"
        maxLength={20}
      />
      <p className="text-lg">Pick your friend!</p>
      <div className="flex gap-4">
        {AVATARS.map((a) => (
          <button
            key={a}
            onClick={() => setAvatar(a)}
            className={`tap-target rounded-full text-4xl transition ${
              avatar === a ? 'scale-110 bg-[var(--color-gold)]' : 'bg-white'
            }`}
          >
            {a}
          </button>
        ))}
      </div>
      <button
        disabled={!name.trim()}
        onClick={() => onCreate(name.trim(), avatar)}
        className="tap-target rounded-full bg-[var(--color-pink)] px-10 py-3 text-xl font-bold text-white disabled:opacity-40"
      >
        Let's play! 🌈
      </button>
    </div>
  )
}
