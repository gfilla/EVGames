import Phaser from 'phaser'
import type { LetterQuestion } from '../../content/letterSoundMatchLevels'
import { audioManager } from '../../engine/AudioManager'
import { createChoiceButton, playCorrectFeedback, playIncorrectFeedback } from '../../engine/LevelScene'

export interface LetterQuestionHandle {
  destroy(): void
}

// Above any runner gate/character/scenery layer a caller might already have on screen.
const QUESTION_DEPTH = 20

/**
 * Builds the emoji/prompt/choice-buttons for one letter question and wires up
 * answer handling. Shared by the static Letter & Sound Match scene and the
 * Rainbow Road Runner gates — same question, two different surrounding scenes.
 */
export function renderLetterQuestion(
  scene: Phaser.Scene,
  question: LetterQuestion,
  onCorrect: () => void,
): LetterQuestionHandle {
  const emojiText = scene.add
    .text(scene.scale.width / 2, 110, question.emoji, { fontSize: '96px' })
    .setOrigin(0.5)
    .setDepth(QUESTION_DEPTH)
  const promptText = scene.add
    .text(scene.scale.width / 2, 210, `Which letter starts ${question.prompt}?`, {
      fontSize: '26px',
      color: '#4A3B5C',
      align: 'center',
      wordWrap: { width: scene.scale.width - 80 },
    })
    .setOrigin(0.5)
    .setDepth(QUESTION_DEPTH)

  audioManager.speak('letterQuestion', { word: question.prompt })

  const buttons: Phaser.GameObjects.Container[] = []
  const spacing = 180
  const startX = scene.scale.width / 2 - spacing

  function handleAnswer(isCorrect: boolean, container: Phaser.GameObjects.Container) {
    buttons.forEach((b) => b.disableInteractive())
    if (isCorrect) {
      audioManager.speak('correct')
      playCorrectFeedback(scene, container)
      scene.time.delayedCall(500, onCorrect)
    } else {
      audioManager.speak('tryAgain')
      playIncorrectFeedback(scene, container)
      scene.time.delayedCall(400, () => {
        buttons.forEach((b) => b.setInteractive({ useHandCursor: true }))
      })
    }
  }

  question.choices.forEach((letter, i) => {
    const button = createChoiceButton(scene, startX + i * spacing, 340, letter).setDepth(QUESTION_DEPTH)
    button.on('pointerdown', () => handleAnswer(letter === question.correctLetter, button))
    buttons.push(button)
  })

  return {
    destroy() {
      emojiText.destroy()
      promptText.destroy()
      buttons.forEach((b) => b.destroy())
    },
  }
}
