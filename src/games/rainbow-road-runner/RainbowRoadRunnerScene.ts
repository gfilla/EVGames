import Phaser from 'phaser'
import type { LetterLevel } from '../../content/letterSoundMatchLevels'
import { emitLevelComplete } from '../../engine/LevelScene'
import {
  createCharacter,
  createGateTrack,
  createRainbowMeter,
  createTierBackground,
  drawGround,
  jumpCharacter,
  playRainbowExplosion,
  setCharacterTier,
  startScrollingScenery,
  type GateTrack,
  type MeterController,
  type RunnerCharacter,
  type SceneryController,
  type TierBackground,
} from '../../engine/RunnerScene'
import { renderLetterQuestion, type LetterQuestionHandle } from '../letter-sound-match/renderLetterQuestion'

const METER_SEGMENTS = 10
const MAX_TIER = 3

export class RainbowRoadRunnerScene extends Phaser.Scene {
  private level!: LetterLevel
  private questionIndex = 0
  private correctCount = 0
  private tier = 1
  private background!: TierBackground
  private character!: RunnerCharacter
  private scenery!: SceneryController
  private gateTrack!: GateTrack
  private meter!: MeterController
  private currentQuestion?: LetterQuestionHandle
  private atGate = false
  private finished = false

  constructor() {
    super('rainbow-road-runner')
  }

  create(): void {
    this.level = this.registry.get('levelData') as LetterLevel
    this.questionIndex = 0
    this.correctCount = 0
    this.tier = 1
    this.atGate = false
    this.finished = false

    this.background = createTierBackground(this)
    const groundY = this.scale.height - 80
    drawGround(this, groundY)
    this.character = createCharacter(this, groundY)
    this.scenery = startScrollingScenery(this, groundY)
    this.gateTrack = createGateTrack(
      this,
      groundY,
      this.level.questions.map((q) => q.emoji),
    )
    this.meter = createRainbowMeter(this, METER_SEGMENTS)

    this.input.on('pointerdown', () => {
      if (!this.atGate) jumpCharacter(this, this.character)
    })
  }

  update(_time: number, delta: number): void {
    if (this.atGate || this.finished) return
    const reached = this.gateTrack.update(delta, this.character.container.x)
    if (reached) this.showGate()
  }

  /** Triggered when the character runs into the next gate object — hitting it surfaces its question. */
  private showGate(): void {
    const question = this.level.questions[this.questionIndex % this.level.questions.length]

    this.atGate = true
    this.scenery.pause()
    this.gateTrack.pause()

    this.currentQuestion = renderLetterQuestion(this, question, () => {
      this.currentQuestion?.destroy()
      this.currentQuestion = undefined

      const gate = this.gateTrack.current
      playRainbowExplosion(this, gate?.x ?? this.character.container.x, (gate?.y ?? this.character.groundY) - 34)

      this.gateTrack.consumeCurrent()
      this.questionIndex += 1
      this.correctCount += 1
      this.registerMeterProgress()

      if (!this.finished) {
        this.atGate = false
        this.scenery.resume()
        this.gateTrack.resume()
      }
    })
  }

  /** Lights up the meter; a full meter bumps the cosmetic tier, or ends the run once tier 3 fills again. */
  private registerMeterProgress(): void {
    const meterFull = this.meter.addSegment()
    if (!meterFull) return

    this.meter.reset()
    if (this.tier < MAX_TIER) {
      this.tier += 1
      this.background.setTier(this.tier)
      setCharacterTier(this, this.character, this.tier)
    } else {
      this.finished = true
      this.scenery.pause()
      this.gateTrack.pause()
      emitLevelComplete(this, this.correctCount, this.correctCount)
    }
  }
}
