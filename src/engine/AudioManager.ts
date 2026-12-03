type LineParams = Record<string, string | number>

interface VoiceLine {
  text: (params?: LineParams) => string
  /** Recorded clip for the no-params case. Falls back to speech synthesis until one exists. */
  clipSrc?: string
}

// clipSrc is explicit (and undefined) on every entry so VoiceLineId's keys stay
// literal (via satisfies) while every line still type-checks as a full VoiceLine.
const lines = {
  welcome: { text: (p?: LineParams) => `Hi ${p?.name}! Let's play!`, clipSrc: undefined },
  letterQuestion: { text: (p?: LineParams) => `Which letter starts ${p?.word}?`, clipSrc: undefined },
  countQuestion: { text: () => 'How many do you see?', clipSrc: undefined },
  correct: { text: () => 'Yes! Great job!', clipSrc: undefined },
  tryAgain: { text: () => 'Not quite, try again!', clipSrc: undefined },
  levelComplete: { text: () => 'Wonderful! You did it!', clipSrc: undefined },
  tryAgainLevel: { text: () => "Good try! Let's practice more.", clipSrc: undefined },
} satisfies Record<string, VoiceLine>

export type VoiceLineId = keyof typeof lines

/**
 * Single seam for all narration/sfx. Every instruction a pre-reader needs
 * goes through here so a recorded voice clip can replace speech synthesis
 * for any line later, without touching the games that call speak().
 */
class AudioManagerImpl {
  private muted = false

  setMuted(muted: boolean): void {
    this.muted = muted
    if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  }

  isMuted(): boolean {
    return this.muted
  }

  speak(lineId: VoiceLineId, params?: LineParams): void {
    if (this.muted) return
    const line = lines[lineId]

    if (line.clipSrc) {
      new Audio(line.clipSrc).play().catch(() => {})
      return
    }
    if (!('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(line.text(params))
    utterance.rate = 0.95
    utterance.pitch = 1.15
    window.speechSynthesis.speak(utterance)
  }
}

export const audioManager = new AudioManagerImpl()
