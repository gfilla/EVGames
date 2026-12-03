import Phaser from 'phaser'
import { paletteHex, rainbowOrder } from '../theme/tokens'

export const LEVEL_COMPLETE_EVENT = 'level-complete'

export interface LevelCompletePayload {
  correct: number
  total: number
  stars: 0 | 1 | 2 | 3
}

export function starsFor(correct: number, total: number): 0 | 1 | 2 | 3 {
  if (total === 0) return 0
  const ratio = correct / total
  if (ratio === 1) return 3
  if (ratio >= 0.7) return 2
  if (ratio > 0) return 1
  return 0
}

/** Mini-games call this once, at the end of their last question. */
export function emitLevelComplete(scene: Phaser.Scene, correct: number, total: number): void {
  const payload: LevelCompletePayload = { correct, total, stars: starsFor(correct, total) }
  scene.game.events.emit(LEVEL_COMPLETE_EVENT, payload)
}

export function drawRainbowStripeBackground(scene: Phaser.Scene): void {
  const graphics = scene.add.graphics()
  const stripeHeight = scene.scale.height / rainbowOrder.length
  rainbowOrder.forEach((key, i) => {
    graphics.fillStyle(paletteHex[key], 0.12)
    graphics.fillRect(0, i * stripeHeight, scene.scale.width, stripeHeight)
  })
}

/** A themed, big (128px) tappable circle. Attach the tap handler on the returned container. */
export function createChoiceButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y)
  const bg = scene.add.circle(0, 0, 64, paletteHex.rainbowPurple, 1).setStrokeStyle(4, paletteHex.gold)
  const text = scene.add
    .text(0, 0, label, { fontSize: '40px', color: '#ffffff', fontStyle: 'bold' })
    .setOrigin(0.5)
  container.add([bg, text])
  container.setSize(128, 128)
  container.setInteractive({ useHandCursor: true })
  return container
}

export function playCorrectFeedback(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  scene.tweens.add({ targets: target, scale: 1.2, duration: 150, yoyo: true })
}

export function playIncorrectFeedback(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  scene.tweens.add({ targets: target, x: target.x + 10, duration: 60, yoyo: true, repeat: 3 })
}
