export interface LetterQuestion {
  prompt: string
  emoji: string
  correctLetter: string
  choices: string[]
}

export interface LetterLevel {
  id: string
  title: string
  questions: LetterQuestion[]
}

interface WordEntry {
  word: string
  emoji: string
  letter: string
}

const words: WordEntry[] = [
  { word: 'Unicorn', emoji: '🦄', letter: 'U' },
  { word: 'Rainbow', emoji: '🌈', letter: 'R' },
  { word: 'Star', emoji: '⭐', letter: 'S' },
  { word: 'Crown', emoji: '👑', letter: 'C' },
  { word: 'Gem', emoji: '💎', letter: 'G' },
  { word: 'Butterfly', emoji: '🦋', letter: 'B' },
  { word: 'Flower', emoji: '🌸', letter: 'F' },
]

function shuffled<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5)
}

function distractorsFor(letter: string, pool: string[], count: number): string[] {
  return shuffled(pool.filter((l) => l !== letter)).slice(0, count)
}

function buildQuestions(entries: WordEntry[], letterCase: 'upper' | 'lower'): LetterQuestion[] {
  const allLetters = entries.map((e) => e.letter)
  return entries.map((entry) => {
    const toCase = (l: string) => (letterCase === 'upper' ? l : l.toLowerCase())
    const correctLetter = toCase(entry.letter)
    const distractors = distractorsFor(entry.letter, allLetters, 2).map(toCase)
    return {
      prompt: entry.word,
      emoji: entry.emoji,
      correctLetter,
      choices: shuffled([correctLetter, ...distractors]),
    }
  })
}

export const letterSoundMatchLevels: LetterLevel[] = [
  { id: 'level-1', title: 'Big Letters', questions: buildQuestions(words.slice(0, 5), 'upper') },
  { id: 'level-2', title: 'More Big Letters', questions: buildQuestions(words.slice(2), 'upper') },
  { id: 'level-3', title: 'Little Letters', questions: buildQuestions(words.slice(0, 5), 'lower') },
]
