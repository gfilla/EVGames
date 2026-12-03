import Phaser from 'phaser'
import { paletteHex, rainbowOrder } from '../theme/tokens'

const JUMP_HEIGHT = 110
const JUMP_DURATION = 350
const SCENERY_EMOJI = ['☁️', '✨', '⭐']
const SCENERY_SPEED_PX_PER_SEC = 140
const SCENERY_SPAWN_DELAY_MS = 900
const GATE_SPACING_PX = 480
const GATE_START_OFFSET_PX = 460
const GATE_HIT_RADIUS_PX = 50
const GATES_VISIBLE_AHEAD = 4
const EXPLOSION_PARTICLE_COUNT = 14
const EXPLOSION_SPARKLE_COUNT = 5
const METER_X = 24
const METER_Y = 14
const METER_HEIGHT = 18
const METER_GAP = 3

/** Render order for every runner element, so recreating one (e.g. the background on a tier-up) never has to fight insertion order. */
export const RUNNER_DEPTH = {
  background: -10,
  ground: -5,
  scenery: -3,
  gate: 0,
  character: 1,
  explosion: 10,
  question: 20,
  meter: 100,
} as const

export interface RunnerCharacter {
  container: Phaser.GameObjects.Container
  groundY: number
  isJumping: boolean
}

export function drawGround(scene: Phaser.Scene, groundY: number): void {
  const g = scene.add.graphics().setDepth(RUNNER_DEPTH.ground)
  g.fillStyle(paletteHex.gold, 1)
  g.fillRect(0, groundY, scene.scale.width, 6)
}

/** Placeholder art: an emoji with a gentle idle bob, standing in for a sprite. */
export function createCharacter(scene: Phaser.Scene, groundY: number): RunnerCharacter {
  const x = scene.scale.width * 0.28
  const container = scene.add.container(x, groundY).setDepth(RUNNER_DEPTH.character)
  const body = scene.add.text(0, 0, '🦄', { fontSize: '64px' }).setOrigin(0.5, 1)
  container.add(body)

  // Idle bob animates the child, not the container, so it never fights the jump tween below.
  scene.tweens.add({
    targets: body,
    y: -6,
    duration: 420,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  })

  return { container, groundY, isJumping: false }
}

/** Purely cosmetic hop — there's nothing to hit, tapping always succeeds. */
export function jumpCharacter(scene: Phaser.Scene, character: RunnerCharacter): void {
  if (character.isJumping) return
  character.isJumping = true
  scene.tweens.add({
    targets: character.container,
    y: character.groundY - JUMP_HEIGHT,
    duration: JUMP_DURATION,
    yoyo: true,
    ease: 'Quad.easeOut',
    onComplete: () => {
      character.isJumping = false
    },
  })
}

/** Adds/refreshes cosmetic accessories on the character for tier 2 (sunglasses) and 3 (+ rainbow mane). */
export function setCharacterTier(scene: Phaser.Scene, character: RunnerCharacter, tier: number): void {
  character.container.list
    .filter((child) => child.name === 'accessory')
    .forEach((child) => child.destroy())

  if (tier >= 2) {
    const sunglasses = scene.add.text(8, -54, '😎', { fontSize: '26px' }).setOrigin(0.5)
    sunglasses.name = 'accessory'
    character.container.add(sunglasses)
  }
  if (tier >= 3) {
    // Trails behind the body as a rainbow cape rather than trying to overlay the mane pixel-for-pixel.
    const mane = scene.add.text(-44, -20, '🌈', { fontSize: '30px' }).setOrigin(0.5).setAngle(-15)
    mane.name = 'accessory'
    character.container.add(mane)
  }
}

export interface TierBackground {
  setTier(tier: number): void
  destroy(): void
}

/** Same rainbow stripes as the static games, but redrawable in place so a tier-up never disturbs layering. */
export function createTierBackground(scene: Phaser.Scene): TierBackground {
  const g = scene.add.graphics().setDepth(RUNNER_DEPTH.background)

  function paint(tier: number) {
    g.clear()
    const alpha = Math.min(0.12 + (tier - 1) * 0.1, 0.32)
    const stripeHeight = scene.scale.height / rainbowOrder.length
    rainbowOrder.forEach((key, i) => {
      g.fillStyle(paletteHex[key], alpha)
      g.fillRect(0, i * stripeHeight, scene.scale.width, stripeHeight)
    })
  }
  paint(1)

  return {
    setTier: paint,
    destroy: () => g.destroy(),
  }
}

export interface SceneryController {
  pause(): void
  resume(): void
  destroy(): void
}

/** Decorative clouds/stars drifting past while the character "runs". Paused during gate questions. */
export function startScrollingScenery(scene: Phaser.Scene, groundY: number): SceneryController {
  const items: Phaser.GameObjects.Text[] = []
  let running = true

  function spawnOne() {
    const emoji = SCENERY_EMOJI[Math.floor(Math.random() * SCENERY_EMOJI.length)]
    const y = groundY - 160 + Math.random() * 120
    const text = scene.add
      .text(scene.scale.width + 40, y, emoji, { fontSize: '36px' })
      .setOrigin(0.5)
      .setDepth(RUNNER_DEPTH.scenery)
    items.push(text)
  }

  const spawnTimer = scene.time.addEvent({ delay: SCENERY_SPAWN_DELAY_MS, loop: true, callback: spawnOne })
  spawnOne()

  const updateHandler = (_time: number, delta: number) => {
    if (!running) return
    const dx = (SCENERY_SPEED_PX_PER_SEC * delta) / 1000
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i]
      item.x -= dx
      if (item.x < -40) {
        item.destroy()
        items.splice(i, 1)
      }
    }
  }
  scene.events.on('update', updateHandler)

  return {
    pause() {
      running = false
      spawnTimer.paused = true
      items.forEach((i) => i.setVisible(false))
    },
    resume() {
      running = true
      spawnTimer.paused = false
      items.forEach((i) => i.setVisible(true))
    },
    destroy() {
      scene.events.off('update', updateHandler)
      spawnTimer.remove()
      items.forEach((i) => i.destroy())
    },
  }
}

