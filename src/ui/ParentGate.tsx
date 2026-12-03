import { useMemo, useState } from 'react'

interface ParentGateProps {
  onPass: () => void
  onCancel: () => void
}

/** Standard kid-app pattern: a trivial size-comparison task a toddler can't do but a grown-up can. */
export function ParentGate({ onPass, onCancel }: ParentGateProps) {
  const stars = useMemo(() => {
    const sizes = [40, 64, 52]
    return sizes.map((size, id) => ({ size, id })).sort(() => Math.random() - 0.5)
  }, [])
  const biggest = Math.max(...stars.map((s) => s.size))

  const [message, setMessage] = useState('Grown-ups: tap the biggest star')

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60">
      <div className="flex flex-col items-center gap-6 rounded-3xl bg-white px-10 py-8 shadow-xl">
        <p className="text-lg font-semibold">{message}</p>
        <div className="flex items-end gap-6">
          {stars.map(({ size, id }) => (
            <button
              key={id}
              aria-label="star"
              className="leading-none"
              style={{ fontSize: `${size}px` }}
              onClick={() => (size === biggest ? onPass() : setMessage('Try again — the biggest star!'))}
            >
              ⭐
            </button>
          ))}
        </div>
        <button onClick={onCancel} className="text-sm text-black/50 underline">
          Cancel
        </button>
      </div>
    </div>
  )
}
