import Phaser from 'phaser'
import type { CountLevel } from '../../content/countTheSparklesLevels'
import { audioManager } from '../../engine/AudioManager'
import {
  createChoiceButton,
  drawRainbowStripeBackground,
  emitLevelComplete,
  playCorrectFeedback,
  playIncorrectFeedback,
} from '../../engine/LevelScene'

export class CountTheSparklesScene extends Phaser.Scene {
  private level!: CountLevel
  private questionIndex = 0
  private correctCount = 0
  private choiceButtons: Phaser.GameObjects.Container[] = []
  private sparkleTexts: Phaser.GameObjects.Text[] = []
  private promptText?: Phaser.GameObjects.Text

  constructor() {
    super('count-the-sparkles')
  }

  create(): void {
    this.level = this.registry.get('levelData') as CountLevel
    this.questionIndex = 0
    this.correctCount = 0
    drawRainbowStripeBackground(this)
    this.showQuestion()
  }

  private showQuestion(): void {
    this.choiceButtons.forEach((b) => b.destroy())
    this.choiceButtons = []
    this.sparkleTexts.forEach((t) => t.destroy())
    this.sparkleTexts = []
    this.promptText?.destroy()

    const question = this.level.questions[this.questionIndex]
    if (!question) {
      emitLevelComplete(this, this.correctCount, this.level.questions.length)
      return
    }

    this.promptText = this.add
      .text(this.scale.width / 2, 60, 'How many do you see?', { fontSize: '26px', color: '#4A3B5C' })
      .setOrigin(0.5)
    audioManager.speak('countQuestion')

    const cols = Math.min(5, question.count)
    const cellSize = 70
    const startX = this.scale.width / 2 - ((cols - 1) * cellSize) / 2
    const startY = 150
    for (let i = 0; i < question.count; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      const text = this.add
        .text(startX + col * cellSize, startY + row * cellSize, question.emoji, { fontSize: '48px' })
        .setOrigin(0.5)
      this.sparkleTexts.push(text)
    }

    const spacing = 180
    const buttonY = startY + Math.ceil(question.count / cols) * cellSize + 70
    const buttonsStartX = this.scale.width / 2 - spacing
    question.choices.forEach((numeral, i) => {
      const button = createChoiceButton(this, buttonsStartX + i * spacing, buttonY, String(numeral))
      button.on('pointerdown', () => this.handleAnswer(numeral === question.count, button))
      this.choiceButtons.push(button)
    })
  }

  private handleAnswer(isCorrect: boolean, container: Phaser.GameObjects.Container): void {
    this.choiceButtons.forEach((b) => b.disableInteractive())
    if (isCorrect) {
      this.correctCount += 1
      audioManager.speak('correct')
      playCorrectFeedback(this, container)
      this.time.delayedCall(500, () => {
        this.questionIndex += 1
        this.showQuestion()
      })
    } else {
      audioManager.speak('tryAgain')
      playIncorrectFeedback(this, container)
      this.time.delayedCall(400, () => {
        this.choiceButtons.forEach((b) => b.setInteractive({ useHandCursor: true }))
      })
    }
  }
}