interface GateMarker {
  container: Phaser.GameObjects.Container
  x: number
}

export interface GateTrack {
  /** The world-object the character is currently approaching, if any are left. */
  readonly current: Phaser.GameObjects.Container | undefined
  pause(): void
  resume(): void
  /** Advances scroll (while running) and reports whether the character just reached the next gate. */
  update(delta: number, characterX: number): boolean
  /** Destroys the reached gate and spawns a new one at the back of the line — the track never runs out. */
  consumeCurrent(): void
  destroy(): void
}

/**
 * An endless line of tappable objects, each tagged with a question's own
 * emoji — the character runs into Unicorn, Rainbow, Star, etc. in order
 * (cycling once the list is exhausted), and hitting one surfaces its question.
 */
export function createGateTrack(scene: Phaser.Scene, groundY: number, emojiSequence: string[]): GateTrack {
  let running = true
  let nextEmojiIndex = 0
  const markers: GateMarker[] = []

  function spawnMarkerAt(x: number) {
    const emoji = emojiSequence[nextEmojiIndex % emojiSequence.length]
    nextEmojiIndex += 1
    const container = scene.add.container(x, groundY).setDepth(RUNNER_DEPTH.gate)
    const ring = scene.add.circle(0, -34, 40).setStrokeStyle(3, paletteHex.gold)
    const body = scene.add.text(0, 0, emoji, { fontSize: '56px' }).setOrigin(0.5, 1)
    container.add([ring, body])
    markers.push({ container, x })
  }

  for (let i = 0; i < GATES_VISIBLE_AHEAD; i++) {
    spawnMarkerAt(GATE_START_OFFSET_PX + i * GATE_SPACING_PX)
  }

  return {
    get current() {
      return markers[0]?.container
    },
    pause() {
      running = false
    },
    resume() {
      running = true
    },
    update(delta, characterX) {
      if (!running || markers.length === 0) return false
      const dx = (SCENERY_SPEED_PX_PER_SEC * delta) / 1000
      markers.forEach((m) => {
        m.x -= dx
        m.container.x = m.x
      })
      return markers[0].x <= characterX + GATE_HIT_RADIUS_PX
    },
    consumeCurrent() {
      const [first] = markers.splice(0, 1)
      first?.container.destroy()
      const lastX = markers.length ? markers[markers.length - 1].x : GATE_START_OFFSET_PX - GATE_SPACING_PX
      spawnMarkerAt(lastX + GATE_SPACING_PX)
    },
    destroy() {
      markers.forEach((m) => m.container.destroy())
    },
  }
}

/** A burst of rainbow-colored dots and sparkles radiating out from a correct answer. */
export function playRainbowExplosion(scene: Phaser.Scene, x: number, y: number): void {
  for (let i = 0; i < EXPLOSION_PARTICLE_COUNT; i++) {
    const colorKey = rainbowOrder[i % rainbowOrder.length]
    const particle = scene.add.circle(x, y, 8, paletteHex[colorKey]).setDepth(RUNNER_DEPTH.explosion)
    const angle = (i / EXPLOSION_PARTICLE_COUNT) * Math.PI * 2
    const distance = 90 + Math.random() * 50
    scene.tweens.add({
      targets: particle,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance,
      alpha: 0,
      scale: 0.3,
      duration: 500 + Math.random() * 250,
      ease: 'Cubic.easeOut',
      onComplete: () => particle.destroy(),
    })
  }

  for (let i = 0; i < EXPLOSION_SPARKLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 60 + Math.random() * 70
    const sparkle = scene.add.text(x, y, '✨', { fontSize: '32px' }).setOrigin(0.5).setDepth(RUNNER_DEPTH.explosion)
    scene.tweens.add({
      targets: sparkle,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance,
      alpha: 0,
      duration: 600 + Math.random() * 200,
      ease: 'Cubic.easeOut',
      onComplete: () => sparkle.destroy(),
    })
  }
}

export interface MeterController {
  /** Lights up the next segment; returns true if the meter just became completely full. */
  addSegment(): boolean
  reset(): void
  destroy(): void
}

/** A segmented rainbow progress bar across the top of the canvas. */
export function createRainbowMeter(scene: Phaser.Scene, segmentCount: number): MeterController {
  const width = scene.scale.width - METER_X * 2
  const segmentWidth = (width - METER_GAP * (segmentCount - 1)) / segmentCount

  const track = scene.add.graphics().setDepth(RUNNER_DEPTH.meter)
  track.fillStyle(0xffffff, 0.5)
  track.fillRoundedRect(METER_X, METER_Y, width, METER_HEIGHT, 6)

  let filled: Phaser.GameObjects.Graphics[] = []

  return {
    addSegment() {
      const index = filled.length
      const colorKey = rainbowOrder[index % rainbowOrder.length]
      const seg = scene.add.graphics().setDepth(RUNNER_DEPTH.meter)
      seg.fillStyle(paletteHex[colorKey], 1)
      seg.fillRoundedRect(METER_X + index * (segmentWidth + METER_GAP), METER_Y, segmentWidth, METER_HEIGHT, 6)
      filled.push(seg)
      return filled.length >= segmentCount
    },
    reset() {
      filled.forEach((s) => s.destroy())
      filled = []
    },
    destroy() {
      track.destroy()
      filled.forEach((s) => s.destroy())
    },
  }
}
