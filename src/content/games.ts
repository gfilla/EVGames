export interface GameDefinition {
  id: string
  title: string
  emoji: string
  description: string
}

export const games: GameDefinition[] = [
  {
    id: 'letter-sound-match',
    title: 'Letter & Sound Match',
    emoji: '🔤',
    description: 'Find the letter that starts the word!',
  },
  {
    id: 'count-the-sparkles',
    title: 'Count the Sparkles',
    emoji: '🔢',
    description: 'Count the sparkly things!',
  },
  {
    id: 'rainbow-road-runner',
    title: 'Rainbow Road Runner',
    emoji: '🦄',
    description: 'Run, jump, and answer to keep going!',
  },
]
