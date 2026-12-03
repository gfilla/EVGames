import { settings } from './settings.js';

let ctx = null;
let masterGain = null;

function getContext() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = settings.volume;
    masterGain.connect(ctx.destination);
    settings.onChange((s) => {
      masterGain.gain.value = s.volume;
    });
  }
  return ctx;
}

/** Must be called from inside a real user-gesture handler (the start-screen tap) to unlock audio on iOS. */
export function unlockAudio() {
  const audioCtx = getContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  // A near-silent utterance unlocks speechSynthesis on iOS the same way.
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(' ');
    utter.volume = 0;
    window.speechSynthesis.speak(utter);
  }
}

function playTone({ frequency, duration = 0.2, type = 'sine', delay = 0, glideTo = null }) {
  const audioCtx = getContext();
  const startAt = audioCtx.currentTime + delay;

  const osc = audioCtx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startAt);
  if (glideTo) osc.frequency.linearRampToValueAtTime(glideTo, startAt + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.5, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

export const audio = {
  /** A single musical note — used by Sound Piano's "notes" mode. Frequency in Hz. */
  playNote(frequency, duration = 0.35) {
    playTone({ frequency, duration, type: 'sine' });
  },

  /** A short, friendly animal-ish honk — used by Sound Piano's "animals" mode. */
  playAnimalSound(seed = 0) {
    const base = 180 + (seed % 5) * 90;
    playTone({ frequency: base, glideTo: base * 1.6, duration: 0.22, type: 'square' });
  },

  /** Quick bubble pop — a fast downward chirp. */
  playPop() {
    playTone({ frequency: 900, glideTo: 200, duration: 0.12, type: 'sine' });
  },

  /** Gentle positive chime for any tap, even a "miss". */
  playTapFeedback() {
    playTone({ frequency: 520, duration: 0.08, type: 'triangle' });
  },

  /** A quick two-stage shutter click, used by Build-a-Friend's "take a picture" button. */
  playCameraClick() {
    playTone({ frequency: 1200, duration: 0.03, type: 'square' });
    playTone({ frequency: 900, duration: 0.05, type: 'square', delay: 0.05 });
  },

  /** Two quick low thuds — a happy chomp, used by Feed the Monster. */
  playChomp() {
    playTone({ frequency: 150, glideTo: 90, duration: 0.1, type: 'square' });
    playTone({ frequency: 150, glideTo: 90, duration: 0.1, type: 'square', delay: 0.12 });
  },

  /** A low, silly downward wobble — the monster's satisfied burp. */
  playBurp() {
    playTone({ frequency: 180, glideTo: 70, duration: 0.35, type: 'sawtooth' });
  },

  /** Happy little ascending fanfare — the shared celebration sound. */
  playSuccess() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      playTone({ frequency: freq, duration: 0.18, delay: i * 0.09, type: 'sine' });
    });
  },

  /** Speaks a prompt aloud if voice prompts are enabled in settings. */
  speak(text) {
    if (!settings.voicePromptsEnabled) return;
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.pitch = 1.1;
    utter.volume = settings.volume;
    window.speechSynthesis.speak(utter);
  },
};
