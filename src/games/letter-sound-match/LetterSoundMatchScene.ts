import Phaser from 'phaser'
import type { LetterLevel } from '../../content/letterSoundMatchLevels'
import { drawRainbowStripeBackground, emitLevelComplete } from '../../engine/LevelScene'
import { renderLetterQuestion, type LetterQuestionHandle } from './renderLetterQuestion'

export class LetterSoundMatchScene extends Phaser.Scene {
  private level!: LetterLevel
  private questionIndex = 0
  private correctCount = 0
  private currentQuestion?: LetterQuestionHandle

  constructor() {
    super('letter-sound-match')
  }

  create(): void {
    this.level = this.registry.get('levelData') as LetterLevel
    this.questionIndex = 0
    this.correctCount = 0
    drawRainbowStripeBackground(this)
    this.showQuestion()
  }

  private showQuestion(): void {
    this.currentQuestion?.destroy()

    const question = this.level.questions[this.questionIndex]
    if (!question) {
      emitLevelComplete(this, this.correctCount, this.level.questions.length)
      return
    }

    this.currentQuestion = renderLetterQuestion(this, question, () => {
      this.correctCount += 1
      this.questionIndex += 1
      this.showQuestion()
    })
  }
}
