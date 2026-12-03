export interface CountQuestion {
  count: number
  emoji: string
  choices: number[]
}

export interface CountLevel {
  id: string
  title: string
  questions: CountQuestion[]
}

const sparkleEmojis = ['🌈', '⭐', '💎', '🦄', '👑']

function randomChoicesAround(correct: number, max: number): number[] {
  const choices = new Set<number>([correct])
  while (choices.size < 3) {
    const candidate = Math.max(1, Math.min(max, correct + Math.floor(Math.random() * 5) - 2))
    choices.add(candidate)
  }
  return [...choices].sort(() => Math.random() - 0.5)
}

function buildQuestions(counts: number[]): CountQuestion[] {
  return counts.map((count) => ({
    count,
    emoji: sparkleEmojis[Math.floor(Math.random() * sparkleEmojis.length)],
    choices: randomChoicesAround(count, 10),
  }))
}

export const countTheSparklesLevels: CountLevel[] = [
  { id: 'level-1', title: 'Count to 3', questions: buildQuestions([1, 2, 3, 2, 3]) },
  { id: 'level-2', title: 'Count to 6', questions: buildQuestions([4, 5, 6, 4, 6]) },
  { id: 'level-3', title: 'Count to 10', questions: buildQuestions([7, 8, 9, 10, 8]) },
]
